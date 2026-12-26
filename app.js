const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], icon=n=>'<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const games=[
{id:'color-speed',name:'Colour Number Match',category:'Puzzle',desc:'Match the target colour and digit in five rounds.',colors:['#e87887','#a92a46'],tag:'SKILL',duration:'5 rounds'},
{id:'dice-target',name:'Dice Target',category:'Number',desc:'Add two dice to reach the target total.',colors:['#d98441','#b6464c'],tag:'SKILL',duration:'5 puzzles'},
{id:'digit-memory',name:'Digit Memory',category:'Number',desc:'Remember and enter increasingly longer sequences.',colors:['#7f7cd4','#513887'],tag:'BRAIN GAME',duration:'5 levels'},
{id:'peg-path',name:'Pegboard Path',category:'Action',desc:'Guide the ball through six rows to reach the star.',colors:['#4e9ec4','#325b8f'],tag:'SKILL',duration:'5 routes'},
{id:'flight-dash',name:'Flight Dash',category:'Action',desc:'Fly through safe lanes and avoid moving obstacles.',colors:['#ef815a','#b64769'],tag:'ACTION',duration:'12 gates'},
{id:'symbol-pairs',name:'Symbol Pairs',category:'Puzzle',desc:'Spot two identical symbols among six tiles.',colors:['#dca450','#be607e'],tag:'SKILL',duration:'5 rounds'},
{id:'color-number',name:'Color & Number',category:'Number',desc:'Choose a color or number, reveal a free random result.',colors:['#e9a6aa','#c75669'],tag:'FREE ROUND',duration:'5 rounds'},
{id:'color',name:'Color Match',category:'Puzzle',desc:'Choose the color named on screen.',colors:['#f25862','#a40041'],tag:'QUICK PLAY',duration:'20 sec'},
{id:'number',name:'Number Sprint',category:'Number',desc:'Solve quick addition challenges.',colors:['#ef8c41','#d03c24'],tag:'BRAIN GAME',duration:'5 questions'},
{id:'memory',name:'Memory Flip',category:'Puzzle',desc:'Find all matching pairs.',colors:['#ae66d9','#5b2ba6'],tag:'SKILL',duration:'8 cards'},
{id:'target',name:'Target Rush',category:'Action',desc:'Tap the moving target before time runs out.',colors:['#177fbd','#253778'],tag:'QUICK PLAY',duration:'15 sec'},
{id:'sequence',name:'Sequence Master',category:'Number',desc:'Find the next number in the pattern.',colors:['#168e80','#075b60'],tag:'BRAIN GAME',duration:'5 rounds'},
{id:'xo',name:'Tic Tac Toe',category:'Classic',desc:'Play a quick board game vs computer.',colors:['#f78552','#ba1636'],tag:'CLASSIC',duration:'1 match'}
];
const categories=[['All','controller','#ffe9ee'],['Puzzle','puzzle','#f1e8ff'],['Number','number','#fff0dd'],['Action','bolt','#e2f3ff'],['Classic','chess','#e6f7ef']];
const gameIcon=(name,alt='')=>'<img class="game-icon" src="art/icons/'+name+'.svg" alt="'+alt+'" draggable="false">';
let state={name:'Guest',favorites:[],history:[],best:{},points:0};
try{const saved=JSON.parse(localStorage.getItem('gk007-state-v1'));if(saved&&Array.isArray(saved.history)&&Array.isArray(saved.favorites)&&saved.best)state={...state,...saved}}catch{}
const persist=()=>{try{localStorage.setItem('gk007-state-v1',JSON.stringify(state))}catch{}};
let currentPage='home',filter='All',search='',activeGame=null,cleanups=[],finished=false;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),2100)}
function safe(v){return String(v).replace(/[&<>"']/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]))}
function card(g){return '<article class="card"><div class="art" style="--a:'+g.colors[0]+';--b:'+g.colors[1]+'"><img src="art/'+g.id+'.svg" alt="" loading="lazy"><span class="badge">'+g.tag+'</span><button class="heart '+(state.favorites.includes(g.id)?'saved':'')+'" data-favorite="'+g.id+'" aria-label="'+(state.favorites.includes(g.id)?'Remove':'Save')+' '+g.name+'">'+icon('heart')+'</button></div><div class="card-content"><h3>'+g.name+'</h3><p>'+g.desc+'</p><div class="card-bottom"><span class="pill">'+g.duration+'</span><button class="play" data-play="'+g.id+'">Play now '+icon('arrow')+'</button></div></div></article>'}
function render(){ $('#totalScore').textContent=state.points;$('#gamesPlayed').textContent=state.history.length;$('#bestScore').textContent=Math.max(0,...Object.values(state.best));$('#profileBtn span').textContent=state.name;
$('#categories').innerHTML=categories.map(([name,art,tint])=>'<button class="category" data-category="'+name+'"><span class="category-icon" style="--tint:'+tint+'">'+gameIcon(art)+'</span>'+name+'<small>'+(name==='All'?games.length:games.filter(g=>g.category===name).length)+' games</small></button>').join('');
let top=['color-speed','flight-dash','dice-target','peg-path','memory','target'].map(id=>games.find(g=>g.id===id));$('#popular').innerHTML=top.map(card).join('');
$('#featured').innerHTML=games.map(g=>'<button class="featured-tile" data-play="'+g.id+'"><img src="art/'+g.id+'.svg" alt="" loading="lazy"><span>'+g.name+'</span><small>'+g.duration+'</small></button>').join('');
let day=new Date().getDate();$('#challengeDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});$('#challengeGames').innerHTML=[games[day%13],games[(day+4)%13],games[(day+8)%13]].map(card).join('');
$('#filters').innerHTML=categories.map(([n])=>'<button class="filter '+(filter===n?'selected':'')+'" data-filter="'+n+'">'+n+'</button>').join('');
let match=games.filter(g=>(filter==='All'||g.category===filter)&&(!search||[g.name,g.desc,g.category].join(' ').toLowerCase().includes(search.toLowerCase())));
$('#allGames').innerHTML=match.map(card).join('')||'<div class="empty">No games match your search.</div>';
$('#favoriteGames').innerHTML=games.filter(g=>state.favorites.includes(g.id)).map(card).join('')||'<div class="empty">No favorites yet. Tap a heart on any game.</div>';
$('#scoreRows').innerHTML=games.map(g=>'<div class="score-row"><span class="mini"><img class="score-art" src="art/'+g.id+'.svg" alt=""></span><div style="flex:1"><b>'+g.name+'</b><small>'+state.history.filter(x=>x.id===g.id).length+' rounds played</small></div><div><small>Best score</small><strong>'+(state.best[g.id]||0)+'</strong></div></div>').join('');
$('#nickname').value=state.name==='Guest'?'':state.name;
}
function show(page,opts={}){if(!$('#'+page)?.classList.contains('page'))page='home';currentPage=page;$$('.page').forEach(p=>p.classList.toggle('active',p.id===page));$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(!opts.silent)location.hash=page;window.scrollTo({top:0,behavior:'instant'});render()}
window.addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(p!==currentPage)show(p,{silent:true})});
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.banner!==undefined){const cards=[['PLAY.<br><span>LEVEL UP.</span>','13 original arcade games. Challenge your best score.','Explore games','games'],['THINK.<br><span>PLAY FAST.</span>','Try a daily skill challenge and improve at your pace.','Try challenges','challenges'],['MAKE.<br><span>PROGRESS.</span>','See your local best score and play history.','My scores','scores']];const v=cards[Number(b.dataset.banner)];if(v){$('#hero .hero-copy h2').innerHTML=v[0];$('#hero .hero-copy p').textContent=v[1];const a=$('#hero .hero-copy .btn');a.innerHTML=v[2]+' '+icon('arrow');a.dataset.go=v[3];$$('[data-banner]').forEach(x=>x.classList.toggle('selected',x===b))}return}if(b.dataset.page||b.dataset.go){search='';$('#search').value='';filter='All';show(b.dataset.page||b.dataset.go)}else if(b.dataset.category){filter=b.dataset.category;search='';$('#search').value='';show('games')}else if(b.dataset.filter){filter=b.dataset.filter;render()}else if(b.dataset.favorite){const id=b.dataset.favorite;const i=state.favorites.indexOf(id);i>=0?state.favorites.splice(i,1):state.favorites.push(id);persist();render();toast(i>=0?'Removed from favorites':'Saved to favorites')}else if(b.dataset.play){start(games.find(g=>g.id===b.dataset.play))}});
$('#search').addEventListener('input',e=>{search=e.target.value;filter='All';if(currentPage!=='games')show('games');else render()});
$('#profileBtn').onclick=()=>show('profile');$('#saveName').onclick=()=>{state.name=$('#nickname').value.trim().slice(0,20)||'Guest';persist();render();toast('Profile saved on this device')};
$('#reset').onclick=()=>{if(confirm('Reset all local game scores?')){state.points=0;state.history=[];state.best={};persist();render();toast('Scores reset')}};
const rnd=n=>Math.floor(Math.random()*n), shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clear=()=>{cleanups.forEach(f=>f());cleanups=[]};const timeout=(f,ms)=>{let id=setTimeout(f,ms);cleanups.push(()=>clearTimeout(id))};const interval=(f,ms)=>{let id=setInterval(f,ms);cleanups.push(()=>clearInterval(id))};
function finish(score,msg){if(finished)return;finished=true;clear();score=Math.max(0,Math.round(score));state.points+=score;state.history.push({id:activeGame.id,score,date:new Date().toISOString()});state.best[activeGame.id]=Math.max(state.best[activeGame.id]||0,score);persist();render();$('#gameArea').querySelectorAll('button').forEach(b=>b.disabled=true);$('#gameResult').innerHTML='<div class="result">'+safe(msg)+' · Score: '+score+' points</div>';$('#restart').hidden=false}
function start(g){clear();activeGame=g;finished=false;$('#gameTitle').textContent=g.name;$('#gameInstructions').textContent=g.desc+' No money is involved.';$('#gameResult').textContent='';$('#restart').hidden=true;$('#gameArea').innerHTML='';if(!$('#gameDialog').open)$('#gameDialog').showModal();play[g.id]()}
$('#closeGame').onclick=()=>$('#gameDialog').close();$('#gameDialog').addEventListener('close',()=>{clear();activeGame=null;finished=true});$('#restart').onclick=()=>activeGame&&start(activeGame);
const area=()=>$('#gameArea');const bind=(fn)=>area().querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>fn(b.dataset.choice,b));const meta=(a,b)=>'<div class="game-meta"><span>'+a+'</span><span>'+b+'</span></div>';
const play={
'color-number'(){let round=0,score=0,log=[];const colors=['Red','Green','Violet'];const colorFor=n=>n===0||n===5?'Violet':n%2===0?'Red':'Green';const paint={Red:'#e16979',Green:'#42aa83',Violet:'#a675c8'};function draw(){if(round===5){finish(score,'All free rounds completed!');return}area().innerHTML=meta('Round '+(round+1)+' / 5','Score: '+score)+'<div class="question"><span>Pick one</span></div><p class="muted">Random outcomes are independent. No stake, money, or prizes.</p><div class="board grid3">'+colors.map(c=>'<button data-choice="c:'+c+'" style="color:#fff;background:'+paint[c]+';font-size:14px">'+c+'</button>').join('')+'</div><div class="board color-board">'+Array.from({length:10},(_,n)=>'<button data-choice="n:'+n+'" style="color:#fff;background:'+paint[colorFor(n)]+'">'+n+'</button>').join('')+'</div>'+(log.length?'<div class="game-meta">Recent results (newest first)</div><div class="board" style="grid-template-columns:repeat(5,1fr)">'+log.map(n=>'<span class="ball" style="background:'+paint[colorFor(n)]+'">'+n+'</span>').join('')+'</div>':'');bind((c)=>{let n=rnd(10);log.unshift(n);let correct=c.startsWith('c:')?c.slice(2)===colorFor(n):Number(c.slice(2))===n;if(correct)score+=20;round++;$('#gameResult').innerHTML='<div class="result">Result: '+n+' · '+colorFor(n)+' · '+(correct?'Matched!':'Try the next round')+'</div>';draw()})}draw()},

color(){let seconds=20,score=0;const colors=[['Red','#da2446'],['Blue','#3674d5'],['Green','#179465'],['Yellow','#d9990d']];function draw(){let target=colors[rnd(colors.length)];area().innerHTML=meta('Time: <b id="clock">'+seconds+'</b>s','Score: '+score)+'<div class="question" style="color:'+colors[rnd(colors.length)][1]+'">'+target[0]+'</div><div class="board grid4">'+shuffle(colors).map(c=>'<button data-choice="'+c[0]+'" aria-label="'+c[0]+'" style="background:'+c[1]+';color:#fff;font-size:16px">'+c[0]+'</button>').join('')+'</div>';bind(choice=>{if(finished)return;if(choice===target[0])score+=10;draw()})}draw();interval(()=>{seconds--;if(seconds<=0)finish(score,'Time up!');else if($('#clock'))$('#clock').textContent=seconds},1000)},
number(){let round=0,score=0;function draw(){if(round===5)return finish(score,'Challenge completed!');let a=2+rnd(19),b=2+rnd(19),answer=a+b;let opts=new Set([answer]);while(opts.size<4)opts.add(Math.max(0,answer+rnd(13)-6));area().innerHTML=meta('Question '+(round+1)+' / 5','Score: '+score)+'<div class="question">'+a+' + '+b+' = ?</div><div class="board grid4">'+shuffle([...opts]).map(n=>'<button data-choice="'+n+'">'+n+'</button>').join('')+'</div>';bind(c=>{if(+c===answer)score+=20;round++;draw()})}draw()},
memory(){const deck=shuffle(['apple','apple','star','star','rocket','rocket','balloon','balloon']);let opened=[],matched=new Set(),moves=0,lock=false;function draw(){area().innerHTML=meta('Matched '+matched.size/2+' / 4','Moves: '+moves)+'<div class="board grid4">'+deck.map((v,i)=>'<button data-choice="'+i+'" class="'+(matched.has(i)?'matched':'')+'" '+(matched.has(i)?'disabled':'')+' aria-label="Card '+(i+1)+'">'+(matched.has(i)||opened.includes(i)?gameIcon(v,v):'?')+'</button>').join('')+'</div>';bind(c=>{const i=+c;if(lock||matched.has(i)||opened.includes(i)||finished)return;opened.push(i);if(opened.length===1)draw();else{moves++;lock=true;draw();timeout(()=>{if(deck[opened[0]]===deck[opened[1]])opened.forEach(v=>matched.add(v));opened=[];lock=false;if(matched.size===8){draw();finish(Math.max(20,120-moves*5),'All pairs matched!')}else draw()},550)}})}draw()},
target(){let seconds=15,score=0,target=rnd(9);function draw(){area().innerHTML=meta('Time: <b id="clock">'+seconds+'</b>s','Score: '+score)+'<div class="board grid3">'+Array.from({length:9},(_,i)=>'<button data-choice="'+i+'" aria-label="Target spot '+(i+1)+'" style="min-height:72px">'+(i===target?gameIcon('target','Target'):'·')+'</button>').join('')+'</div>';bind(c=>{if(+c===target){score+=10;let n;do{n=rnd(9)}while(n===target);target=n;draw()}})}draw();interval(()=>{seconds--;if(seconds<=0)finish(score,'Time up!');else if($('#clock'))$('#clock').textContent=seconds},1000);interval(()=>{target=rnd(9);draw()},1300)},
sequence(){let round=0,score=0;function draw(){if(round===5)return finish(score,'Challenge completed!');let start=1+rnd(15),step=2+rnd(7),answer=start+step*3,opts=new Set([answer]);while(opts.size<4)opts.add(Math.max(1,answer+rnd(15)-7));area().innerHTML=meta('Round '+(round+1)+' / 5','Score: '+score)+'<div class="question">'+start+', '+(start+step)+', '+(start+step*2)+', ?</div><div class="board grid4">'+shuffle([...opts]).map(n=>'<button data-choice="'+n+'">'+n+'</button>').join('')+'</div>';bind(c=>{if(+c===answer)score+=20;round++;draw()})}draw()},
xo(){let cells=Array(9).fill(''),busy=false;const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];const win=s=>wins.some(w=>w.every(i=>cells[i]===s));function check(){if(win('X')){finish(100,'You won!');return true}if(win('O')){finish(20,'Computer won. Try again!');return true}if(cells.every(Boolean)){finish(50,'Draw!');return true}return false}function draw(){area().innerHTML=meta(busy?'Computer turn':'Your turn: X','Computer: O')+'<div class="board grid3">'+cells.map((s,i)=>'<button data-choice="'+i+'" '+(s?'disabled':'')+' aria-label="Cell '+(i+1)+'">'+(s||'·')+'</button>').join('')+'</div>';bind(c=>{let i=+c;if(busy||cells[i]||finished)return;cells[i]='X';busy=true;draw();if(check())return;timeout(()=>{let free=cells.map((s,i)=>s?null:i).filter(i=>i!==null);let pick=free.find(i=>{cells[i]='O';let v=win('O');cells[i]='';return v});if(pick===undefined)pick=free.find(i=>{cells[i]='X';let v=win('X');cells[i]='';return v});if(pick===undefined)pick=free[rnd(free.length)];cells[pick]='O';busy=false;draw();check()},350)})}draw()}
};
// Original arcade skill games. Score only; no stake or cash value.
Object.assign(play,{
'dice-target'(){
  let round=0,score=0,selection=[];
  const dice=['⚀','⚁','⚂','⚃','⚄','⚅'];
  function next(){
    if(round===5)return finish(score,'All dice puzzles complete!');
    selection=[];
    const values=Array.from({length:5},()=>1+rnd(6));
    const a=rnd(5);let b=rnd(4);if(b>=a)b++;
    const goal=values[a]+values[b];
    function draw(){
      area().innerHTML=meta('Puzzle '+(round+1)+' / 5','Score: '+score)+'<div class="question">Target: '+goal+'</div><p class="muted">Select exactly 2 dice that add up to the target.</p><div class="arcade-dice">'+values.map((v,i)=>'<button data-choice="'+i+'" aria-pressed="'+selection.includes(i)+'" aria-label="Die '+(i+1)+': '+v+'" class="'+(selection.includes(i)?'selected':'')+'"><span aria-hidden="true">'+dice[v-1]+'</span><small>'+v+'</small></button>').join('')+'</div><button data-choice="check" class="btn red full" '+(selection.length!==2?'disabled':'')+'>Check sum</button>';
      bind(c=>{if(c==='check'){const total=selection.reduce((s,i)=>s+values[i],0);if(total===goal)score+=20;$('#gameResult').textContent=total===goal?'Correct!':'Your sum was '+total+'; target was '+goal+'.';round++;next();return}const i=+c;if(selection.includes(i))selection=selection.filter(x=>x!==i);else if(selection.length<2)selection.push(i);draw()});
    }draw();
  }next();
},
'digit-memory'(){
  let round=0,score=0,entered=[],answer=[];
  function next(){
    if(round===5)return finish(score,'Memory challenge complete!');
    answer=Array.from({length:3+Math.floor(round/2)},()=>rnd(10));
    entered=[];
    area().innerHTML=meta('Round '+(round+1)+' / 5','Score: '+score)+'<div class="arcade-digits">'+answer.map(n=>'<span>'+n+'</span>').join('')+'</div><button class="btn red full" data-choice="hide">Ready — hide digits</button>';
    bind(()=>recall());
  }
  function recall(){
    area().innerHTML=meta('Remember the sequence','Score: '+score)+'<div class="arcade-digits">'+answer.map((_,i)=>'<span>'+(entered[i]??'–')+'</span>').join('')+'</div><div class="board color-board">'+Array.from({length:10},(_,n)=>'<button data-choice="'+n+'">'+n+'</button>').join('')+'</div><button class="btn outline full" data-choice="undo">Remove last digit</button>';
    bind(c=>{if(c==='undo'){entered.pop();recall();return}entered.push(+c);if(entered.length===answer.length){const good=entered.every((n,i)=>n===answer[i]);if(good)score+=20;$('#gameResult').textContent=good?'Exactly right!':'Correct sequence: '+answer.join(' ');round++;next();}else recall()});
  }next();
},
'peg-path'(){
  let round=0,score=0,row=0,col=3,target=0,trail=[],lock=false;
  function next(){
    if(round===5)return finish(score,'Five pegboard routes complete!');
    row=0;col=3;target=rnd(7);trail=[[0,3]];lock=false;draw();
  }
  function draw(){
    area().innerHTML=meta('Route '+(round+1)+' / 5','Score: '+score)+'<div class="arcade-peg" aria-label="Pegboard with 6 rows">'+Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>'<span class="'+(r===row&&c===col?'peg-ball':trail.some(([rr,cc])=>rr===r&&cc===c)?'peg-trail':r===6&&c===target?'peg-goal':'')+'">'+(r===row&&c===col?gameIcon('ball','Ball'):r===6&&c===target?gameIcon('star','Goal'):'·')+'</span>').join('')).join('')+'</div><p class="muted">Guide your ball to the star in six moves. Choose a direction each row.</p><div class="board grid3"><button data-choice="-1" '+(col===0||lock?'disabled':'')+'>Left</button><button data-choice="0" '+(lock?'disabled':'')+'>Down</button><button data-choice="1" '+(col===6||lock?'disabled':'')+'>Right</button></div>';
    bind(c=>{if(lock||row>=6)return;col+=+c;row++;trail.push([row,col]);if(row===6){lock=true;const good=col===target;score+=good?20:0;$('#gameResult').textContent=good?'Star reached!':'Missed the star. Try another route.';draw();timeout(()=>{round++;next()},750)}else draw()});
  }next();
},
'flight-dash'(){
  let lane=1,level=0,score=0,beat=0,running=false;const total=12;
  let danger=Array.from({length:total},()=>rnd(3));
  function draw(){
    area().innerHTML=meta('Gate '+Math.min(level+1,total)+' / '+total,'Score: '+score)+'<div class="arcade-flight" aria-label="Three flight lanes">'+[0,1,2].map(i=>'<div class="flight-lane '+(danger[level]===i?'danger':'')+'"><span class="gate '+(danger[level]===i?'blocked':'')+'">'+(danger[level]===i?'✕':'○')+'</span><span class="flight-icon">'+(lane===i?gameIcon('plane','Plane'):'')+'</span></div>').join('')+'</div><div class="arcade-meter"><i style="width:'+Math.min(100,beat*100/12)+'%"></i></div><p class="muted">'+(running?'Move the plane away from the red gate before it reaches you.':'Tap Start, then choose the safe lanes.')+'</p><div class="board grid3">'+[0,1,2].map(i=>'<button data-choice="'+i+'" aria-pressed="'+(lane===i)+'" '+(!running?'disabled':'')+'>'+['Left','Middle','Right'][i]+'</button>').join('')+'</div>'+(!running?'<button class="btn red full" data-choice="start">Start flight</button>':'');
    bind(c=>{if(c==='start'){running=true;draw();interval(tick,120);return}if(running){lane=+c;draw()}});
  }
  function tick(){if(!running||finished)return;beat++;if(beat===12){beat=0;if(lane!==danger[level])score+=10;level++;if(level===total){running=false;finish(score,'Flight complete!');return}draw();return}const bar=area().querySelector('.arcade-meter i');if(bar)bar.style.width=(beat*100/12)+'%'}
  draw();
},
'symbol-pairs'(){
  let round=0,score=0;
  const symbols=['star','moon','rainbow','clover','diamond','cherries'];
  function next(){
    if(round===5)return finish(score,'Symbol challenge complete!');
    const types=shuffle(symbols).slice(0,5),duplicate=types[rnd(5)],deck=shuffle([...types,duplicate]);let opened=[];
    function draw(){
      area().innerHTML=meta('Round '+(round+1)+' / 5','Score: '+score)+'<p class="muted">Tap the two identical symbols, then check your match.</p><div class="board grid3 arcade-symbols">'+deck.map((v,i)=>'<button data-choice="'+i+'" aria-pressed="'+opened.includes(i)+'" class="'+(opened.includes(i)?'selected':'')+'" data-symbol="'+v+'" aria-label="'+v+'">'+gameIcon(v)+'</button>').join('')+'</div><button class="btn red full" data-choice="check" '+(opened.length!==2?'disabled':'')+'>Check match</button>';bind(c=>{if(c==='check'){const good=deck[opened[0]]===deck[opened[1]];if(good)score+=20;$('#gameResult').textContent=good?'Perfect match!':'Not a matching pair.';round++;next();return}const i=+c;if(opened.includes(i))opened=opened.filter(x=>x!==i);else if(opened.length<2)opened.push(i);draw()});
    }draw();
  }next();
},
'color-speed'(){
  let round=0,score=0;
  const colors=[['Red','#ce3654'],['Green','#19865f'],['Violet','#8555b1']];
  function next(){
    if(round===5)return finish(score,'All five color tasks complete!');
    const c=colors[rnd(3)],num=rnd(10);
    const matching={n:num,c:c[0]},decoy=colors.filter(x=>x[0]!==c[0]);
    let choices=shuffle([matching,{n:(num+1)%10,c:c[0]},{n:num,c:decoy[0][0]},{n:(num+3)%10,c:decoy[1][0]}]);
    area().innerHTML=meta('Round '+(round+1)+' / 5','Score: '+score)+'<div class="question">Find <span style="color:'+c[1]+'">'+c[0]+' '+num+'</span></div><p class="muted">Match the displayed color and number; no random result prediction.</p><div class="board grid4">'+choices.map((o,i)=>'<button data-choice="'+i+'" style="background:'+colors.find(x=>x[0]===o.c)[1]+';color:white" aria-label="'+o.c+' '+o.n+'">'+o.n+'<small style="display:block;font-size:10px">'+o.c+'</small></button>').join('')+'</div>';
    bind(i=>{let o=choices[+i];let good=o.n===num&&o.c===c[0];if(good)score+=20;$('#gameResult').textContent=good?'Correct!':'That was not the target.';round++;next()});
  }next();
}
});

show(location.hash.slice(1)||'home',{silent:true});
