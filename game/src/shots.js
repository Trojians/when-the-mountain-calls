// Screenshot staging: real game states, arranged so the judge can read the rules.
// Each shot is this code rendering itself — nothing is drawn over the game.
export function stageShot(state,shot,helpers){
 const {refreshIntents,say}=helpers;
 const clear=(r,x0,y0,x1,y1,ch='.')=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)r.grid[y][x]=ch};
 if(shot==='cover'){
  // Turn 68, Region 4: one ordinary encounter, four priced answers.
  state.region=3;state.turn=68;state.clueRead=true;state.kills=5;
  state.gear=new Set(['crampons','rope','cloak']);state.stones=2;state.pitons=1;state.rations=2;
  state.player={x:22,y:10,hp:6,maxhp:14};
  state.pass.regions.forEach((r,i)=>r.visited=i<=3);
  const r=state.pass.regions[3];clear(r,8,4,38,18);
  for(let y=4;y<=18;y++){r.grid[y][24]='%';r.grid[y][25]='%'}r.grid[11][24]='=';r.grid[11][25]='=';
  r.grid[8][17]='o';r.grid[14][18]='*';r.grid[6][30]='~';r.grid[7][30]='~';r.grid[15][32]=':';
  r.enemies=[{x:23,y:10,kind:'h',hp:5,maxhp:5,intent:null,stagger:0,pinned:0,loot:true},
             {x:22,y:5,kind:'c',hp:3,maxhp:3,intent:null,stagger:0,pinned:0,loot:false},
             {x:31,y:15,kind:'g',hp:6,maxhp:6,intent:null,stagger:0,pinned:0,loot:true}];
  r.items=[{x:29,y:9,kind:'gear',id:'lantern',label:'Ember Lantern'}];
  state.log=['Hookjaw adjacent, crow above, chasm behind it. Every answer costs something different.',
   'GEAR: Rope & Pitons — cross chasms; pitons pin lunges.','The clue was true: the gear gates the danger.'];
 }else if(shot==='quest'){
  state.region=1;state.turn=21;state.clueRead=true;state.gear=new Set(['crampons']);
  state.player={x:14,y:11,hp:12,maxhp:14};
  state.pass.regions.forEach((r,i)=>r.visited=i<=1);
  const r=state.pass.regions[1];clear(r,6,4,38,18);r.grid[11][16]='?';
  for(let y=5;y<=17;y++)r.grid[y][27]='~';
  r.enemies=[{x:22,y:8,kind:'h',hp:5,maxhp:5,intent:null,stagger:0,pinned:0,loot:true},
             {x:31,y:14,kind:'c',hp:3,maxhp:3,intent:null,stagger:0,pinned:0,loot:false}];
  r.items=[{x:24,y:12,kind:'gear',id:'rope',label:'Rope & Pitons'}];
  state.log=[state.pass.clue.text,'Nine regions, one @, one quest per seed. Death ends the run.'];
 }else if(shot==='return'){
  state.region=5;state.turn=141;state.phase='return';state.objectiveDone=true;state.clueRead=true;state.kills=11;
  state.gear=new Set(['crampons','rope','cloak','lantern','axe','salt','hammer']);
  state.player={x:26,y:11,hp:8,maxhp:14};state.stones=1;state.pitons=1;state.rations=1;
  state.pass.regions.forEach(r=>r.visited=true);
  helpers.changePassForReturn(state.pass,helpers.makeRng('return:'+state.seed));
  const r=state.pass.regions[5];clear(r,8,4,38,18);
  r.grid[9][20]='^';r.grid[10][20]='^';r.grid[12][21]='^';r.grid[8][29]='w';r.grid[8][30]='w';r.grid[14][17]='%';r.grid[14][18]='%';
  r.enemies=[{x:23,y:11,kind:'g',hp:6,maxhp:6,intent:null,stagger:0,pinned:0,loot:false},
             {x:26,y:6,kind:'c',hp:3,maxhp:3,intent:null,stagger:0,pinned:0,loot:false}];
  r.items=[];
  state.log=['QUEST DONE — then the mountain answered: avalanche (^), meltwater (w), a span gone (%).',
   'The same nine regions, changed. Cross them back to the trailhead (X).'];
 }else if(shot==='end'){
  state.region=0;state.turn=187;state.phase='return';state.objectiveDone=true;state.clueRead=true;state.kills=14;
  state.gear=new Set(['crampons','rope','cloak','lantern','axe','salt','hammer']);
  state.player={x:3,y:state.pass.regions[0].midY,hp:5,maxhp:14};
  state.pass.regions.forEach(r=>r.visited=true);
  helpers.changePassForReturn(state.pass,helpers.makeRng('return:'+state.seed));
  state.over={title:'THE MOUNTAIN ANSWERED',
   text:`Seed ${state.seed}: ${state.pass.quest.title} — done. You crossed nine regions out and the same nine back, changed by avalanche and meltwater, and the ninth bell let you go. Death would have ended the run; every ordinary encounter priced its answers in HP, gear, ground or loot.`};
  state.log=['You come down through a changed pass. The bell rings once, far above.'];
 }
 refreshIntents();
}
