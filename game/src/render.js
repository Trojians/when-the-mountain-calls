// Rendering: the map reads at a glance; quest, clue, gear and prices sit beside it.
import {W,H,REGIONS,GEAR,ENEMIES} from './data.js';
import {forecastChoices,nearestThreat,describeIntent} from './combat.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function render(state){
 const r=state.pass.regions[state.region],p=state.player;
 $('seed').textContent=state.seed;
 $('passbar').innerHTML=REGIONS.map((m,i)=>
  `<div class="region ${i===state.region?'here':''} ${state.pass.regions[i].visited?'done':''} ${state.phase==='return'?'return':''}"><b>${i+1}. ${m.short}</b>${i===state.region?'@ YOU ARE HERE':state.pass.regions[i].visited?'crossed':'—'}</div>`).join('');
 $('banner').textContent=state.phase==='return'
  ?`THE WAY BACK — Region ${state.region+1}/9 · ${r.meta.name}: avalanche rubble (^), meltwater (w), spans gone. Reach the trailhead (X).`
  :`Region ${state.region+1}/9 · ${r.meta.name} — ${r.meta.note}.  ${state.objectiveDone?'Quest done: turn back.':'Go east (>), gear first, summit last.'}`;
 // map with intent telegraphs
 const foeAt=new Map(r.enemies.filter(e=>e.hp>0).map(e=>[e.x+','+e.y,e]));
 const itemAt=new Map(r.items.map(i=>[i.x+','+i.y,i]));
 const threat=nearestThreat(state);
 let html='';
 for(let y=0;y<H;y++){for(let x=0;x<W;x++){
   if(x===p.x&&y===p.y){html+='<span class="p">@</span>';continue}
   const foe=foeAt.get(x+','+y);
   if(foe){const hot=foe===threat&&foe.intent&&['lunge','shot','charge'].includes(foe.intent.label);
     html+=`<span class="${hot?'intent':'e'}" title="${ENEMIES[foe.kind].name}">${foe.kind}</span>`;continue}
   const item=itemAt.get(x+','+y);
   if(item){html+=`<span class="gear">${item.kind==='gear'?GEAR[item.id].icon:'!'}</span>`;continue}
   const t=r.grid[y][x];
   const cls=t==='#'?'wall':t==='~'||t==='w'?'ice':t==='%'?'chasm':t==='*'?'fire':t==='?'?'clue':t==='&'?'obj':t==='<'||t==='>'||t==='X'?'exit':t===':'||t==='^'?'haz':'';
   html+=cls?`<span class="${cls}">${esc(t)}</span>`:esc(t);
 }html+='\n'}
 $('map').innerHTML=html;
 $('legend').innerHTML='@ you · h Hookjaw · c Slate Crow · g Crag Goat · w Cold Wisp · m Marmot Thief · ~ ice · % chasm · = bridge · * brazier · o cover · : scree · ^ avalanche · w meltwater · ? clue · &amp; ninth bell · &lt; back · &gt; onward<br>All ASCII art is original to this game; no external asset packs are used.';
 const q=state.pass.quest;
 $('questcard').innerHTML=`<h2>${state.phase==='return'?'QUEST DONE — COME HOME':'THE ONE QUEST OF THIS SEED'}</h2>
  <p><b>${q.title}:</b> ${q.thing} (Region 9, east of the bell).</p>
  <p>${state.clueRead?esc(state.pass.clue.text):'A true clue waits on the cairn in Region 2 (?). It never lies.'}</p>
  <div class="hpbar"><i style="width:${Math.max(0,p.hp/p.maxhp*100)}%"></i></div>
  <p>HP <b>${p.hp}/${p.maxhp}</b> · Turn ${state.turn} · Stones ${state.stones} · Pitons ${state.pitons} · Rations ${state.rations} (H) · Kills ${state.kills}</p>`;
 const choices=forecastChoices(state);
 $('forecast').innerHTML=threat?`<h2>ORDINARY ENCOUNTER — CHOOSE YOUR PRICE</h2>
  <p>${esc(describeIntent(threat,p).text)}</p>`+
  choices.map(c=>`<div class="choice"><span><b>${c.key}</b> ${esc(c.what)}</span><span class="cost">${esc(c.cost)}</span></div>`).join('')
  :`<h2>NO THREAT IN SIGHT</h2><p>The pass is quiet — for one turn. Gear, not luck, decides the next region.</p>`;
 const owned=[...state.gear].map(id=>`<b>${GEAR[id].icon} ${GEAR[id].name}</b> — ${GEAR[id].verb}`).join('<br>');
 const missing=Object.entries(GEAR).filter(([id])=>!state.gear.has(id)).map(([,g])=>`${g.name} (Region ${g.region+1})`).join(' · ');
 $('gearcard').innerHTML=`<h2>GEAR YOU CARRY — IT GATES THE DANGER</h2><div class="gearlist">${owned||'Only a pack, stones and pitons.'}</div>
  ${missing?`<p style="color:#8fa5bd">Still in the pass: ${missing}</p>`:''}`;
 $('log').innerHTML=state.log.slice(0,5).map(l=>`<div>${esc(l)}</div>`).join('');
 $('controls').innerHTML='<b>Arrows/WASD/hjkl+yubn</b> move &amp; strike · <b>Shift+move</b> shove · <b>.</b> brace · <b>T</b> throw stone · <b>P</b> pin with piton · <b>H</b> eat ration · <b>Enter</b> use bell/cairn · click a neighbouring tile · death ends the run';
 const ov=$('overlay');
 if(state.over){ov.hidden=false;
  ov.innerHTML=`<div class="sheet"><h2>${state.over.title}</h2><p>${esc(state.over.text)}</p>
   <div class="stats"><span><b>${state.turn}</b>turns</span><span><b>${state.region+1}/9</b>regions</span><span><b>${state.kills}</b>kills</span><span><b>${state.gear.size}/7</b>gear</span><span><b>${state.seed}</b>seed</span></div>
   <p>Quest: ${q.title} — ${state.objectiveDone?'done, and the pass changed behind you':'unfinished'}.<br>Press <b>N</b> for a new seed; the mountain will call differently.</p></div>`;
 }else ov.hidden=true;
}
