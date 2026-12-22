import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const config=JSON.parse(await fs.readFile('docs/content.json','utf8'));
const snapshot=JSON.parse(await fs.readFile('docs/github.json','utf8'));
class Node {
  constructor(tag){this.tagName=tag;this.childNodes=[];this.events={};this.attrs={};this.className='';this._text='';this.open=false;}
  set textContent(v){this._text=String(v);this.childNodes=[];}
  get textContent(){return this._text+this.childNodes.map(n=>n.textContent).join('');}
  append(...n){this.childNodes.push(...n);}
  replaceChildren(...n){this._text='';this.childNodes=n;}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,f){this.events[k]=f;}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const ids = new Map();
const get = id => {if(!ids.has(id))ids.set(id,new Node('div'));return ids.get(id);};
const brandMark = new Node('span'),brandName=new Node('span');
const document = {
  getElementById:get,createElement:tag=>new Node(tag),createTextNode:text=>{const n=new Node('#text');n.textContent=text;return n;},
  querySelector:sel=>sel==='.brand-mark'?brandMark:brandName,
  querySelectorAll:()=>[new Node('a')]
};
const ctx=vm.createContext({document,location:{href:'https://cowboiz.github.io/Cowboiz/'},URL,console,
fetch:async url=>({ok:true,json:async()=>url.includes('content.json')?config:snapshot})});
const source=await fs.readFile('docs/assets/app.js','utf8');
await vm.runInContext(source,ctx);
assert.equal(get('name').textContent,config.name+'.');
assert.equal(get('projects').childNodes.length,config.projects.length);
assert.equal(get('skill-grid').childNodes.length,config.skills.length);
const filter=get('filters').childNodes.find(n=>n.textContent==='AI');
filter.events.click();
assert.equal(get('projects').childNodes.length,config.projects.filter(p=>p.category==='AI').length);
const card=get('projects').childNodes[0];
const button=card.childNodes[1].childNodes.at(-1).childNodes[0];
button.events.click();
assert.equal(get('project-dialog').open,true);
assert.ok(get('dialog-body').textContent.includes('LocalMind'));
get('close-dialog').events.click();
assert.equal(get('project-dialog').open,false);
if(!snapshot.available)assert.match(get('activity-status').textContent,/not been synced/);
console.log('PASS: configuration rendering, category filtering, project detail open/close, GitHub snapshot state (mock DOM).');
