// Combat: every ordinary encounter is a priced choice, forecast before you commit.
import {ENEMIES} from './data.js';
export const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
export function nearestThreat(state){
 const r=state.pass.regions[state.region];
 const foes=r.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,state.player)-dist(b,state.player));
 return foes[0]||null;
}
// The four honest answers to a telegraphed intent, each with its price.
export function forecastChoices(state){
 const foe=nearestThreat(state);if(!foe)return[];
 const r=state.pass.regions[state.region],p=state.player,def=ENEMIES[foe.kind];
 const adjacent=dist(foe,p)<=1;
 const beyond={x:foe.x+Math.sign(foe.x-p.x),y:foe.y+Math.sign(foe.y-p.y)};
 const beyondTile=r.grid[beyond.y]?.[beyond.x]||'#';
 const shoveCost=beyondTile==='%'?'it falls — but its loot falls too'
   :beyondTile==='*'?'into the brazier: burns, and lights the room'
   :beyondTile==='~'?'across the ice, out of lunge range'
   :beyondTile==='#'||beyondTile==='o'?'into rock: +1 damage, it stays adjacent'
   :'two tiles back, buying a turn';
 const stepTile=r.grid[p.y-1]?.[p.x]||'#';
 return[
  {key:adjacent?'Move into it':'Close in',what:`STRIKE the ${def.name} (${state.gear.has('axe')?3:2} dmg)`,
   cost:foe.intent?`then take its ${foe.intent.label} (${def.dmg} HP)`:'it answers next turn'},
  {key:'Shift+move',what:`SHOVE it ${beyondTile==='%'?'into the chasm':''}`.trim(),cost:shoveCost},
  {key:'P',what:'PIN it with a piton',cost:state.pitons>0?`spend 1 of ${state.pitons} pitons; intent cancelled`:'no pitons left'},
  {key:'T',what:'THROW a stone',cost:state.stones>0?`spend 1 of ${state.stones} stones; it staggers`:'no stones left'},
  {key:'.',what:'BRACE behind your pack',cost:'take 0, but give it the ground'},
  {key:'Step away',what:stepTile==='~'&&!state.gear.has('crampons')?'STEP north onto glass ice':'STEP out of the line',
   cost:stepTile==='~'&&!state.gear.has('crampons')?'you will slide — maybe into the crow’s line':'a turn, and the pass keeps moving'}];
}
export function describeIntent(foe,player){
 const def=ENEMIES[foe.kind];if(foe.pinned>0)return{label:'pinned',text:`${def.name} is pinned and cannot act.`};
 if(foe.stagger>0)return{label:'staggered',text:`${def.name} is staggered and loses its turn.`};
 const dx=player.x-foe.x,dy=player.y-foe.y;
 if(def.kind==='lunge'&&(dx===0||dy===0)&&Math.max(Math.abs(dx),Math.abs(dy))<=3)
   return{label:'lunge',text:`${def.name} will LUNGE ${dirName(dx,dy)} for ${def.dmg} — move, brace, pin or shove it.`};
 if(def.kind==='shoot'&&(dx===0||dy===0||Math.abs(dx)===Math.abs(dy)))
   return{label:'shot',text:`${def.name} has a clear SHOT (${def.dmg}) — break the line or take cover (o).`};
 if(def.kind==='charge'&&dist(foe,player)<=3)
   return{label:'charge',text:`${def.name} will CHARGE and shove you (${def.dmg}) — mind what is behind you.`};
 if(def.kind==='drain'&&dist(foe,player)<=2)
   return{label:'drain',text:`${def.name} will DRAIN ${def.dmg} HP through the wall.`};
 if(def.kind==='steal')return{label:'steal',text:`${def.name} eyes your pack — it steals, then flees.`};
 return{label:'stalk',text:`${def.name} stalks closer (${def.desc}).`};
}
export function dirName(dx,dy){return dy<0?'north':dy>0?'south':dx<0?'west':'east'}
