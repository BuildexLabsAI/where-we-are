// Reads the scenes of <dir>/script.json aloud with ElevenLabs, then listens to them back (speech-to-text).
// Scenes whose words have not changed are skipped, so a second run costs only the changed scenes.
// The key comes from the environment (ELEVENLABS_API_KEY) and is never printed or written.
// The voice is "voice":{"id":"..."} in project.json: any voice of the account or the Voice Library.
// usage: node voice.mjs <dir> [--dry]     --dry costs nothing: letters to voice and, with a key, the credits left
import fs from 'fs';import path from 'path';
const dir=process.argv[2],dry=process.argv.includes('--dry'),key=process.env.ELEVENLABS_API_KEY;if(!dir){console.log('usage: node voice.mjs <dir> [--dry]');process.exit(2)}if(!key&&!dry){console.log('VOICE-FAILED no ELEVENLABS_API_KEY in the environment');process.exit(2)}
const A=path.join(dir,'audio');fs.mkdirSync(A,{recursive:true});const L=JSON.parse(fs.readFileSync(path.join(dir,'script.json'))).scenes,PJ=JSON.parse(fs.readFileSync(path.join(dir,'project.json')));
const V={model:'eleven_v4',settings:{stability:.35,similarity_boost:.75,style:.45,use_speaker_boost:true,speed:1.05},...PJ.voice},H={'xi-api-key':key},U='https://api.elevenlabs.io/v1/',LANG=(PJ.lang||'en').split('-')[0],picked=!!V.id&&V.id!='TODO';if(!picked&&!dry){console.log('VOICE-FAILED no voice chosen: pick one at elevenlabs.io/app/voice-library and put its id in project.json as "voice":{"id":"..."}');process.exit(2)}
const used=async()=>{if(!key)return'unknown, no ELEVENLABS_API_KEY here';const r=await fetch(U+'user/subscription',{headers:H});if(!r.ok)return null;const j=await r.json();return{used:j.character_count,limit:j.character_limit}};
const rd=f=>{try{return JSON.parse(fs.readFileSync(f))}catch{return null}};
const have=s=>{const a=rd(`${A}/${s.id}.json`);return a&&a.t==s.t&&a.voice==V.id&&fs.existsSync(`${A}/${s.id}.mp3`)?a:null},todo=L.filter(s=>!have(s));
const before=await used();console.log('letters in the script',L.reduce((n,s)=>n+s.t.length,0),'| letters to voice now',todo.reduce((n,s)=>n+s.t.length,0),'| credits',JSON.stringify(before),picked?'':'| no voice chosen yet');
if(before?.limit&&before.limit-before.used<todo.reduce((n,s)=>n+s.t.length,0)*1.2){console.log('VOICE-FAILED not enough credits left');process.exit(3)}
let bad=0;if(!dry)for(const s of todo){
 const no=rd(`${A}/${s.id}.refused.json`)||[];if(no.some(x=>x.t==s.t&&x.voice==V.id)){console.log(s.id,'FAILED: this text was voiced before and its timing did not match. Nothing was sent. Change the text of the scene first');bad++;continue}
 const r=await fetch(`${U}text-to-speech/${V.id}/with-timestamps?output_format=mp3_44100_128`,{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify({text:s.t,model_id:V.model,voice_settings:V.settings})});
 if(!r.ok){console.log(s.id,'FAILED',r.status,(await r.text()).slice(0,300));bad++;break}const j=await r.json(),mp3=Buffer.from(j.audio_base64,'base64');
 // one second for each letter of the text; the service can count a rare letter in its own way
 const al=j.alignment,c=(al?.characters||[]).flatMap((x,i)=>[...x].map(()=>al.character_start_times_seconds[i]));
 if(al?.characters?.join('')!==s.t){fs.writeFileSync(`${A}/${s.id}.refused.json`,JSON.stringify([...no,{t:s.t,voice:V.id}]));console.log(s.id,'FAILED: the timing does not match the text letter for letter. Change the text: plain letters, and digits written as words');bad++;continue}
 // saved before anything else can fail: this voice is paid for
 const end=al.character_end_times_seconds.at(-1);fs.writeFileSync(`${A}/${s.id}.mp3`,mp3);fs.writeFileSync(`${A}/${s.id}.json`,JSON.stringify({t:s.t,voice:V.id,c,end,heard:null}));
 console.log(s.id,'ok',s.t.length,'letters',end,'s')}
if(!dry)for(const s of L){const a=have(s);if(!a||a.heard)continue;let why='';
 try{const f=new FormData();f.append('model_id','scribe_v2');f.append('language_code',LANG);f.append('tag_audio_events','false');f.append('file',new Blob([fs.readFileSync(`${A}/${s.id}.mp3`)],{type:'audio/mpeg'}),s.id+'.mp3');
  const q=await fetch(U+'speech-to-text',{method:'POST',headers:H,body:f});if(q.ok)a.heard=(await q.json()).text;else why=q.status}catch(e){why=e.message}
 if(a.heard)fs.writeFileSync(`${A}/${s.id}.json`,JSON.stringify(a));else{console.log(s.id,'FAILED: could not listen to the voice',why,'- run the same command again, the voice is kept');bad++}}
const after=await used();fs.writeFileSync(`${A}/usage-${Date.now()}.json`,JSON.stringify({before,after,voiced:dry?[]:todo.map(s=>s.id)}));console.log('credits after',JSON.stringify(after));console.log(bad?'VOICE-FAILED':'VOICE-DONE');process.exit(bad?1:0);
