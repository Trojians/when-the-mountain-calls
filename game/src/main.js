// Main: one adventurer, keyboard turns, a seeded pass, and a changed way home.
import {W,H,GEAR,ENEMIES} from './data.js';
import {generatePass,changePassForReturn} from './worldgen.js';
import {makeRng} from './rng.js';
import {nearestThreat,describeIntent,dist} from './combat.js';
import {render} from './render.js';
import {blip,toggleMute} from './audio.js';
import {stageShot} from './shots.js';

const params=new URLSearchParams(location.search);
let state;
export function newRun(seed){
 const pass=generatePass(seed);
 state={seed,pass,region:0,phase:'out',objectiveDone:false,clueRead:false,turn:0,kills:0,
  player:{x:2,y:pass.regions[0].midY,hp:14,maxhp:14},gear:new Set(),stones:3,pitons:2,rations:2,
  log:[`Seed ${seed}: ${pass.quest.title}. Nine regions east; the clue cairn waits in Region 2.`],over:null,braced:false};
 pass.regions[0].visited=true;refreshIntents();return state;
}
const region=()=>state.pass.regions[state.region];
const tile=(x,y)=>region().grid[y]?.[x]??'#';
const foeAt=(x,y)=>region().enemies.find(e=>e.hp>0&&e.x===x&&e.y===y);
function say(msg){state.log.unshift(msg);state.log=state.log.slice(0,8)}
function refreshIntents(){for(const e of region().enemies)if(e.hp>0)e.intent=describeIntent(e,state.player)}
function passable(x,y,forFoe=false){
 const t=tile(x,y);
 if(['#','o','&','?','^'].includes(t))return false;
 if(t==='%'&&!state.gear.has('rope'))return false;
 if(t==='w'&&!state.gear.has('rope'))return false;
 if(forFoe&&['%','*'].includes(t))return false;
 return x>0&&y>0&&x<W&&y<H-1;
}
function hurt(n,why){if(state.braced&&n>0){say(`You brace — ${why} breaks on your pack. 0 damage.`);state.braced=false;return}
 state.player.hp-=n;say(`${why} — ${n} damage. HP ${Math.max(0,state.player.hp)}/${state.player.maxhp}.`);blip('hit');
 if(state.player.hp<=0)endRun(false,`Death ends the run in Region ${state.region+1}, ${region().meta.name}. The pass keeps your pack; the quest — ${state.pass.quest.title.toLowerCase()} — goes unfinished.`)}
function endRun(won,text){state.over={title:won?'THE MOUNTAIN ANSWERED':'THE MOUNTAIN KEEPS YOU',text};blip(won?'win':'death')}
function killFoe(foe,how){foe.hp=0;state.kills++;say(`${ENEMIES[foe.kind].name} ${how}.${foe.loot?' It drops a stone and a ration.':''}`);
 if(foe.loot){state.stones++;state.rations++}}
function afterPlayerTurn(){
 if(state.over)return;state.turn++;
 // saddle wind
 if(region().meta.theme==='wind'&&state.turn%4===0&&!state.gear.has('cloak')){
   const nx=state.player.x-1;if(passable(nx,state.player.y)&&!foeAt(nx,state.player.y)){state.player.x=nx;say('Saddle wind shoves you west — a Wool Storm-Cloak would hold you.')} }
 for(const foe of region().enemies){if(foe.hp<=0||state.over)continue;
  if(foe.pinned>0){foe.pinned--;continue} if(foe.stagger>0){foe.stagger--;continue}
  const def=ENEMIES[foe.kind],p=state.player,d=dist(foe,p);
  const aligned=foe.x===p.x||foe.y===p.y||Math.abs(foe.x-p.x)===Math.abs(foe.y-p.y);
  if(def.kind==='shoot'&&aligned&&d<=7&&clearLine(foe,p)){hurt(def.dmg,'A slate crow’s shot finds you');continue}
  if(d<=1){hurt(def.dmg,`${def.name} strikes`);if(def.kind==='steal')steal(foe);continue}
  if(def.kind==='lunge'&&aligned&&d<=3){foe.x+=Math.sign(p.x-foe.x);foe.y+=Math.sign(p.y-foe.y);
    if(dist(foe,p)<=1)hurt(def.dmg,'The hookjaw lunges');continue}
  stepToward(foe,p);
  if(def.kind==='drain'&&dist(foe,p)<=1)hurt(def.dmg,'The cold wisp drains your warmth');
 }
 refreshIntents();render(state);
}
function steal(foe){if(state.stones>0){state.stones--;say('The marmot thief snatches a stone and flees!')}else if(state.rations>0){state.rations--;say('The marmot thief snatches a ration and flees!')}
 foe.x=Math.max(2,foe.x-3)}
function clearLine(a,b){const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);let x=a.x+dx,y=a.y+dy;
 while(x!==b.x||y!==b.y){if(['#','o','^'].includes(tile(x,y)))return false;x+=dx;y+=dy}return true}
function stepToward(foe,p){const opts=[[Math.sign(p.x-foe.x),0],[0,Math.sign(p.y-foe.y)],[Math.sign(p.x-foe.x),Math.sign(p.y-foe.y)]];
 for(const[dx,dy]of opts){const x=foe.x+dx,y=foe.y+dy;
  if((dx||dy)&&!foeAt(x,y)&&!(x===p.x&&y===p.y)&&(foe.kind==='w'?tile(x,y)!=='&':passable(x,y,true))){foe.x=x;foe.y=y;return}}}
function enterTile(x,y){
 const t=tile(x,y);
 if(t==='~'&&!state.gear.has('crampons')){say('Glass ice! Without crampons you slide.');const sx=x+Math.sign(x-state.player.x);
   if(passable(sx,y)&&!foeAt(sx,y))x=sx;}
 if(t===':'){say('Loose scree shifts underfoot — the whole region hears you.')}
 if(t==='*' ){hurt(2,'Brazier coals');}
 if(t==='w'){say('Meltwater to the knees — rope and pitons make it a crossing, not a wound.')}
 const r=region(),idx=r.items.findIndex(i=>i.x===x&&i.y===y);
 if(idx>=0){const item=r.items.splice(idx,1)[0];
  if(item.kind==='gear'){state.gear.add(item.id);say(`GEAR: ${GEAR[item.id].name} — ${GEAR[item.id].verb}. The danger it gates is now a choice.`);blip('pickup')}
  else{state.rations+=2;state.stones+=2;state.pitons++;say('Supply cache: +2 rations, +2 stones, +1 piton.');blip('pickup')}}
 state.player.x=x;state.player.y=y;blip('step');
 if(t==='>'&&state.region<8){state.region++;region().visited=true;state.player.x=2;state.player.y=region().midY;
   say(`Region ${state.region+1}/9: ${region().meta.name} — ${region().meta.note}.`)}
 else if(t==='<'&&state.region>0){state.region--;state.player.x=W-3;state.player.y=region().midY;
   say(`Back into Region ${state.region+1}/9: ${region().meta.name}${state.phase==='return'?' — changed since you crossed it':''}.`)}
 else if(t==='X'){if(state.phase==='return'&&state.objectiveDone)
   endRun(true,`You come down through a changed pass — avalanche, meltwater and fallen spans behind you — with ${state.pass.quest.thing} settled. The ninth bell rings once, far above, and lets you go.`);
  else say('The trailhead. The mountain has not called you home yet — the quest is east.')}
}
export function move(dx,dy,shove=false){
 if(state.over)return;const p=state.player,x=p.x+dx,y=p.y+dy,foe=foeAt(x,y);
 if(foe){if(shove)doShove(foe,dx,dy);
  else{const dmg=state.gear.has('axe')?3:2;foe.hp-=dmg;say(`You strike the ${ENEMIES[foe.kind].name} for ${dmg} (HP ${Math.max(0,foe.hp)}/${foe.maxhp}).`);
   if(foe.hp<=0)killFoe(foe,'falls');else if(foe.kind==='w'&&state.gear.has('lantern')){foe.hp-=2;say('Lantern-light burns the wisp for 2 more.');if(foe.hp<=0)killFoe(foe,'dissolves')}}
  afterPlayerTurn();return}
 if(tile(x,y)==='&'||tile(x,y)==='?'){useFeature(tile(x,y));afterPlayerTurn();return}
 if(!passable(x,y)){say(tile(x,y)==='%'?'A chasm. Rope & Pitons (Region 3) would make this a crossing.':tile(x,y)==='w'?'Meltwater, fast and black. Rope would hold you.':'Rock. The map is honest: that way is shut.');render(state);return}
 enterTile(x,y);afterPlayerTurn();
}
function doShove(foe,dx,dy){blip('shove');let x=foe.x,y=foe.y;
 for(let i=0;i<2;i++){const nx=x+dx,ny=y+dy,t=tile(nx,ny);
  if(t==='%'){foe.x=nx;foe.y=ny;foe.loot=false;killFoe(foe,'falls into the chasm — and its loot with it');return}
  if(t==='*' ){foe.x=nx;foe.y=ny;foe.hp-=3;say('You shove it into the brazier: 3 fire damage, and the room lights up.');if(foe.hp<=0)killFoe(foe,'burns');return}
  if(!passable(nx,ny,true)||foeAt(nx,ny)){foe.hp-=1;say(`Shoved into rock: +1 damage, but it stays beside you (HP ${Math.max(0,foe.hp)}).`);if(foe.hp<=0)killFoe(foe,'crumples');return}
  x=nx;y=ny;if(tile(x,y)==='~'){say('It skids across the ice, out of lunge range.');break}}
 foe.x=x;foe.y=y;say(`You shove the ${ENEMIES[foe.kind].name} back — ground bought, a turn spent.`)}
function useFeature(t){
 if(t==='?'){state.clueRead=true;say(state.pass.clue.text);blip('pickup');return}
 const q=state.pass.quest;
 if(state.objectiveDone){say('The ninth bell is silent now. The way home has changed — go west.');return}
 if(!state.gear.has(q.need)){say(`The bell will not answer empty hands. ${q.verb} — the clue said so, and the clue is true.`);return}
 state.objectiveDone=true;state.phase='return';blip('bell');
 changePassForReturn(state.pass,makeRng('return:'+state.seed));
 say(`QUEST DONE: ${q.title} — ${q.thing} is settled. Then the mountain answers: avalanche, meltwater, fallen spans. Cross all nine regions back to the trailhead (X).`);
}
export function act(kind){
 if(state.over)return;const foe=nearestThreat(state);
 if(kind==='brace'){state.braced=true;say('You brace behind your pack. The next blow lands for 0 — but you give the ground.');afterPlayerTurn()}
 else if(kind==='throw'){if(!foe||dist(foe,state.player)>6){say('No target in stone range.');render(state);return}
  if(state.stones<=0){say('No stones left. The price was the point.');render(state);return}
  state.stones--;foe.stagger=1;foe.hp-=1;say(`Stone thrown: ${ENEMIES[foe.kind].name} staggers and loses its turn.`);if(foe.hp<=0)killFoe(foe,'drops');afterPlayerTurn()}
 else if(kind==='pin'){if(!foe||dist(foe,state.player)>1){say('Pinning needs an adjacent foe.');render(state);return}
  if(state.pitons<=0){say('No pitons left.');render(state);return}
  state.pitons--;foe.pinned=2;say(`Piton driven through its shadow: ${ENEMIES[foe.kind].name} is pinned for 2 turns. Intent cancelled.`);afterPlayerTurn()}
 else if(kind==='eat'){if(state.rations<=0){say('No rations.');render(state);return}
  state.rations--;state.player.hp=Math.min(state.player.maxhp,state.player.hp+5);say(`You eat. HP ${state.player.hp}/${state.player.maxhp}.`);afterPlayerTurn()}
 else if(kind==='use'){const p=state.player;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=tile(p.x+dx,p.y+dy);
   if(t==='&'||t==='?'){useFeature(t);afterPlayerTurn();return}}
  say('Nothing to use here. The bell and the cairn answer to Enter.');render(state)}
}
const DIRS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
 w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],k:[0,-1],j:[0,1],h:[-1,0],l:[1,0],y:[-1,-1],u:[1,-1],b:[-1,1],n:[1,1]};
addEventListener('keydown',e=>{
 if(e.key==='N'||(e.key==='n'&&state.over)){newRun(String(Math.floor(Math.random()*90000)+1000));render(state);return}
 if(e.key==='m'||e.key==='M'){document.getElementById('mute').textContent='Sound: '+(toggleMute()?'off':'on')+' (M)';return}
 const d=DIRS[e.key]||DIRS[e.key.toLowerCase()];
 if(d){e.preventDefault();move(d[0],d[1],e.shiftKey);return}
 if(e.key==='.')act('brace');else if(e.key==='t'||e.key==='T')act('throw');
 else if(e.key==='p'||e.key==='P')act('pin');else if(e.key==='H')act('eat');
 else if(e.key==='Enter')act('use');
});
document.getElementById('newrun').onclick=()=>{newRun(String(Math.floor(Math.random()*90000)+1000));render(state)};
document.getElementById('mute').onclick=()=>{document.getElementById('mute').textContent='Sound: '+(toggleMute()?'off':'on')+' (M)'};
document.getElementById('map').addEventListener('click',e=>{
 const rect=e.currentTarget.getBoundingClientRect();
 const x=Math.floor((e.clientX-rect.left-14)/17.2),y=Math.floor((e.clientY-rect.top-12)/22);
 const dx=Math.sign(x-state.player.x),dy=Math.sign(y-state.player.y);
 if(dx||dy)move(dx,dy,e.shiftKey);
});
newRun(params.get('seed')||'732');
if(params.get('shot'))stageShot(state,params.get('shot'),{refreshIntents,say,changePassForReturn,makeRng});
render(state);
window.__mountain={get state(){return state},move,act,newRun};
