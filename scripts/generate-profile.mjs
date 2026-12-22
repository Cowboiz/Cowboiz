import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const config=JSON.parse(await fs.readFile(path.join(root,'docs/content.json'),'utf8'));
const github=JSON.parse(await fs.readFile(path.join(root,'docs/github.json'),'utf8'));
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md=v=>String(v).replace(/[\\`*_\[\]<>]/g,'\\$&');
const palette={
 dark:{bg:'#0b0b0d',line:'#29292e',text:'#f4f2f2',muted:'#a8a6ae',accent:'#f24646',tile:'#1c1c21',glow:'#3d1a20'},
 light:{bg:'#fbf8f8',line:'#e2d9d9',text:'#231e21',muted:'#6e6268',accent:'#be2929',tile:'#f1e7e9',glow:'#fae4e6'}
};
function header(mode){
 const p=palette[mode];let pixels='';
 for(let row=0;row<7;row++) for(let col=0;col<12;col++){
  const lit=(row*5+col*3+row*col)%8<3;
  const opacity=lit?(.38+((row+col)%5)*.13):1;
  pixels+='<rect x="'+(755+col*22)+'" y="'+(65+row*22)+'" width="17" height="17" rx="3" fill="'+(lit?p.accent:p.tile)+'" opacity="'+opacity+'"'+(lit?' class="pulse" style="animation-delay:'+((row+col)%9*.32)+'s"':'')+'/>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="290" viewBox="0 0 1080 290" role="img" aria-label="'+esc(config.name+' — '+config.role)+'"><style>.pulse{animation:pulse 7s ease-in-out infinite}@keyframes pulse{0%,80%,100%{opacity:.55}40%,60%{opacity:1}}@media(prefers-reduced-motion:reduce){.pulse{animation:none}}</style><rect x="1" y="1" width="1078" height="288" rx="16" fill="'+p.bg+'" stroke="'+p.line+'" stroke-width="2"/><g font-family="ui-monospace,SFMono-Regular,Consolas,monospace"><circle cx="45" cy="43" r="5" fill="'+p.accent+'"/><text x="61" y="48" font-size="14" fill="'+p.accent+'" letter-spacing="1.4">SOFTWARE / AI</text><text x="42" y="116" font-size="49" font-weight="700" fill="'+p.text+'">'+esc(config.name)+'<tspan fill="'+p.accent+'">.</tspan></text><text x="44" y="157" font-size="19" fill="'+p.muted+'">'+esc(config.role)+'</text><path d="M44 190H640" stroke="'+p.line+'"/><text x="44" y="223" font-size="15" fill="'+p.muted+'">@'+esc(config.username)+'  /  '+esc(config.location)+'</text><text x="44" y="253" font-size="13" fill="'+p.accent+'">LOCAL-FIRST AI · BACKEND · ENGINEERING</text>'+pixels+'<text x="755" y="244" font-size="13" fill="'+p.muted+'">BUILDING &amp; LEARNING</text></g></svg>';
}
function metrics(mode){
 const p=palette[mode];
 const values=[['PUBLIC REPOS',github.available?github.publicRepos:'—'],['REPO STARS',github.available?github.stars:'—'],['LANGUAGES',github.available?github.languages.length:'—']];
 const blocks=values.map(([label,value],i)=>{const x=35+i*344;return '<text x="'+x+'" y="87" font-size="41" font-weight="700" fill="'+p.text+'">'+esc(value)+'</text><text x="'+x+'" y="117" font-size="13" fill="'+p.muted+'">'+label+'</text>'}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="162" viewBox="0 0 1080 162" role="img" aria-label="GitHub public repository activity"><rect x="1" y="1" width="1078" height="160" rx="13" fill="'+p.bg+'" stroke="'+p.line+'" stroke-width="2"/><g font-family="ui-monospace,SFMono-Regular,Consolas,monospace"><text x="35" y="32" font-size="12" fill="'+p.accent+'">'+(github.available?'GITHUB / PUBLIC ACTIVITY':'GITHUB / AWAITING FIRST SYNC')+'</text><path d="M365 46V130M709 46V130" stroke="'+p.line+'"/>'+blocks+'</g></svg>';
}
await fs.mkdir(path.join(root,'profile'),{recursive:true});
for(const mode of Object.keys(palette)){await fs.writeFile(path.join(root,'profile','header-'+mode+'.svg'),header(mode));await fs.writeFile(path.join(root,'profile','metrics-'+mode+'.svg'),metrics(mode));}
const picture=name=>'<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/'+name+'-dark.svg">\n  <img src="profile/'+name+'-light.svg" alt="'+(name==='header'?md(config.name)+' — '+md(config.role):'Public GitHub repository activity')+'" width="100%">\n</picture>';
const projectLines=config.projects.map(p=>'- **'+(p.repoUrl?'['+md(p.name)+']('+p.repoUrl+')':md(p.name))+'** — '+md(p.description)+' *('+md(p.status)+')*').join('\n');
const skillLines=config.skills.map(s=>'- **'+md(s.title)+':** '+s.items.map(md).join(' · ')).join('\n');
const readme = [
picture('header'),
'## About me', md(config.intro),
'**Current focus:** '+config.focus.map(md).join(' · '),
'## Featured work',projectLines,
'## Toolkit',skillLines,
'## GitHub activity',picture('metrics'),github.available?'Public, non-fork repositories only. Automatically refreshed.':'Metrics will appear after the first successful automated sync.',
'## Connect','[Portfolio]('+config.siteUrl+') · [GitHub]('+config.githubUrl+')'+(config.linkedinUrl?' · [LinkedIn]('+config.linkedinUrl+')':'')+(config.email?' · [Email](mailto:'+config.email+')':'')
].join('\n\n')+'\n';
await fs.writeFile(path.join(root,'README.md'),readme);
