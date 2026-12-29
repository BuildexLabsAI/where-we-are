// Remakes the repository's own pictures from the Bread Club example.
//   node scripts/make-pictures.mjs gallery        src/where-are-we-now/references/gallery.jpg: one picture for each scene type
//   node scripts/make-pictures.mjs demo <video>   docs/demo.gif: short moments of a rendered example video
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {REPO, SKILL, example, json, run} from '../tests/helper.mjs';

const [what, video] = process.argv.slice(2);
const SHOTS = [
  ['opener', '01', 'This is Bread Club', 1.5], ['journey: the board', '02', 'A person does', 1.5], ['journey: a station', '02', 'The bakery bakes', 1.2],
  ['columns', '03', 'They are at', 1.6], ['cards', '04', 'written and', 1], ['handover', '04', 'we wait', 1.5],
  ['rows', '04', 'gift cards', 1.3], ['screens', '05', 'But the orders', 0.8], ['cards with a state', '05', 'real payments', 1],
  ['pipe: the weak point', '06', 'weak point', 0.6], ['statement', '06', 'The other two', 1], ['flow', '06', 'That has', 0.8],
  ['plan', '07', 'Second', 1], ['count: the steps', '07', 'six are', 1.4], ['count: the releases', '07', 'A rehearsal', 1.6],
  ['pipe: the final status', '08', 'The next step', 2], ['closer', '08', 'That is how', 2.4],
];

if (what === 'gallery') {
  const W = await example('gallery');
  await run('time', W);
  const T = json(W, 'timeline.json').scenes;
  const at = SHOTS.map(([, id, cue, later]) => {
    const s = T.find(x => x.id === id), i = s.t.indexOf(cue);
    if (i < 0) throw Error(`"${cue}" is not in scene ${id}`);
    return +(s.c[i] + later).toFixed(1);
  });
  const r = await run('look', W, '--at', at.join(','));
  if (r.code) throw Error(r.out);
  const L = path.join(W, 'tmp/look-at'), files = fs.readdirSync(L);
  const cells = SHOTS.map(([name, id], i) => {
    const f = files.find(x => x === `${id}-${at[i].toFixed(1).padStart(5, '0')}.jpg`);
    return `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(L, f)).toString('base64')}"><figcaption>${name}</figcaption></figure>`;
  });
  const {chromium} = createRequire(import.meta.url)(path.join(SKILL, 'vendor/playwright-core'));
  const file = /headless browser draws a picture: (.*)$/m.exec((await run('doctor')).out)[1];
  const b = await chromium.launch({executablePath: file, args: ['--single-process', '--no-zygote']}), p = await b.newPage({viewport: {width: 1800, height: 900}});
  await p.setContent(`<style>body{margin:0;padding:24px;background:#fff;font:600 24px system-ui,sans-serif;color:#16202B;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}figure{margin:0}img{width:100%;display:block;border-radius:8px}figcaption{margin-top:8px}</style>${cells.join('')}`);
  await p.screenshot({path: path.join(SKILL, 'references/gallery.jpg'), type: 'jpeg', quality: 80, fullPage: true});
  await b.close();
  console.log('gallery ready', SHOTS.length, 'pictures');
} else if (what === 'demo' && video) {
  const T = json(path.dirname(path.dirname(path.resolve(video))), 'timeline.json').scenes, sec = (id, cue) => { const s = T.find(x => x.id === id); return s.c[s.t.indexOf(cue)]; };
  const cuts = [[sec('01', 'Six stages') - 0.2, 4.2], [sec('02', 'The orders become') - 0.4, 3.4], [sec('07', 'First a trial') - 0.2, 3.6], [sec('08', 'Two stages') - 0.4, 3.4]];
  const trims = cuts.map(([a, d], i) => `[0:v]trim=${a}:${a + d},setpts=PTS-STARTPTS[v${i}]`).join(';');
  fs.mkdirSync(path.join(REPO, 'docs'), {recursive: true});
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', video, '-filter_complex', `${trims};${cuts.map((_, i) => `[v${i}]`).join('')}concat=n=${cuts.length}:v=1,fps=10,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, path.join(REPO, 'docs/demo.gif')]);
  console.log('demo ready', (fs.statSync(path.join(REPO, 'docs/demo.gif')).size / 1e6).toFixed(1) + ' MB');
} else {
  console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(0, 3).join('\n'));
  process.exit(2);
}
