// Synthesised WebAudio: wind, steps and one true bell. No audio files.
let ctx=null,muted=false;
export function toggleMute(){muted=!muted;return muted}
export function blip(kind){
 if(muted)return;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
 const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 const notes={step:180,hit:90,pickup:660,bell:392,death:65,win:523,shove:130};
 o.frequency.value=notes[kind]||220;o.type=kind==='bell'?'sine':'triangle';
 g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(kind==='bell'?1.4:.18));
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+(kind==='bell'?1.4:.2));}catch(e){}
}
