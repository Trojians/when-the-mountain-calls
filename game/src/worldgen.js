// World generation: nine connected regions from one seed, plus the changed pass home.
import {W,H,REGIONS,GEAR,QUESTS,ENEMIES} from './data.js';
import {makeRng} from './rng.js';
export const key=(x,y)=>x+','+y;
export function generatePass(seed){
 const rng=makeRng('kestrel:'+seed);
 const quest=QUESTS[rng.int(0,2)];
 const clueSide=rng.pick(['east','west','north','south']);
 const clue={side:clueSide,text:`TRUE CLUE — “${quest.thing} waits ${clueSide} of the ninth bell, in Region 9. ${quest.verb}. What you carry decides what it costs.”`};
 const regions=REGIONS.map((meta,i)=>generateRegion(rng,meta,i,quest));
 return{seed,quest,clue,regions};
}
function generateRegion(rng,meta,idx,quest){
 const g=Array.from({length:H},()=>Array(W).fill('#'));
 const rooms=[];
 for(let n=0;n<7;n++){const w=rng.int(7,13),h=rng.int(4,7),x=rng.int(2,W-w-3),y=rng.int(2,H-h-3);
  rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)});
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)g[yy][xx]='.';}
 rooms.sort((a,b)=>a.cx-b.cx);
 for(let n=1;n<rooms.length;n++)carve(g,rooms[n-1],rooms[n],rng);
 const midY=rooms[3].cy;
 carve(g,{cx:1,cy:midY},rooms[0],rng);carve(g,rooms[rooms.length-1],{cx:W-2,cy:midY},rng);
 g[midY][1]=idx===0?'X':'<';g[midY][W-2]=idx===8?'#':'>';
 // theme terrain, kept off the exits
 const scatter=(ch,count,only)=>{let placed=0,guard=0;while(placed<count&&guard++<600){const x=rng.int(3,W-4),y=rng.int(2,H-3);
   if(g[y][x]!=='.')continue;if(only&&!only(x,y))continue;g[y][x]=ch;placed++}};
 if(meta.theme==='ice')scatter('~',46);
 if(meta.theme==='chasm'){for(let y=2;y<H-2;y++)if(g[y][23]==='.'||g[y][24]==='.') {g[y][23]='%';g[y][24]='%'} g[midY][23]='=';g[midY][24]='=';scatter('%',10)}
 if(meta.theme==='ember'){scatter('*',7);scatter(':',16)}
 if(meta.theme==='wind')scatter(':',26);
 if(meta.theme==='dark')scatter('o',14);
 if(meta.theme==='salt')scatter('o',10);
 if(meta.theme==='summit'){scatter('~',18);scatter('*',4)}
 scatter('o',6);scatter(':',8);
 // a readable spine: the pass always connects west to east
 for(let x=2;x<W-2;x++)if(['#','o','^'].includes(g[midY][x]))g[midY][x]='.';
 if(meta.theme==='chasm'){g[midY][23]='=';g[midY][24]='='}
 const items=[],enemies=[];
 const free=()=>{for(let t=0;t<500;t++){const x=rng.int(3,W-4),y=rng.int(Math.max(2,midY-3),Math.min(H-3,midY+3));
   if(g[y][x]==='.'&&!items.some(i=>i.x===x&&i.y===y)&&!enemies.some(e=>e.x===x&&e.y===y))return{x,y}}return{x:5,y:5}};
 for(const [id,gear] of Object.entries(GEAR))if(gear.region===idx){const p=free();items.push({x:p.x,y:p.y,kind:'gear',id,label:gear.name})}
 if(idx===1){const p=free();g[p.y][p.x]='?'}
 if(idx===0||idx===4){const p=free();items.push({x:p.x,y:p.y,kind:'cache',label:'supply cache'})}
 if(idx===8){const p={x:W-6,y:midY};for(let yy=p.y-2;yy<=p.y+2;yy++)for(let xx=p.x-2;xx<=p.x+2;xx++)if(g[yy][xx]==='#')g[yy][xx]='.';
   g[p.y][p.x]='&';}
 const kinds=[['m'],['h','c'],['h','c'],['g','h'],['w','c'],['g','c'],['w','h'],['h','g','c'],['g','w']][idx];
 const count=idx===0?1:2+Math.min(2,idx>>2);
 for(let n=0;n<count;n++){const p=free();const kind=rng.pick(kinds);
   enemies.push({x:p.x,y:p.y,kind,hp:ENEMIES[kind].hp,maxhp:ENEMIES[kind].hp,intent:null,stagger:0,pinned:0,loot:rng.chance(.55)})}
 return{meta,idx,grid:g,items,enemies,midY,visited:false,changed:false};
}
function carve(g,a,b,rng){let x=a.cx,y=a.cy;const horizFirst=rng.chance(.5);
 const stepX=()=>{while(x!==b.cx){x+=Math.sign(b.cx-x);if(g[y][x]==='#')g[y][x]='.'}};
 const stepY=()=>{while(y!==b.cy){y+=Math.sign(b.cy-y);if(g[y][x]==='#')g[y][x]='.'}};
 if(horizFirst){stepX();stepY()}else{stepY();stepX()}
 if(g[y][x]==='#')g[y][x]='.'}
// The return journey: the mountain answers. Avalanche, meltwater, new teeth.
export function changePassForReturn(pass,rng){
 for(const r of pass.regions){r.changed=true;let buried=0;
  for(let y=2;y<H-2;y++)for(let x=3;x<W-3;x++){
   if(r.grid[y][x]==='~'&&rng.chance(.65))r.grid[y][x]='w';       // ice melts to meltwater
   else if(r.grid[y][x]==='.'&&y!==r.midY&&rng.chance(.055)&&buried<16){r.grid[y][x]='^';buried++} // avalanche rubble
   else if(r.grid[y][x]==='='&&rng.chance(.5))r.grid[y][x]='%';} // a span gives way
  const kinds=['h','g','c','w'];
  for(let n=0;n<2;n++){for(let t=0;t<300;t++){const x=rng.int(4,W-5),y=rng.int(2,H-3);
    if(r.grid[y][x]==='.'&&!r.enemies.some(e=>e.x===x&&e.y===y)){const kind=rng.pick(kinds);
     r.enemies.push({x,y,kind,hp:ENEMIES[kind].hp,maxhp:ENEMIES[kind].hp,intent:null,stagger:0,pinned:0,loot:false});break}}}}
}
