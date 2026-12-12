const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/fresh\(\);requestAnimationFrame\(frame\);\s*$/,'');
function context(saved={}){const elements=new Map();function el(id){if(!elements.has(id))elements.set(id,{id,textContent:'',style:{setProperty(){}},getBoundingClientRect:()=>({left:0,top:0,bottom:190,width:180}),offsetWidth:235,offsetHeight:100,hidden:true,dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},setAttribute(){},querySelectorAll:()=>[],querySelector:()=>({style:{},focus(){}}),focus(){}});return elements.get(id)}const c={console,Math,Number,String,JSON,Set,Array,Date,document:{getElementById:el,body:el('body'),addEventListener(){},activeElement:null},window:{addEventListener(){}},localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},requestAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:true}),innerWidth:1280,innerHeight:720,assert};vm.createContext(c);vm.runInContext(script,c);vm.runInContext(`isWorkload=()=>false;buildGameLegend=()=>{};build=()=>{};render=()=>{};draw=()=>{};addWorkerElement=()=>{};syncWorkers=()=>{};showModal=()=>{};closeModal=()=>{};`,c);return {c,saved}}
const {c,saved}=context();
vm.runInContext(`
for(level=0;level<10;level++){
 fresh();S.t=45;const before=chips;finish(true);assert.equal(chips-before,10*(level+1),'first clear');const after=chips;finish(true);assert.equal(chips,after,'duplicate finish');
 fresh();S.t=45;finish(true);assert.equal(chips-after,level+1,'replay reward');const replayBalance=chips;fresh();S.t=3;finish(false,0);assert.equal(chips,replayBalance,'loss gives no chips');
}
assert.equal(chips,605);assert.equal(Object.keys(chipClaims).length,10);
level=0;fresh();const initialWorkers=S.workers.length;chips=0;assert.equal(buyMachine(),false);assert.equal(buyCapacity(0),false);assert.equal(S.workers.length,initialWorkers);assert.equal(S.lanes[0].capacity,24);
chips=100;const firstCost=machinePrice();assert.equal(firstCost,8);assert.equal(buyMachine(),true);assert.equal(chips,92);assert.equal(S.workers.length,initialWorkers+1);assert.equal(S.workers.at(-1).lane,-1);assert.equal(machinePrice(),12);assert.equal(S.delivered,0);
selected=1;assert.equal(buyCapacity(0),true);assert.equal(selected,1,'buying must not move selected machine');assert.equal(chips,89);assert.equal(S.lanes[0].capacity,30);assert.equal(S.lanes[1].capacity,24);assert.equal(capacityPrice(0),5);assert.equal(capacityPrice(1),3);
const balanceAfterPurchase=chips;fresh();assert.equal(chips,balanceAfterPurchase,'no refund on restart');assert.equal(S.workers.length,initialWorkers);assert.equal(S.lanes[0].capacity,24);assert.equal(machinePrice(),8);assert.equal(capacityPrice(0),3);
for(const mode of ['won','lost','overflow']){S.mode=mode;assert.equal(buyMachine(),false);assert.equal(buyCapacity(0),false)}
S.mode='paused';assert.equal(buyCapacity(0),true);S.mode='running';assert.equal(buyCapacity(1),true);assert.equal(buyCapacity(-1),false);assert.equal(buyCapacity(1.5),false);
S.lanes[0].capacity=96;assert.equal(buyCapacity(0),false);save();
`,c);
const loaded=context(saved).c;vm.runInContext(`assert.equal(chips,83);assert.equal(Object.keys(chipClaims).length,10);fresh();assert.equal(S.lanes[0].capacity,24);assert.equal(S.boughtMachines,0);const b=chips;S.t=45;finish(true);assert.equal(chips,b+1,'reload preserves claimed rewards');`,loaded);
const legacy=context({'kir-traffic-levels-v2':JSON.stringify({level:2,unlocked:4,passed:{0:true,1:true},records:{'normal:1':45}})}).c;
vm.runInContext(`assert.equal(level,2);assert.equal(unlocked,4);assert.equal(chips,0);assert.equal(records['normal:1'],45);level=0;fresh();S.t=45;finish(true);assert.equal(chips,10,'existing players can earn first chip reward');$('resetGame').disabled=false;$('resetGame').onclick();assert.equal(chips,0);assert.equal(Object.keys(chipClaims).length,0);assert.equal(unlocked,1);`,legacy);
// Real simulation must wait until every purchased slot is full before losing.
vm.runInContext(`level=0;fresh();rates=()=>[0,0];S.workers=[];S.mode='running';S.lanes[0].capacity=30;S.lanes[0].queue=Array.from({length:29},()=>({born:0}));S.lanes[0].carry=1;PromptBubbles={arrive(){}};step(.01);assert.equal(S.mode,'running');assert.equal(S.lanes[0].queue.length,30);S.lanes[0].carry=1;step(.01);assert.equal(S.mode,'overflow');`,c);
console.log('PASS: rewards for all 10 levels, repeat and duplicate protection, losses, affordability, round-only purchases, prices, per-model capacity, selected machine preserved, save/reload, legacy migration, full reset, and overflow using purchased slots.');
vm.runInContext(`level=1;fresh();chips=10;assert.equal(machinePrice(),10,'first reward can buy a machine at level 2');`,c);
const actualDraw=html.slice(html.indexOf('function draw(){'),html.indexOf('function showModal('));
vm.runInContext(actualDraw,c);
vm.runInContext(`
paintGameTraffic=()=>{};PromptBubbles={tick(){}};devicePixelRatio=1;level=0;fresh();NAMES=['Chat'];
for(const width of [40,55,100,250,500])for(const height of [12,18,24])for(const cap of [24,30,48,54,96]){
 const cells=[];const ctx={setTransform(){},clearRect(){},beginPath(){},fill(){},arc(){},roundRect(x,y,w,h){cells.push({x,y,w,h})}};
 const canvas=$('queue0');canvas.getBoundingClientRect=()=>({width,height});canvas.getContext=()=>ctx;S.lanes[0].capacity=cap;S.lanes[0].queue=[];draw();assert.equal(cells.length,cap,'every queue slot drawn');for(const r of cells){assert.ok(r.x>=-.01&&r.y>=-.01&&r.x+r.w<=width+.01&&r.y+r.h<=height+.01,'queue slot clipped at '+width+'x'+height+' cap '+cap)}
}
`,c);
console.log('PASS: all purchased queue slots remain visible at 40–500px widths, all tested capacities, and compact row heights. First reward affords a level-2 machine.');
// Regression: a normal press can span many animation renders. Its child target must survive.
const shop=context().c;
vm.runInContext(`
level=0;fresh();chips=100;selected=1;
const shopButtons=[$('buyMachine'),...NAMES.map((_,i)=>$('buyCapacity'+i))];
for(const button of shopButtons){button.writes=0;let markup='';Object.defineProperty(button,'innerHTML',{get(){return markup},set(value){markup=value;this.writes++}})}
for(let frame=0;frame<100;frame++)renderShop();
for(const button of shopButtons)assert.equal(button.writes,1,'unchanged render replaced purchase contents');
const workersBefore=S.workers.length;purchaseMachine();renderShop();assert.equal(S.workers.length,workersBefore+1);assert.equal(chips,92);assert.equal(selected,1);assert.equal($('purchaseFeedback').hidden,false);assert.equal($('purchaseFeedback').textContent,'machine added');
purchaseCapacity(0);renderShop();assert.equal(chips,89);assert.equal(S.lanes[0].capacity,30);assert.equal($('capacityFeedback0').textContent,'30 slots · +6');assert.equal($('purchaseFeedback').hidden,true);
const writesAfter=shopButtons.map(b=>b.writes);for(let frame=0;frame<100;frame++)renderShop();assert.deepEqual(shopButtons.map(b=>b.writes),writesAfter);
chips=0;renderShop();assert.equal($('buyMachine').disabled,false);assert.equal($('buyCapacity0').disabled,false);purchaseMachine();assert.equal(chips,0);assert.equal(S.workers.length,workersBefore+1);assert.equal($('purchaseFeedback').textContent,'need 12 more chips');purchaseCapacity(0);assert.equal(S.lanes[0].capacity,30);assert.equal($('capacityFeedback0').textContent,'need 5 more chips');assert.equal(selected,1);
fresh();assert.equal($('capacityFeedback0').hidden,true,'new attempts clear feedback');
S.mode='lost';renderShop();assert.equal($('buyMachine').disabled,true);assert.equal($('buyCapacity0').disabled,true);purchaseMachine();purchaseCapacity(0);assert.equal(chips,0);
S.mode='ready';S.lanes[0].capacity=96;renderShop();assert.equal($('buyCapacity0').disabled,true);assert.equal($('buyCapacity0').innerHTML,'<span>96 slots</span><span>max</span>');
`,shop);
console.log('PASS: 200 unchanged shop renders preserve click targets; purchases, shortages, feedback, selection, new-attempt cleanup, stopped controls, and capacity maximum.');
