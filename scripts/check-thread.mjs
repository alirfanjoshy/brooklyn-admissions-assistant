import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const app=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
const fn=app.slice(app.indexOf('function recentConversation()'),app.indexOf('async function send'));
let rows=[];
function row(role,text,{edited,failed=false,error=false}={}){
 return {classList:{contains:key=>({user:role==='user','failed-turn':failed,'chat-error':error}[key]||false)},querySelector:selector=>selector==='.draft-editor'?(edited===undefined?null:{value:edited}):{textContent:text},querySelectorAll:()=>[{textContent:text}]};
}
const context=vm.createContext({$:()=>({querySelectorAll:()=>rows})});vm.runInContext(fn,context);
const history=()=>JSON.parse(JSON.stringify(vm.runInContext('recentConversation()',context)));
assert.deepEqual(history(),[]);
rows=[row('user','original inquiry'),row('assistant','original draft',{edited:'manually edited reply'}),row('user','failed request',{failed:true}),row('assistant','error',{error:true})];
assert.deepEqual(history(),[{role:'user',content:'original inquiry'},{role:'assistant',content:'manually edited reply'}]);
rows=[row('user','original inquiry'),...Array.from({length:40},(_,i)=>row(i%2?'assistant':'user',String(i)+'x'.repeat(4000)))];
let messages=history();assert.equal(messages[0].content,'original inquiry');assert.ok(messages.at(-1).content.startsWith('39'));assert.ok(messages.length<=15);assert.ok(messages.reduce((n,m)=>n+m.content.length,0)<=42000);
rows=[];assert.deepEqual(history(),[]);
console.log('PASS: edited draft context, failed-turn exclusion, original inquiry retention, history budget, and empty thread.');
