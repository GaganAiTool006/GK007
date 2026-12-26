const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const data=new Map(),scope=new Map(),timers=new Map();let timer=0;
function el(sel){if(scope.has(sel))return scope.get(sel);const x={innerHTML:'',textContent:'',value:'',open:false,hidden:false,style:{},classList:{contains(){return true},add(){},remove(){},toggle(){}},querySelectorAll(){return[]},querySelector(){return {style:{}}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}};scope.set(sel,x);return x}
const c=vm.createContext({console,document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},scrollTo(){}},location:{hash:''},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},setTimeout:(f)=>{timers.set(++timer,f);return timer},clearTimeout:i=>timers.delete(i),setInterval:f=>{timers.set(++timer,f);return timer},clearInterval:i=>timers.delete(i),confirm:()=>true});
vm.runInContext(fs.readFileSync('app.js','utf8').replace('const bind=(fn)=>','let bind=(fn)=>'),c);
const run=s=>vm.runInContext(s,c);
run("let handler; bind = fn => { handler=fn };");
const html=()=>el('#gameArea').innerHTML;let tests=[];
function start(id){run("start(games.find(g=>g.id==="+JSON.stringify(id)+"))");assert(el('#gameDialog').open);}
function choose(v){run("handler("+JSON.stringify(String(v))+")");}
function check(id,score){let h=JSON.parse(data.get('gk007-state-v1')).history.at(-1);assert.equal(h.id,id);assert.equal(h.score,score);assert(el('#gameResult').innerHTML.includes('Score:'));tests.push(h)}
start('color-speed');
for(let i=0;i<5;i++){let [_,name,n]=html().match(/Find <span[^>]+>(\w+) (\d)<\/span>/);let options=[...html().matchAll(/data-choice="(\d)"[^>]+aria-label="(\w+) (\d)"/g)];choose(options.find(o=>o[2]===name&&o[3]===n)[1]);}
check('color-speed',100);
start('dice-target');
for(let i=0;i<5;i++){let target=+html().match(/Target: (\d+)/)[1];let ds=[...html().matchAll(/data-choice="(\d)"[^>]+aria-label="Die \d+: (\d)"/g)].map(x=>+x[2]);let found=false;for(let a=0;a<5&&!found;a++)for(let b=a+1;b<5;b++)if(ds[a]+ds[b]===target){choose(a);choose(b);choose('check');found=true;break}assert(found)}
check('dice-target',100);
start('digit-memory');
for(let i=0;i<5;i++){let numbers=[...html().matchAll(/<span>(\d)<\/span>/g)].map(x=>x[1]);assert(numbers.length>=3);choose('hide');numbers.forEach(choose)}
check('digit-memory',100);
start('peg-path');
for(let i=0;i<5;i++){let spans=[...html().matchAll(/<span class="(peg-ball|peg-trail|peg-goal|)">.*?<\/span>/g)];let target=spans.findIndex(e=>e[1]==='peg-goal')%7,col=3;assert(target>=0);for(let n=0;n<6;n++){let d=Math.sign(target-col);choose(d);col+=d}if(i<5){const cb=[...timers.values()].at(-1);assert(cb);cb();}}
check('peg-path',100);
start('symbol-pairs');
for(let n=0;n<5;n++){let tiles=[...html().matchAll(/data-choice="(\d)"[^>]*data-symbol="([^"]+)"/g)];let pair=tiles.find((v,i)=>tiles.some((w,j)=>j>i&&w[2]===v[2]));let indices=tiles.filter(v=>v[2]===pair[2]);choose(indices[0][1]);choose(indices[1][1]);choose('check')}
check('symbol-pairs',100);
start('flight-dash');choose('start');
for(let l=0;l<12;l++){const lanes=[...html().matchAll(/class="flight-lane ([^"]*)"/g)];assert(lanes.length===3);const dangerous=lanes.findIndex(x=>x[1]==='danger');assert(dangerous!==-1);choose((dangerous+1)%3);for(let j=0;j<12;j++){const callback=[...timers.values()].at(-1);assert(callback);callback()}}
check('flight-dash',120);
assert.equal(run('games.length'),13);console.log('Game logic and score persistence passed:',tests);

for(const f of ['app.js','account.js','index.html','style.css']){const content=fs.readFileSync(f,'utf8');assert(!/[\p{Extended_Pictographic}\uFE0F\u20E3]/u.test(content.replaceAll('©','')), 'Emoji character in '+f);}
assert.equal(fs.readdirSync('art/icons').filter(x=>x.endsWith('.svg')).length,17);console.log('Emoji-free UI and 17 original image assets verified');
