// Seeded randomness: one seed builds the whole pass, quest and clue.
export function hashSeed(text){let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function makeRng(seed){let a=hashSeed(seed);const next=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 return{next,int:(lo,hi)=>lo+Math.floor(next()*(hi-lo+1)),pick:arr=>arr[Math.floor(next()*arr.length)],chance:p=>next()<p,
 shuffle:arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}}
