/* Permanent offline career profile; independent of the current run's fuel points. */
(() => {
'use strict';
const SAVE_KEY='highway89.career.v1';
const empty=()=>({points:0,allowance:12,supplies:0,completed:0,earned:0,deliveries:0,rescues:0,storms:0,lastPay:0,levels:{brakes:0,tires:0,wings:0}});
const paths={
 brakes:{name:'Brakes',detail:'Higher service-brake force on descents and at the dock.',bonuses:[1,1.14,1.28,1.43],costs:[105,235,475]},
 tires:{name:'Tires',detail:'More ground grip, less slide through tight bends.',bonuses:[1,1.12,1.25,1.40],costs:[100,220,445]},
 wings:{name:'Wing deployment',detail:'Wings deploy and fold more quickly when switching modes.',bonuses:[1,1.10,1.21,1.34],costs:[120,265,500]},
};
const modes={freight:{base:155,bonus:0},rescue:{base:155,bonus:60},storm:{base:155,bonus:45}};
const integer=(n,max=9999999)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const cycle=(items)=>[].slice.call(items);
function load(onUnavailable){
 const data=empty();let saved;
 try {saved=window.localStorage.getItem(SAVE_KEY);}catch(_){onUnavailable();return data;}
 try {
  const raw=JSON.parse(saved||'null');
  if(!raw||typeof raw!=='object')return data;
  for(const k of ['points','earned','deliveries','rescues','storms','lastPay'])data[k]=integer(raw[k]);
  if(raw.allowance!=null)data.allowance=integer(raw.allowance,12);
  data.supplies=integer(raw.supplies,7);data.completed=integer(raw.completed,4095);
  for(const k of Object.keys(paths))data.levels[k]=integer(raw.levels?.[k],paths[k].costs.length);
 }catch(_){}
 return data;
}
function el(tag,name,txt){
 const x=document.createElement(tag);if(name)x.className=name;
 if(txt!==undefined)x.textContent=txt;return x;
}
function delta(mult){const p=Math.round((mult-1)*100);return p?'+'+p+'%':'Stock';}
function HighwayCareer(){
 let canSave=true;
 let data=load(()=>{canSave=false;}),overlay,dialog,closeButton,creditText,records,upgradeList,feedback,saveStatus,previouslyFocused,afterClose,shown=false;
 function persist(){
  try {window.localStorage.setItem(SAVE_KEY,JSON.stringify(data));canSave=true;}
  catch(_){canSave=false;}
 }
 function state(){
  return {...data,levels:{...data.levels},saved:canSave};
 }
 function mods(){
  const values={};
  for(const name of Object.keys(paths))values[name]=paths[name].bonuses[data.levels[name]];
  return values;
 }
 const supplies=[{name:'Coffee',store:'Drive-through',cost:2,value:5},{name:'Food basket',store:'Walmart',cost:5,value:10},{name:'First aid kit',store:'Pharmacy',cost:4,value:8}];
 function buySupply(n){
  const a=supplies[n];if(!a||(data.supplies&(1<<n))||data.allowance+data.points<a.cost)return false;
  const use=Math.min(a.cost,data.allowance);data.allowance-=use;data.points-=a.cost-use;
  data.supplies|=1<<n;persist();return true
 }
 function payout({job=-1,bonus=0,cargo=0,condition=0,mode='freight'}={}){
  if(!Object.hasOwn(modes,mode))mode='freight';
  const working=modes[mode];
  const c=Number.isFinite(cargo)?clamp(cargo,0,100):0;
  const t=Number.isFinite(condition)?clamp(condition,0,100):0;
  if(job>=0&&job<12){
   data.completed|=1<<job;
   supplies.forEach((a,i)=>{if(data.supplies&(1<<i))bonus+=a.value});
   data.supplies=0;
  }
  const pay=Math.round(working.base*(.20+.52*c/100+.28*t/100)+working.bonus+bonus);
  data.points=integer(data.points+pay);data.earned=integer(data.earned+pay);data.deliveries=integer(data.deliveries+1);data.lastPay=pay;
  if(mode==='rescue')data.rescues=integer(data.rescues+1);
  if(mode==='storm')data.storms=integer(data.storms+1);
  persist();if(shown)render();
  return pay;
 }
 function build(){
  overlay=el('div','career-shade');overlay.hidden=true;
  dialog=el('section','career-panel');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','career-title');dialog.tabIndex=-1;
  const head=el('header','career-head'),titles=el('div','career-titles');
  const eyebrow=el('p','career-tag','HIGHWAY 89 / DRIVER CAREER');
  const title=el('h2','career-title','FreebyteStudio garage');title.id='career-title';
  titles.append(eyebrow,title);
  closeButton=el('button','career-close','Close');closeButton.type='button';closeButton.addEventListener('click',close);
  head.append(titles,closeButton);dialog.append(head);
  const wallet=el('div','career-wallet'),balance=el('div','career-balance');
  balance.append(el('span','career-wallet-name','Career points'),creditText=el('strong','career-credit','0'));
  records=el('p','career-records','');wallet.append(balance,records);dialog.append(wallet);
  dialog.append(el('p','career-explainer','Finish deliveries to earn Career points. Cargo and truck condition affect each payout. Storm runs add 45 points. Pick up supplies at drive-throughs for a delivery bonus. Career points are separate from the fuel points you earn on a run.'));
  upgradeList=el('div','career-upgrades');dialog.append(upgradeList);
  feedback=el('p','career-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');dialog.append(feedback);
  saveStatus=el('p','career-save');dialog.append(saveStatus);
  overlay.append(dialog);document.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
  overlay.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();close();return;}
   if(e.key!=='Tab')return;
   const items=cycle(dialog.querySelectorAll('button:not([disabled])'));
   if(!items.length){e.preventDefault();dialog.focus();return;}
   const first=items[0],last=items.at(-1),focused=document.activeElement;
   if(e.shiftKey&&(!dialog.contains(focused)||focused===first)){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(!dialog.contains(focused)||focused===last)){e.preventDefault();first.focus();}
  });
 }
 function buy(key){
  const dataPath=paths[key],old=data.levels[key],price=dataPath.costs[old];
  if(price===undefined||data.points<price)return false;
  data.points-=price;data.levels[key]++;persist();render();
  feedback.textContent=dataPath.name+' upgraded to level '+data.levels[key]+'.';
  const next=upgradeList.querySelector('[data-career-upgrade='+key+']');
  (next&&!next.disabled?next:closeButton).focus();
  return true;
 }
 function render(){
  creditText.textContent=data.points.toLocaleString();
  records.textContent=data.deliveries+' cleared · '+data.storms+' storms'+(data.lastPay?' · last payout +'+data.lastPay:'');
  upgradeList.replaceChildren();
  for(const key of Object.keys(paths)){
   const path=paths[key],level=data.levels[key],price=path.costs[level],full=price===undefined;
   const tile=el('article','career-upgrade'),label=el('div','career-upgrade-heading');
   label.append(el('h3','career-upgrade-name',path.name),el('span','career-level','Level '+level+' / '+path.costs.length));
   tile.append(label,el('p','career-upgrade-info',path.detail));
   const stat=el('div','career-stat',full?delta(path.bonuses[level])+' · max level':delta(path.bonuses[level])+' → '+delta(path.bonuses[level+1]));
   const button=el('button','career-buy',full?'Maxed out':price+' points · Upgrade');button.type='button';button.dataset.careerUpgrade=key;button.disabled=full||data.points<price;
   button.setAttribute('aria-label',full?path.name+' maxed out':'Upgrade '+path.name+' for '+price+' Career points');
   if(!full&&data.points<price)button.title='Need '+(price-data.points)+' more Career points';
   button.addEventListener('click',()=>buy(key));
   tile.append(stat,button);upgradeList.append(tile);
  }
  saveStatus.textContent=canSave?'Progress is stored in this browser.':'Browser storage is unavailable. Progress lasts for this session.';
 }
 function open(onClose){
  if(shown)return;
  if(!overlay)build();
  render();feedback.textContent='';previouslyFocused=document.activeElement;afterClose=typeof onClose==='function'?onClose:null;
  shown=true;overlay.hidden=false;closeButton.focus();
 }
 function close(){
  if(!shown)return;
  shown=false;overlay.hidden=true;
  const handler=afterClose,focus=previouslyFocused;afterClose=null;previouslyFocused=null;
  if(handler)handler();
  if(focus&&focus.isConnected&&typeof focus.focus==='function')focus.focus();
 }
 return {open,close,payout,mods,state,supplies,buySupply};
}
window.HighwayCareer=HighwayCareer;
})();
