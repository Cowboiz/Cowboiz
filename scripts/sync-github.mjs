import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const cfg=JSON.parse(await fs.readFile(path.join(root,'docs/content.json'),'utf8'));
if(!/^[A-Za-z0-9-]{1,39}$/.test(cfg.username))throw new Error('Invalid GitHub username');
const headers={'Accept':'application/vnd.github+json','User-Agent':'personal-portfolio-sync','X-GitHub-Api-Version':'2022-11-28'};
if(process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
async function readPage(page){
 const res=await fetch('https://api.github.com/users/'+encodeURIComponent(cfg.username)+'/repos?type=owner&sort=updated&per_page=100&page='+page,{headers,signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw new Error('GitHub API returned '+res.status);
 const body=await res.json();if(!Array.isArray(body))throw new Error('Unexpected GitHub response'); return body;
}
try{
 const all=[];for(let page=1;page<=50;page++){const part=await readPage(page);all.push(...part);if(part.length<100)break;if(page===50)throw new Error('Too many public repositories to produce complete counts');}
 const repos=all.filter(r=>r.private===false&&r.fork===false&&r.owner?.login?.toLowerCase()===cfg.username.toLowerCase());
 const exclude=new Set((cfg.excludeRepositories||[]).map(x=>x.toLowerCase()));
 const output={available:true,updatedAt:new Date().toISOString().slice(0,10)+'T00:00:00Z',publicRepos:repos.length,stars:repos.reduce((v,r)=>v+(r.stargazers_count||0),0),languages:[...new Set(repos.map(r=>r.language).filter(Boolean))].sort(),repos:repos.filter(r=>!exclude.has(r.name.toLowerCase())).slice(0,6).map(r=>({name:r.name,url:r.html_url,description:r.description,language:r.language,stars:r.stargazers_count}))};
 await fs.writeFile(path.join(root,'docs/github.json'),JSON.stringify(output,null,2)+'\n');
 console.log('Synced public repository data.');
}catch(error){console.warn('GitHub sync skipped; preserving previous snapshot:',error.message);process.exitCode=0;}
