// The whole chain with a voice that costs nothing: sound, video, page, check. Minutes: node --test tests/full.test.mjs
import {it} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {example, fakeVoice, json, plannedParts, read, run, tmp, write} from './helper.mjs';

it('makes a video and a page that pass the check, and the check finds what is broken', {timeout: 45 * 60e3}, async () => {
  const W = await example('full', ['01', '02', '06', '08']);
  fakeVoice(W, 10);
  fs.mkdirSync(path.join(W, 'img', 'deep'));
  write(path.join(W, 'img', 'deep', 'shown.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  for (const c of ['time', 'look', 'sound', 'render', 'page']) {
    const r = await run(c, W);
    assert.equal(r.code, 0, `${c}\n${r.out}`);
    if (c === 'look') assert.match(r.out, /no layout faults/);
  }
  const ok = await run('check', W);
  assert.equal(ok.code, 0, ok.out);
  assert.match(ok.out, /CHECK-PASSED/);

  // each fault is planted alone, found, and taken away again
  const planted = async (file, change, finds) => {
    const f = path.join(W, file), before = fs.readFileSync(f);
    write(f, change(before.toString()));
    const r = await run('check', W);
    fs.writeFileSync(f, before);
    assert.equal(r.code, 1, `${file}\n${r.out}`);
    assert.deepEqual(r.out.split('\n').filter(l => l.startsWith('FAIL')).map(l => finds.findIndex(m => m.test(l))), finds.map((_, i) => i), r.out);
  };
  await planted('script.json', s => s.replace('"t": "', '"t": "Now. ').replace('"t":"', '"t":"Now. '), [/the timing is from the present words/]);
  await planted('project.json', s => JSON.stringify({...JSON.parse(s), page: {...JSON.parse(s).page, note: 'Another note'}}), [/the page is made from the present project\.json/]);
  await planted('evidence.md', s => s.replace('./records/test-weeks.csv', './records/lost.csv'), [/every scene has its claims.*source does not exist: \.\/records\/lost\.csv/]);
  await planted('scenes.js', s => s.replace('The weak point', 'A weak point'), [/the video is drawn from the present scenes.*run "render"/, /no text cut.*run "look" again/]);
  await planted('project.json', s => JSON.stringify({...JSON.parse(s), music: 0.3}), [/the video is drawn from the present scenes.*run "render"/]);
  await planted('img/deep/shown.svg', () => '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"></svg>', [/the video is drawn/, /no text cut.*run "look" again/]);
  const aside = tmp('aside'), video = path.join('page', 'media', json(W, 'project.json').slug + '.mp4');
  fs.copyFileSync(path.join(W, video), path.join(aside, 'keep.mp4'));
  fs.appendFileSync(path.join(W, video), 'x');
  const other = await run('check', W);
  assert.match(other.out, /FAIL the video is drawn.*the page has another video/);
  fs.renameSync(path.join(aside, 'keep.mp4'), path.join(W, video));
  assert.equal((await run('check', W)).code, 0);

  // a stopped render goes on with its ready parts, but never mixes them with changed pictures
  for (const k of ['03', '04']) fs.unlinkSync(path.join(W, 'tmp', 'seg', `s${k}.mp4`));
  assert.equal(await plannedParts(W, '--resume'), 2);
  const scenes = read(W, 'scenes.js'), project = read(W, 'project.json'), segments = path.join(W, 'tmp', 'seg');
  fs.cpSync(segments, path.join(aside, 'keep'), {recursive: true});
  const planned = async (file, text, ...args) => {
    fs.rmSync(segments, {recursive: true});
    fs.cpSync(path.join(aside, 'keep'), segments, {recursive: true});
    write(path.join(W, file), text);
    const n = await plannedParts(W, ...args);
    write(path.join(W, 'scenes.js'), scenes);
    write(path.join(W, 'project.json'), project);
    return n;
  };
  const changed = scenes.replace('The weak point', 'A weak point');
  assert.equal(await planned('scenes.js', changed, '--resume'), 24);
  const some = await planned('scenes.js', changed, '--scenes', '06');
  assert.ok(some > 2 && some < 20, `${some} parts for one scene`);
  assert.equal(await planned('scenes.js', changed, '--scenes', '02'), 24);
  assert.equal(await planned('project.json', JSON.stringify({...JSON.parse(project), colors: {main: '#114488'}}), '--scenes', '06'), 24);
});
