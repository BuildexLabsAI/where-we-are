// The tests to run after every change, about a minute: node --test tests/quick.test.mjs
import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {REPO, SKILL, example, fakeVoice, json, read, run, tmp, voice, voiceWithFakeService, write} from './helper.mjs';

const swap = (W, name, a, b) => {
  const s = read(W, name);
  assert.ok(s.includes(a), `${name} has ${a}`);
  write(path.join(W, name), s.replace(a, () => b));
};
const project = (W, change) => write(path.join(W, 'project.json'), {...json(W, 'project.json'), ...change});

describe('drawing', {concurrency: 3}, () => {
  it('draws the whole example without a layout fault or a page error', async () => {
    const W = await example('whole');
    assert.match((await run('time', W)).out, /DRAFT timing/);
    const r = await run('look', W);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /no layout faults/);
    assert.doesNotMatch(r.out, /PAGE ERRORS/);
    assert.equal(r.out.match(/^sheet /gm).length, 8);
  });

  it('names a cue that is not in the text', async () => {
    const W = await example('cue', ['01', '03']);
    swap(W, 'scenes.js', "statusAt:'They are at'", "statusAt:'Nobody says this'");
    await run('time', W);
    const r = await run('look', W);
    assert.equal(r.code, 1);
    assert.match(r.out, /cue "Nobody says this" is not in scene 03/);
  });

  it('names a picture that is missing', async () => {
    const W = await example('picture', ['01', '03']);
    fs.unlinkSync(path.join(W, 'img', 'breads.jpg'));
    await run('time', W);
    const r = await run('look', W);
    assert.equal(r.code, 1);
    assert.match(r.out, /missing file \/img\/breads\.jpg|picture does not load: img\/breads\.jpg/);
  });

  it('finds a text that runs out of the picture', async () => {
    const W = await example('outside', ['01', '03']);
    swap(W, 'scenes.js', 'closer,custom}', 'closer,custom,box}');
    write(path.join(W, 'scenes.js'), read(W, 'scenes.js').replace(/^scene\('03'.*$/m, "scene('03',{},[custom({html:()=>`<div ${box(1700,500,900)}><b style=\"font-size:60px\">This text is too far to the right</b></div>`})]);"));
    await run('time', W);
    assert.match((await run('look', W, '--scenes', '03')).out, /LAYOUT FAULTS:[\s\S]*OUTSIDE\|This text/);
  });
});

describe('commands', {concurrency: 4}, () => {
  it('finds node, ffmpeg and the headless browser on this computer', async () => {
    const r = await run('doctor');
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /DOCTOR-PASSED/);
  });

  it('starts an empty project and never overwrites one', async () => {
    const W = path.join(tmp('new'), 'W');
    assert.equal((await run('new', W)).code, 0);
    assert.equal(json(W, 'project.json').lang, 'en');
    const again = await run('new', W);
    assert.equal(again.code, 1);
    assert.match(again.out, /already a project/);
  });

  it('asks for the page words of a language it does not know', async () => {
    const W = await example('words', ['01', '03']);
    await run('time', W);
    project(W, {lang: 'sv'});
    assert.match((await run('page', W)).out, /no words for "sv": add now, todo, status, chapters, done, part, gone/);
    project(W, {lang: 'fi'});
    assert.match((await run('page', W)).out, /no video yet/);
  });

  it('writes project text into the page as text, and captions for a language with its own full stop', async () => {
    const W = await example('text', ['01', '03']), S = json(W, 'script.json'), evil = '</script><img src=x onerror=boom()>';
    S.scenes[1].t += ' 𠮷野家は朝に焼きます。夜に届けます。';
    S.scenes[1].chapter = evil;
    write(path.join(W, 'script.json'), S);
    const page = json(W, 'project.json').page;
    project(W, {page: {...page, title: evil, h1: evil, words: {now: evil, todo: evil, chapters: '"' + evil}, fonts: {link: 'https://fonts.googleapis.com/css2?"' + evil, display: evil, text: 'Archivo'}, meta: {robots: '"' + evil}}});
    assert.equal((await run('time', W)).code, 0);
    const T = json(W, 'timeline.json'), s = T.scenes[1];
    assert.equal(s.c.length, s.t.length);
    assert.equal(s.c[s.t.indexOf('夜')], +(s.start + [...s.t.slice(0, s.t.indexOf('夜'))].length / 13.6).toFixed(3));
    fakeVoice(W);   // the same place in the voice's own timing, at the tempo of the video
    assert.equal((await run('time', W)).code, 0);
    const V = json(W, 'timeline.json'), v = V.scenes[1], k = s.t.indexOf('夜');
    assert.equal(v.c[k], +(v.start + json(W, 'audio', v.id + '.json').c[[...s.t.slice(0, k)].length] / 1.06).toFixed(3));
    fs.mkdirSync(path.join(W, 'out'));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', `color=s=320x180:r=5:d=${V.total}`, '-f', 'lavfi', '-i', 'anullsrc', '-shortest', '-pix_fmt', 'yuv420p', '-g', '5', '-movflags', '+faststart', path.join(W, 'out', json(W, 'project.json').slug + '.mp4')]);
    const r = await run('page', W);
    assert.equal(r.code, 0, r.out);
    const H = read(W, 'page', 'index.html');
    assert.doesNotMatch(H, /<img/);
    assert.equal(H.match(/<\/script>/g).length, 1);
    assert.match(H, /"夜に届けます。"/);
    assert.match(r.out, /"bad":\[\]\},"errors":\[\]/);
  });

  it('stops the render while the voice is missing', async () => {
    const W = await example('draft', ['01', '03']);
    await run('time', W);
    const r = await run('render', W);
    assert.equal(r.code, 1);
    assert.match(r.out, /the voice is missing/);
  });
});

describe('voice', {concurrency: 3}, () => {
  it('counts the letters without a key, and voices nothing', async () => {
    const W = await example('dry');
    const n = json(W, 'script.json').scenes.reduce((sum, s) => sum + s.t.length, 0);
    const r = await voice([W, '--dry']);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, new RegExp(`letters to voice now ${n} .*no voice chosen yet`));
    assert.deepEqual(fs.readdirSync(path.join(W, 'audio')).filter(f => f.endsWith('.mp3')), []);
  });

  it('says that the key is missing', async () => {
    const r = await voice([await example('nokey')]);
    assert.equal(r.code, 2);
    assert.match(r.out, /VOICE-FAILED no ELEVENLABS_API_KEY/);
  });

  it('asks for a voice before it uses the key', async () => {
    const r = await voice([await example('novoice')], {ELEVENLABS_API_KEY: 'not-a-real-value'});
    assert.equal(r.code, 2);
    assert.match(r.out, /VOICE-FAILED no voice chosen/);
    assert.doesNotMatch(r.out, /not-a-real-value/);
  });

  it('pays once for unchanged words, also when the service could not listen to them', async () => {
    const W = await example('pay', ['01', '03']), count = (r, what) => r.calls.filter(c => c === what).length;
    project(W, {voice: {id: 'test-voice'}});
    const deaf = await voiceWithFakeService(W, 'deaf');
    assert.equal(deaf.code, 1, deaf.out);
    assert.match(deaf.out, /could not listen to the voice/);
    assert.equal(count(deaf, 'text-to-speech'), 2);
    const again = await voiceWithFakeService(W);
    assert.equal(again.code, 0, again.out);
    assert.deepEqual([count(again, 'text-to-speech'), count(again, 'speech-to-text')], [0, 2]);
    swap(W, 'script.json', json(W, 'script.json').scenes[1].t.slice(0, 20), 'One changed sentence ');
    const changed = await voiceWithFakeService(W);
    assert.deepEqual([count(changed, 'text-to-speech'), count(changed, 'speech-to-text')], [1, 1]);
    assert.doesNotMatch(deaf.out + again.out + changed.out, /not-a-real-value/);
  });

  it('does not pay again for a text whose timing did not match', async () => {
    const W = await example('odd', ['01', '03']), paid = r => r.calls.filter(c => c === 'text-to-speech').length;
    project(W, {voice: {id: 'test-voice'}});
    const odd = await voiceWithFakeService(W, 'odd');
    assert.equal(odd.code, 1, odd.out);
    assert.equal(paid(odd), 2);
    const again = await voiceWithFakeService(W);
    assert.equal(again.code, 1, again.out);
    assert.match(again.out, /Nothing was sent/);
    assert.equal(paid(again), 0);
    const first = read(W, 'script.json');
    swap(W, 'script.json', json(W, 'script.json').scenes[1].t.slice(0, 20), 'One changed sentence ');
    assert.equal(paid(await voiceWithFakeService(W, 'odd')), 1);
    write(path.join(W, 'script.json'), first);
    assert.equal(paid(await voiceWithFakeService(W)), 0);
    swap(W, 'script.json', json(W, 'script.json').scenes[1].t.slice(0, 20), 'Another sentence ');
    assert.equal(paid(await voiceWithFakeService(W)), 1);
  });
});

describe('files', () => {
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, {withFileTypes: true})) {
      if (['.git', 'outputs', 'node_modules', 'playwright-core', '.cc-writes'].includes(e.name) || e.name === 'handoff.md') continue;
      e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name));
    }
  })(REPO);

  it('holds no home folder path and no key', () => {
    const bad = files.filter(f => /\.(md|m?js|json|html|css|csv|ya?ml|sh|txt)$/.test(f))
      .filter(f => /\/Users\/[a-z]|\/home\/[a-z]|\bsk_[A-Za-z0-9]{20}|xi-api-key['"]?: ?['"][A-Za-z0-9]/.test(fs.readFileSync(f, 'utf8')));
    assert.deepEqual(bad.map(f => path.relative(REPO, f)), []);
  });

  it('has a skill header that agents can load, and every file the guide names', () => {
    const s = read(SKILL, 'SKILL.md');
    assert.equal(/^name: (.*)$/m.exec(s)[1], path.basename(SKILL));
    assert.ok(/^description: "(.*)"$/m.exec(s)[1].length <= 1024);
    for (const [, f] of s.matchAll(/`((?:references|scripts)\/[\w./-]+)`/g)) assert.ok(fs.existsSync(path.join(SKILL, f)), f);
  });

  it('keeps the evidence of the example true', () => {
    const E = path.join(SKILL, 'example'), plan = read(E, 'records/plan.md'), weeks = read(E, 'records/test-weeks.csv').trim().split('\n').slice(1).map(l => l.split(','));
    assert.equal(plan.match(/^\d+\. build:/gm).length, 12);
    assert.equal(plan.match(/^\d+\. check:/gm).length, 6);
    assert.equal(weeks.filter(w => w[1] === w[2]).length, 1);
    const states = json(E, 'project.json').page.stages.map(s => s.state);
    assert.deepEqual(['done', 'part', 'gone'].map(k => states.filter(s => s === k).length), [2, 3, 1]);
    for (const [, f] of read(E, 'evidence.md').matchAll(/`\.\/(records[^`]+)`/g)) assert.ok(fs.existsSync(path.join(E, f)), f);
  });
});
