const $ = (id) => document.getElementById(id);
function element(tag, className, text) { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; }
function add(parent, ...nodes) { parent.append(...nodes); return parent; }
function safeURL(value) { if (!value) return null; try { const url = new URL(value, location.href); return /^https?:$/.test(url.protocol) ? url.href : null; } catch { return null; } }
function external(text, url, className = 'text-link') { const safe = safeURL(url); if (!safe) return null; const a = element('a', className, text); a.href = safe; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
function tags(values) { return add(element('div','tags'), ...values.map(value => element('span','tag',value))); }
function setText(id,value) { $(id).textContent = value; }
function projectVisual(kind) {
  const visual = element('div','project-visual');
  visual.setAttribute('aria-hidden','true');
  if (kind === 'localmind') {
    const window = element('div','mini-window');
    const top = add(element('div','mini-top'),element('span','','LocalMind'),element('span','','● LOCAL'));
    const side = add(element('div','mini-side'),element('i'),element('i'),element('i'),element('i'));
    const chat = add(element('div','mini-chat'),element('div','bubble user','Query local documents…'),element('div','bubble bot','Retrieving context'));
    add(window,top,add(element('div','mini-body'),side,chat)); visual.append(window);
  } else if (kind === 'projectmatch') {
    const window = element('div','mini-window');
    const top = add(element('div','mini-top'),element('span','','ProjectMatch'),element('span','','● CURATED'));
    const side = add(element('div','mini-side'),element('i'),element('i'),element('i'),element('i'));
    const flow = add(element('div','mini-chat'),element('div','bubble user','Request → Review'),element('div','bubble bot','Match → Engagement'));
    add(window,top,add(element('div','mini-body'),side,flow)); visual.append(window);
  } else visual.append(element('div','core-logo','<>'));
  visual.append(element('span','visual-caption','Concept illustration'));
  return visual;
}
const dialog = $('project-dialog');
$('close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
function showProject(p) {
  const inner = element('div','modal-project');
  add(inner,element('h2','',p.name),element('p','',p.description),tags(p.stack),element('h3','','The problem'),element('p','',p.problem),element('h3','','My approach'),element('p','',p.approach),element('h3','','Project highlights'));
  const ul = element('ul'); p.highlights.forEach(i=>ul.append(element('li','',i))); inner.append(ul);
  const links=element('div','hero-actions');
  for (const a of [external('View source ↗',p.repoUrl,'button secondary'),external('Live demo ↗',p.demoUrl,'button primary')]) if(a) links.append(a);
  if (links.childNodes.length) inner.append(links);
  $('dialog-body').replaceChildren(inner); dialog.showModal();
}
function renderProjects(projects,category='All') {
  const filtered = projects.filter(p=>category==='All'||p.category===category);
  $('projects').replaceChildren();
  for(const p of filtered) {
    const card = element('article','project-card');
    const content = element('div','project-content');
    const meta = add(element('div','project-meta'),element('span','category',p.category),element('span','',p.status));
    const detail = element('button','detail-button','Project details ↗'); detail.type='button'; detail.addEventListener('click',()=>showProject(p));
    const actions = add(element('div','project-actions'),detail);
    const source=external('Source ↗',p.repoUrl); if(source) actions.append(source);
    add(content,meta,element('h3','',p.name),element('p','',p.description),tags(p.stack),actions); add(card,projectVisual(p.visual),content); $('projects').append(card);
  }
  if(!filtered.length) $('projects').append(element('p','muted','No projects in this category.'));
}
function render(data) {
  document.title = data.name+' — '+data.role;
  setText('name',data.name); $('name').append(element('span','','.')); setText('role',data.role); setText('tagline',data.tagline); setText('intro',data.intro); setText('location',data.location); setText('footer-name',data.name); setText('year',new Date().getFullYear());
  document.querySelector('.brand-mark').replaceChildren(document.createTextNode(data.initials),element('span','','.')); document.querySelector('.brand-name').textContent=data.username;
  document.querySelectorAll('[data-github]').forEach(a=>{const url=safeURL(data.githubUrl);if(url)a.href=url;});
  $('about-copy').replaceChildren(...data.about.map(p=>element('p','',p)));
  $('focus').replaceChildren(...data.focus.map(f=>element('div','focus-row',f)));
  const categories=['All',...new Set(data.projects.map(p=>p.category))];
  const buttons=categories.map(category=>{const b=element('button','filter',category);b.type='button';b.setAttribute('aria-pressed',String(category==='All'));b.addEventListener('click',()=>{buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));renderProjects(data.projects,category);});return b;});
  $('filters').replaceChildren(...buttons);renderProjects(data.projects);
  $('skill-grid').replaceChildren(...data.skills.map(s=>add(element('article','skill-card'),element('h3','',s.title),element('p','',s.description),tags(s.items))));
  $('notes-list').replaceChildren(...data.notes.map(n=>{const head=element('h3');const link=external(n.title,n.url);if(link)head.append(link);else head.textContent=n.title;return add(element('article','note'),add(element('div'),head,element('p','',n.description)),element('span','note-topic',n.topic+(n.url?'':' · In progress')));}));
  for(const link of [external('LinkedIn ↗',data.linkedinUrl,'button secondary'),external('Résumé ↗',data.resumeUrl,'button secondary')])if(link)$('contact-links').append(link);
  if(data.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){const a=element('a','button secondary','Email ↗');a.href='mailto:'+data.email;$('contact-links').append(a);}
}
function renderActivity(g) {
  const stats=[['Public repositories',g.publicRepos],['Public repository stars',g.stars],['Primary languages',g.available?g.languages.length:null]];
  $('stats').replaceChildren(...stats.map(([label,value])=>add(element('div','stat'),element('strong','',value===null||value===undefined?'—':String(value)),element('span','',label))));
  $('repo-list').replaceChildren();
  if(!g.available){setText('activity-status','Public data has not been synced yet.');return;}
  const when=g.updatedAt?new Date(g.updatedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Unknown';
  setText('activity-status','Last successful sync: '+when+' (UTC) · Public, non-fork repositories.');
  for(const repo of g.repos){const link=external(repo.name,repo.url);if(!link)continue;
    const info=add(element('div'),link,element('p','',repo.description||'No description provided.'));
    $('repo-list').append(add(element('div','repo-row'),info,element('small','', (repo.language||'Other')+' · '+repo.stars+' ★')));
  }
}
async function init() {
  setText('year',new Date().getFullYear());
  try {
    const res=await fetch('./content.json');if(!res.ok)throw new Error('content');const data=await res.json();render(data);
  }catch(e){$('projects').replaceChildren(element('p','status-box','Could not load content. Please open this site through a local HTTP server or GitHub Pages.'));}
  try {const res=await fetch('./github.json');if(!res.ok)throw new Error('github');renderActivity(await res.json());}
  catch {renderActivity({available:false,publicRepos:null,stars:null,languages:[],repos:[]});}
}
init();
