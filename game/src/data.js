// The pass itself: nine regions, the gear that opens them, who lives there.
export const W=46,H=23;
export const REGIONS=[
 {name:'Trailhead Pines',short:'Pines',theme:'pine',note:'the last warm trees'},
 {name:'The Listening Cairn',short:'Cairn',theme:'cairn',note:'a true clue is cut in stone'},
 {name:'Glasswater Shelf',short:'Glasswater',theme:'ice',note:'ice remembers every step'},
 {name:'The Split Span',short:'Split Span',theme:'chasm',note:'a bridge over a long fall'},
 {name:'Ember Shrine',short:'Ember',theme:'ember',note:'braziers still burn'},
 {name:'Howling Saddle',short:'Saddle',theme:'wind',note:'wind shoves the unwary'},
 {name:'The Drowned Stair',short:'Stair',theme:'dark',note:'dark below the snowline'},
 {name:'Salt Widow Flats',short:'Salt Flats',theme:'salt',note:'white ground, old bones'},
 {name:'Ninth Bell Summit',short:'Summit',theme:'summit',note:'where the mountain calls'}];
export const GEAR={
 crampons:{icon:'c',name:'Crampons',verb:'cross ice without sliding',region:1},
 rope:{icon:'r',name:'Rope & Pitons',verb:'cross chasms; pitons pin lunges',region:2},
 cloak:{icon:'w',name:'Wool Storm-Cloak',verb:'stand against saddle wind',region:3},
 lantern:{icon:'l',name:'Ember Lantern',verb:'see the Drowned Stair; burn wisps',region:4},
 axe:{icon:'a',name:'Iron Ice-Axe',verb:'strike for 3; crack frozen wards',region:5},
 salt:{icon:'s',name:'Widow Salt',verb:'break curses; repel beasts',region:6},
 hammer:{icon:'h',name:'Bell Hammer',verb:'ring the ninth bell true',region:7}};
export const QUESTS=[
 {id:'relic',title:'Recover the relic',thing:'the Sun Relic',need:'hammer',verb:'Ring it free with the Bell Hammer'},
 {id:'curse',title:'Break the curse',thing:'the Curse of the Ninth Bell',need:'salt',verb:'Scatter Widow Salt on the curse-stone'},
 {id:'beast',title:'Drive out the beast',thing:'the Bell-Beast',need:'axe',verb:'Face it with the Iron Ice-Axe'}];
export const ENEMIES={
 h:{name:'Hookjaw',hp:5,dmg:3,kind:'lunge',desc:'telegraphs a lunge along its row'},
 c:{name:'Slate Crow',hp:3,dmg:2,kind:'shoot',desc:'shoots along a clear line; cover blocks it'},
 g:{name:'Crag Goat',hp:6,dmg:2,kind:'charge',desc:'charges and shoves you toward hazards'},
 w:{name:'Cold Wisp',hp:4,dmg:2,kind:'drain',desc:'drifts through walls; lantern-light burns it'},
 m:{name:'Marmot Thief',hp:3,dmg:1,kind:'steal',desc:'steals a stone or ration, then flees'}};
export const TILE_NAMES={'#':'rock wall','.':'packed snow','~':'glass ice','%':'chasm','=':'old bridge',':':'loose scree','*':'brazier','o':'cover stone','+':'warded gate','<':'way back','>':'way onward','&':'the ninth bell','?':'clue cairn','!':'supply cache','X':'trailhead gate'};
