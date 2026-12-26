import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export const D=resolve('.shots')+'/';
mkdirSync(D,{recursive:true});
export async function open(o={}){
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],dumpio:process.env.DUMPIO==='1'});
 const ctx=await b.newContext(o.phone?{viewport:{width:800,height:360},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:o.w||1280,height:o.h||720}});
 if(o.init) await ctx.addInitScript(o.init);
 let p=await ctx.newPage(), errors=[]; p.setDefaultTimeout(9500);
 p.on('crash',()=>errors.push('PAGE CRASHED'));
 p.on('pageerror',e=>errors.push('PAGE '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ').slice(0,260)));
 p.on('console',m=>{if(m.type()==='error')errors.push('CON '+m.text().slice(0,200)); if(m.text().startsWith('>'))console.log(m.text());});
 for(let att=0;att<3;att++){try{await p.goto((o.url||process.env.GAME_URL||pathToFileURL(resolve("dist/index.html")).href)+(process.env.STORY||""));break;}catch(e){if(att===2)throw e;await p.waitForTimeout(500);}}
 await p.waitForTimeout(800);
 const G=(f,a)=>p.evaluate(f,a), wait=ms=>p.waitForTimeout(ms), shot=n=>p.screenshot({path:D+n+'.png'});
 const play=async(main=62)=>{await p.click('[data-a="new"]');await wait(250);await p.click('.begin'); if(await p.locator('.film-skip').isVisible()) await p.click('.film-skip');await wait(500);for(let i=0;i<40;i++){const s=await G(()=>({m:!!document.querySelector('.msgwrap'),b:__asteria.Engine.busy}));if(!s.m&&!s.b)break;if(s.m)await G(()=>__asteria.Msg.act('a'));await wait(60);}await G(m=>{const g=__asteria;g.s.f.main=m;g.s.f.sub=0;g.s.key.phone=1;},main);};
 return {b,p,G,wait,shot,errors,play,done:async()=>{console.log([...new Set(errors)].slice(0,8).join('\n')||'NO ERRORS');await b.close();}};
}
