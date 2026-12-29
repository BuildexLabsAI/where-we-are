// Shared by the tests: a throwaway work folder, the skill's commands, and a voice that costs nothing.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawn} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILL = path.join(REPO, 'src', 'where-are-we-now');
export const tmp = name => fs.mkdtempSync(path.join(os.tmpdir(), `where-we-are-${name}-`));
export const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
export const json = (...p) => JSON.parse(read(...p));
export const write = (file, data) => fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));

function node(script, args, env) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [path.join(SKILL, 'scripts', script), ...args], {env: {...process.env, ELEVENLABS_API_KEY: '', ...env}});
    let out = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { out += d; });
    child.on('close', code => resolve({code, out}));
  });
}
export const run = (...args) => node('run.mjs', args);
export const voice = (args, env) => node('voice.mjs', args, env);

// The same command against a voice service that lives in this process: no network, no credits. It answers each letter with
// 0.05 s and writes every call to W/calls.txt. trouble: "deaf" cannot listen to a voice, "odd" gives the timing of another text.
export function voiceWithFakeService(W, trouble = '') {
  const file = path.join(W, 'fake-service.mjs'), calls = path.join(W, 'calls.txt');
  write(file, `import fs from 'node:fs';
let text = '';
globalThis.fetch = async (url, o = {}) => {
  const what = String(url).split('/v1/')[1].split('/')[0];
  fs.appendFileSync(${JSON.stringify(calls)}, what + '\\n');
  const ok = data => new Response(JSON.stringify(data), {status: 200});
  if (what === 'user') return ok({character_count: 0, character_limit: 100000});
  if (what === 'speech-to-text') return ${trouble === 'deaf'} ? new Response('busy', {status: 503}) : ok({text: 'heard'});
  const characters = [...JSON.parse(o.body).text + ${JSON.stringify(trouble === 'odd' ? 'x' : '')}], n = characters.length;
  return ok({audio_base64: 'AAAA', alignment: {characters, character_start_times_seconds: Array.from({length: n}, (_, i) => i * 0.05), character_end_times_seconds: Array.from({length: n}, (_, i) => (i + 1) * 0.05)}});
};
`);
  write(calls, '');
  return voice([W], {ELEVENLABS_API_KEY: 'not-a-real-value', NODE_OPTIONS: `--import=${pathToFileURL(file)}`}).then(r => ({...r, calls: read(calls).trim().split('\n')}));
}

// Starts a render, reads how many of the 24 parts it is going to draw, and stops it.
export function plannedParts(W, ...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(SKILL, 'scripts', 'run.mjs'), 'render', W, ...args], {detached: true});
    let out = '';
    child.stdout.on('data', d => {
      out += d;
      const m = /frames, (\d+) segments/.exec(out);
      if (m) { process.kill(-child.pid, 'SIGKILL'); resolve(+m[1]); }
    });
    child.on('close', () => reject(Error(out)));
  });
}

// A copy of the example, with only the named scenes when some are named.
export async function example(name, scenes) {
  const W = path.join(tmp(name), 'W');
  const r = await run('new', W, '--example');
  if (r.code) throw Error(r.out);
  if (scenes) {
    const S = json(W, 'script.json');
    write(path.join(W, 'script.json'), {scenes: S.scenes.filter(s => scenes.includes(s.id))});
    const parts = read(W, 'scenes.js').split(/^(?=scene\()/m);
    write(path.join(W, 'scenes.js'), parts.filter(p => !p.startsWith('scene(') || scenes.includes(p.slice(7, 9))).join(''));
  }
  return W;
}

// Writes W/audio as voice.mjs would, but with a burst of noise for each word instead of speech.
export function fakeVoice(W, lettersPerSecond = 13.6) {
  const A = path.join(W, 'audio'), rate = 44100, P = json(W, 'project.json');
  fs.mkdirSync(A, {recursive: true});
  P.voice = {id: 'test-voice'};
  write(path.join(W, 'project.json'), P);
  for (const s of json(W, 'script.json').scenes) {
    const letters = [...s.t], c = letters.map((_, i) => +(0.05 + i / lettersPerSecond).toFixed(3)), end = 0.05 + letters.length / lettersPerSecond;
    const n = Math.round((end + 0.1) * rate), pcm = Buffer.alloc(n * 2);
    let z = 4711, low = 0;
    for (let i = 0; i < n; i++) {
      const k = Math.floor((i / rate - 0.05) * lettersPerSecond);
      z = z * 16807 % 2147483647;
      low += ((z / 2147483647 * 2 - 1) - low) * 0.12;
      if (k >= 0 && /[\p{L}\p{N}]/u.test(letters[k] || '')) pcm.writeInt16LE(Math.round(low * 24000), i * 2);
    }
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-', path.join(A, s.id + '.mp3')], {input: pcm});
    write(path.join(A, s.id + '.json'), {t: s.t, voice: 'test-voice', c, end, heard: s.t});
  }
}
