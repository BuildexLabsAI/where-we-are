# Scenes: what there is and how to write it

Contents: project.json · scenes.js · cues · visuals · tones · scene types · own scene · layout limits

See `gallery.jpg` (same order as below). The full working example of every type is `../example/scenes.js`, with its text in
`../example/script.json`; copy from there.

## project.json

```json
{"name":"Project","slug":"project-status-video","lang":"en","date":"29 December 2026",
 "logo":{"img":"img/logo.png","imgDark":"img/logo-white.png"},
 "colors":{"ink":"#16202B","paper":"#EEF1F4","card":"#FBFCFD","main":"#2F5FD0","done":"#1F7A5C","part":"#E0A526","gone":"#C0392F"},
 "fonts":{"display":"img/brand.woff2","displayWeight":700,"displayCase":"none","text":"img/brand-text.woff2"},
 "pipe":[{"icon":"camera","label":"Photo"}],
 "voice":{"id":"…"},
 "captions":{},"layoutAccepted":[],
 "page":{"title":"…","h1":"…","note":"…","stagesTitle":"…","stages":[{"title":"","state":"done|part|gone","now":"","todo":""}],"asksTitle":"…","asks":[{"title":"","text":""}]}}
```

- `lang`: the language of the voice, the captions and the page (`en`, `fi`, `sv` …).
- `logo`: a picture (`img`, and `imgDark` for dark scenes), or `{"text":"Name"}` to write the name in the headline face.
- `colors`: leave out what the brand does not have; the values above are used. `ink` = near black, `paper` = background,
  `main` = the brand's strongest colour. Keep `done` greenish, `part` yellowish, `gone` reddish and apart from `main`:
  the viewer reads the state from them. Text colours on top are chosen by contrast automatically.
- `fonts`: leave out → Big Shoulders + Archivo (Latin letters with accents and € work). A brand font only as a file the project already has.
- `pipe`: 4–8 stages. `label` 1–2 words. `icon` = a Lucide name (lucide.dev), checked when the video opens.
- `page.fonts` = `{"link":"<Google Fonts address>","display":"Gabarito","text":"Gabarito","weight":800,"case":"none"}`: the page
  cannot use the video's font files. Leave out → Big Shoulders + Archivo.
- `page.words` holds the page's fixed words: `now, todo, status, chapters, done, part, gone` (Now, Still to do, Status,
  Chapters of the video, Done, Half done, Missing). They are ready in English and Finnish; another `lang` needs all
  seven here. Use the same three state words in the video.
- `page.about`: the page's description for search and link previews. `page.meta`: extra meta tags, `{"name":"content"}`.
- `voice`: `id` of the ElevenLabs voice; `model` and `settings` change the defaults.
- `page.stages` are the same stages as `pipe`; `page.asks` the same things as the last scene. The page never says more
  than the evidence.

## scenes.js

```js
import {scene,opener,journey,columns,cards,handover,rows,screens,pipe,statement,flow,plan,count,closer,custom} from './kit.js';
scene('04',{},[ cards({...}), handover({at:'The price list',...}), rows({at:'The shop has',...}) ]);
```

One `scene` for each id in `script.json`. The list holds one to four beats, shown one after another; the first starts with the
scene, each later one needs `at`. `{dark:1}` = dark background: good for the opening, the weak point and the end.

**Cue** (`at`, `statusAt`, `itemsAt` …): the words of that scene's text at which the thing appears: `'The orders become'`,
or with an offset in seconds `['The orders become',-.3]`, or `''` = the start of the scene. The words must stand in the text
letter for letter.

**Visual** (fills its box):

| Write | Shows |
|---|---|
| `'icon:truck'` or `{icon:'truck',tone:'done'}` | a big icon in a circle |
| `{img:'img/x.png',frame:'browser'}` | a web screen in a window, gently swaying |
| `{img,frame:'phone'}` | a phone screen: a portrait screenshot without its own frame, 390×822 or that shape (`shot --phone` makes it), or its sides are cropped |
| `{img}` / `{img,pos:'50% 20%'}` | a photo on a card; `pos` moves the crop |
| `{img,frame:'cut'}` | a cut-out with a transparent background, floating |
| `{img,frame:'dots'}` | the picture assembles from thousands of dots: for the opening and the end (a cut-out or a logo works best) |
| `{big:'29',text:'videos published'}` | a number and what it is |
| `{list:[{text,sub,tone}]}` | up to five lines with ticks |
| `{bars:[{label,value:0.6,text:'60 €',tone}]}` | bars, value 0–1. Real numbers only |
| `{doc:'Contract',sign:true}` | a paper that writes itself, with a signature |
| `{draw:(ctx,t,w,h,since)=>{…}}` | your own canvas picture |

Every picture takes `note:'Illustration'` for a label in its corner.

**Tones:** `done` `part` `gone` = the three states · `main` brand · `off` grey, switched off or waiting · `dark` · `plain`.

## Scene types

| Type | For | Fields |
|---|---|---|
| `opener` | the hook | `visuals:[{at,visual}]`, `lines:[{at,text,num?}]` (shown one at a time), `end:{at,text}` = logo + line + date |
| `journey` | the whole pipeline: board → camera travels through the stations → back to the board. Light scene only | `title, sub, stations:[{at,title,text,visual}]`, `back:{at,pills:[{at,text,icon,tone}]}`, `bots:true` = small robots carry the work between the stages |
| `columns` | 2–4 works side by side | `title, items:[{at,title,visual,dark,status:{text,tone}}], statusAt` |
| `cards` | what is done, missing or asked, 2–8 cards | `title, items:[{text,sub,icon,at}]` or `itemsAt` (all in a row), `tone:'gone'` colours them, `numbers`, `stamp:{text,at,tone,icon}`, `ticksAt` |
| `handover` | sent to someone, waiting for the answer | `title, from:{icon,label}, to:{icon,label,at}, pill:{text,at}` |
| `rows` | features with a state on each line, picture beside | `title, items:[{text,sub,at,state}], visual` (3–6 lines) |
| `screens` | real screens gliding past | `imgs:[3–5 landscape pictures], label:{text}, stamp:{text,at}` ("Sample data") |
| `pipe` | the pipeline with states: the weak point, or the final status | `title, stamp, states:[{i,tone,at,focus}], dimAt, legend:[['done','Done'],…], legendAt, bar:{text,at}, runner:{at}, pills` (`i` starts at 0) |
| `statement` | one strong fact | `big, title, sub, subAt, tone, visual` |
| `flow` | A → B → C and what is between them | `title, items:[{icon,label}], between:{icon,label,at,tone}, pill:{text,at,icon,tone}` |
| `plan` | the phases, with a picture for the current one | `title, steps:[{title,sub,at,visual}]` (3–6) |
| `count` | steps ahead as dots, then a line with the releases | `n, label, split:[{n,label,tone,at}], kinds:'0011…'` (which split each step is, in order), `line:{at,title,items:[{i,text,at,tone}],pill:{text,at,to}}` (`i` starts at 1) |
| `closer` | logo, last words, picture. The opening and this are always dark: a figure drawn with black lines goes in as a photo with its own light background | `at, text, visual` |

Text fields take `<br>`. A text that does not fit becomes smaller by itself; if `look` still names it, shorten it.

## Own scene

```js
custom({at:'…',html:x=>`<div class=fx ${box(80,300,600)} ${x.fx('The orders become')}>…</div>`,
 frame:(t,el,x)=>{ const k=P(t,x.at('The orders become'),1.2); el.querySelector('.p').style.opacity=k }})
```

Also import `box, P, mix, mixC, C, I, pill, title, V`. `box(left,top,width,height,css)` places on the 1920×1080 frame,
`x.fx(cue,offset,kind)` brings in (`up left right pop stamp growx growy fade`), `x.out(cue)` takes away, `P(t,start,duration)`
is progress 0–1, `C` the colours, `I('truck')` an icon. Everything is a function of `t`: no timers, no CSS animation, no
random numbers, or the frames will not match.

## Layout limits

- Frame 1920×1080. Keep text between x 80–1840 and y 130–1000: the logo and chapter are above, the progress line below.
- Text at least 27 px (the check fails under it); 40 px and up reads well on a phone.
- Something new on the screen at least every 4–5 seconds.
- Station titles 1–2 words, station text one sentence, card text 1–4 words.
