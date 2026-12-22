/* Keep the game controls and their existing IDs, but give them a compact home. */
(() => {
 'use strict';
 const tools=document.querySelector('.hud .top .tools');
 if(!tools)return;
 const button=id=>document.getElementById(id);
 const create=(tag,className,value)=>{
  const element=document.createElement(tag);
  element.className=className;
  if(value)element.textContent=value;
  return element;
 };
 const top=create('div','cockpit-deck__header');
 top.append(create('span','cockpit-deck__title','Controls'));
 const more=create('button','cockpit-deck__more');
 more.type='button';
 more.setAttribute('aria-controls','cockpit-extra');
 more.setAttribute('aria-expanded','false');
 more.append(create('span','cockpit-deck__more-label','More'));
 const chevron=create('span','cockpit-deck__chevron');
 chevron.setAttribute('aria-hidden','true');
 more.append(chevron);
 top.append(more);
 const core=create('div','cockpit-deck__core');
 const secondary=create('div','cockpit-deck__extra');
 secondary.id='cockpit-extra';
 secondary.hidden=true;
 const grid=(element,label)=>{
  element.setAttribute('role','group');
  element.setAttribute('aria-label',label);
  return element;
 };
 const actions=grid(create('div','cockpit-deck__grid cockpit-deck__context'),'Flight and mission actions');
 const quick=grid(create('div','cockpit-deck__grid cockpit-deck__quick'),'Quick controls');
 const access=grid(create('div','cockpit-deck__grid cockpit-deck__utilities'),'Vehicle and display controls');
 const place=(where,ids)=>ids.forEach(id=>{const item=button(id);if(item&&tools.contains(item))where.append(item);});
 place(quick,['fly','sos','regionQuick','pause']);
 place(actions,['oceanAction','patientAction','emsSiren','hoverToggle','verticalLand','wreckApproach','winchToggle','craneToggle','roverToggle']);
 place(access,['reverse','refuel','landingGear','roadster','engineBrake','camera','sound','career','optionsQuick']);
 core.append(quick,actions);
 secondary.append(access);
 for(const item of [...tools.children])access.append(item);
 tools.classList.add('cockpit-deck');
 tools.setAttribute('role','group');
 tools.setAttribute('aria-label','Game controls');
 tools.append(top,core,secondary);
 // Pull maintenance switches into the actionable row at the exact time they matter.
 const gear=button('landingGear'),refuel=button('refuel');
 function moveControl(item,important){
  if(!item)return;
  const target=important?actions:access;
  if(item.parentElement===target)return;
  const focused=document.activeElement===item;
  if(important)actions.append(item);
  else access.prepend(item);
  if(focused)(important||!secondary.hidden?item:more).focus();
 }
 function syncContext(){
  moveControl(gear,document.body.classList.contains('flightHud'));
  moveControl(refuel,!!refuel?.classList.contains('ready'));
 }
 const observer=new MutationObserver(syncContext);
 observer.observe(document.body,{attributeFilter:['class']});
 if(refuel)observer.observe(refuel,{attributeFilter:['class']});
 syncContext();
 function setExpanded(expanded,restoreFocus=false){
  secondary.hidden=!expanded;
  more.setAttribute('aria-expanded',String(expanded));
  more.firstElementChild.textContent=expanded?'Less':'More';
  if(restoreFocus)more.focus();
 }
 more.addEventListener('click',()=>setExpanded(secondary.hidden));
 document.addEventListener('pointerdown',e=>{
  if(!secondary.hidden&&!tools.contains(e.target))setExpanded(false,secondary.contains(document.activeElement));
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat||secondary.hidden||document.querySelector('dialog[open]'))return;
  e.preventDefault();e.stopImmediatePropagation();setExpanded(false,true);
 },true);
 for(const id of ['optionsQuick','career','regionQuick','pause'])button(id)?.addEventListener('click',()=>setExpanded(false));
})();
