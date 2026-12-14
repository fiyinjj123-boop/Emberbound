import * as THREE from 'three';

const $ = (s, root=document) => root.querySelector(s);
const catalog = {
  Outfits: [
    {name:"Ember Scout",value:"#e26c45",kind:"outfit",rarity:"Starter",price:0},
    {name:"Astra Royal",value:"#8b6bc8",kind:"outfit",rarity:"Epic",price:180},
    {name:"Moonlit Blue",value:"#438eb5",kind:"outfit",rarity:"Rare",price:90},
    {name:"Moss Ranger",value:"#668b58",kind:"outfit",rarity:"Uncommon",price:55},
    {name:"Sunset Gold",value:"#d99b39",kind:"outfit",rarity:"Rare",price:95},
    {name:"Shadow Runner",value:"#454052",kind:"outfit",rarity:"Epic",price:175},
    {name:"Frostbound",value:"#9bb9c9",kind:"outfit",rarity:"Rare",price:100},
    {name:"Crimson Guard",value:"#a83f45",kind:"outfit",rarity:"Epic",price:165},
    {name:"Celestial Flame",value:"#d94be8",kind:"outfit",rarity:"Mythic",price:450}
  ],
  Hair: [
    {name:"Swept",value:"swept",kind:"hair",rarity:"Starter",price:0},
    {name:"Spiky",value:"spiky",kind:"hair",rarity:"Rare",price:75},
    {name:"Long",value:"long",kind:"hair",rarity:"Epic",price:125}
  ],
  Gear: [
    {name:"Trail Scarf",value:"scarf",kind:"gear",rarity:"Starter",price:0},
    {name:"Wayfarer Cape",value:"cape",kind:"gear",rarity:"Legendary",price:220},
    {name:"Explorer Pack",value:"pack",kind:"gear",rarity:"Rare",price:110}
  ],
  Skin: [
    {name:"Warm",value:"#f1c49a",kind:"skin",rarity:"Starter",price:0},
    {name:"Fair",value:"#f7d8b8",kind:"skin",rarity:"Common",price:0},
    {name:"Golden",value:"#dca477",kind:"skin",rarity:"Rare",price:45},
    {name:"Cocoa",value:"#a96f50",kind:"skin",rarity:"Rare",price:45},
    {name:"Deep",value:"#704832",kind:"skin",rarity:"Epic",price:65},
    {name:"Rose",value:"#e8b0a1",kind:"skin",rarity:"Common",price:0}
  ]
};
const presets = [
  {name:"Ember Sigil",art:"sigil",color:"#ff784f"},
  {name:"Astra Star",art:"star",color:"#ffd36b"},
  {name:"Moon Crest",art:"moon",color:"#a9d8ff"},
  {name:"Leaf Mark",art:"leaf",color:"#8bd18a"}
];
const css = `
#avatar-open{border:1px solid #ffffff32;border-radius:8px;background:#162a35d9;padding:9px 11px;font:8px 'DM Mono',monospace;letter-spacing:.09em;color:#f8edda}
#avatar-catalog{position:absolute;z-index:30;inset:0;display:grid;place-items:center;padding:12px;background:#09131cdb;backdrop-filter:blur(10px)}
#avatar-catalog[hidden]{display:none}
.avatar-shell{width:min(1120px,100%);max-height:96vh;overflow:auto;border:1px solid #ffffff24;border-radius:20px;background:linear-gradient(145deg,#1b2d39f5,#101a25f5);box-shadow:0 30px 100px #0009;color:#fff4de;padding:22px}
.avatar-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.avatar-head h2{font-size:clamp(24px,4vw,36px);margin:5px 0}.avatar-head p{color:#c6c7c1;font-size:11px;margin:0}.avatar-close{border:1px solid #ffffff30;background:#ffffff10;color:white;border-radius:9px;width:36px;height:36px;font-size:22px}
.avatar-layout{display:grid;grid-template-columns:minmax(220px,290px) 1fr;gap:18px;margin-top:18px}
.avatar-preview{position:relative;min-height:390px;overflow:hidden;border:1px solid #ffffff20;border-radius:15px;background:radial-gradient(ellipse at 50% 35%,#49636a,#172b37 70%)}
.avatar-preview canvas{display:block;width:100%;height:100%;min-height:390px;touch-action:pan-y}
.avatar-preview small{position:absolute;bottom:12px;left:0;right:0;text-align:center;color:#ffdb9c;font:9px 'DM Mono',monospace;letter-spacing:.14em;pointer-events:none}
.avatar-tabs{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}.avatar-tab{border:1px solid #ffffff22;background:#ffffff08;border-radius:8px;padding:9px 12px;font:9px 'DM Mono',monospace;color:#e9dfcd}.avatar-tab.active{background:#ffbd6b;color:#19232b;border-color:#ffbd6b}
.avatar-tools{display:flex;gap:8px;margin-bottom:12px}.avatar-search{flex:1;min-width:0;border:1px solid #ffffff24;border-radius:8px;background:#07131d88;padding:10px 12px;color:#fff4de;font:11px sans-serif}.avatar-sort{border:1px solid #ffffff24;border-radius:8px;background:#172a35;color:#fff4de;padding:8px;font-size:10px}
.avatar-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-height:300px;overflow:auto;padding:2px}
.avatar-item{min-width:0;text-align:left;border:1px solid #ffffff20;border-radius:12px;padding:9px;background:#ffffff08;color:#fff4de;cursor:grab}.avatar-item:active{cursor:grabbing}.avatar-item:hover,.avatar-item.selected{border-color:#ffd080;background:#ffffff15;transform:translateY(-2px)}
.avatar-item .swatch{height:64px;border-radius:8px;margin-bottom:8px;background:var(--swatch);border:1px solid #ffffff25;display:grid;place-items:center;color:#fff;text-shadow:0 2px 8px #000;font-size:22px}
.avatar-item b{display:block;font-size:10px}.avatar-item small{display:block;margin-top:4px;color:#bdbdb4;font:8px 'DM Mono',monospace}
.avatar-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:13px;padding-top:12px;border-top:1px solid #ffffff18}.avatar-status{color:#c5d9c9;font:9px 'DM Mono',monospace}.avatar-wear,.avatar-action{border:0;border-radius:9px;padding:11px 17px;background:linear-gradient(120deg,#ffb765,#e66b47);color:#1b2228;font:800 10px 'DM Mono',monospace;letter-spacing:.06em}
.avatar-creator{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:12px}.avatar-draw{width:100%;max-height:250px;aspect-ratio:1;background:#f5ead8;border-radius:12px;touch-action:none;cursor:crosshair}.avatar-draw-tools{display:flex;flex-direction:column;gap:8px}.avatar-draw-tools label{font-size:10px;color:#d9d5c9}.avatar-draw-tools input[type=color]{width:100%;height:34px}.avatar-draw-tools input[type=range]{width:100%}.avatar-presets{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:10px}.avatar-preset{border:1px solid #ffffff25;border-radius:8px;background:#ffffff0c;color:white;padding:9px 4px;font-size:9px}
.avatar-drop-hint{position:absolute;top:10px;left:10px;right:10px;text-align:center;font:8px 'DM Mono',monospace;color:#ffe1a9;background:#09131c99;padding:7px;border-radius:8px;pointer-events:none}
@media(max-width:700px){#avatar-catalog{padding:5px}.avatar-shell{padding:13px;max-height:98vh}.avatar-layout{grid-template-columns:1fr;gap:10px}.avatar-preview{min-height:210px}.avatar-preview canvas{min-height:210px;max-height:230px}.avatar-items{grid-template-columns:repeat(2,minmax(0,1fr));max-height:28vh}.avatar-item .swatch{height:48px}.avatar-creator{grid-template-columns:1fr 105px}}
`;
function makePresetArt(type,color){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.clearRect(0,0,256,256);x.strokeStyle=color;x.fillStyle=color;x.lineWidth=17;x.lineCap='round';x.lineJoin='round';
  if(type==='star'){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?48:105;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);}x.closePath();x.stroke();}
  if(type==='moon'){x.beginPath();x.arc(128,128,82,-Math.PI*.35,Math.PI*.35);x.arc(165,95,82,Math.PI*.45,Math.PI*1.55,true);x.stroke();}
  if(type==='leaf'){x.beginPath();x.moveTo(55,200);x.quadraticCurveTo(45,35,210,48);x.quadraticCurveTo(220,195,55,200);x.moveTo(58,197);x.quadraticCurveTo(130,125,196,65);x.stroke();}
  if(type==='sigil'){x.beginPath();x.moveTo(128,35);x.lineTo(215,205);x.lineTo(40,205);x.closePath();x.moveTo(128,90);x.lineTo(128,170);x.moveTo(88,150);x.lineTo(168,150);x.stroke();}
  return c.toDataURL('image/png');
}
export function setupAvatarCatalog({getProfile,getCoins=()=>0,onPurchase=()=>true,createPreviewModel,onApply}){
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  const button=document.createElement('button');button.id='avatar-open';button.textContent='AVATAR';button.title='Open avatar catalog';
  const actions=$('.top-actions');if(actions)actions.insertBefore(button,$('#sound-toggle'));
  const overlay=document.createElement('section');overlay.id='avatar-catalog';overlay.hidden=true;overlay.innerHTML=`
    <div class="avatar-shell" role="dialog" aria-modal="true" aria-labelledby="avatar-title">
      <header class="avatar-head"><div><div class="card-kicker">✦ WAYFARER WORKSHOP · AVATAR MARKETPLACE</div><h2 id="avatar-title">Avatar workshop</h2><p>Drag an item onto your avatar, or select it and press Equip. Draw your own badge, too.</p></div><button class="avatar-close" aria-label="Close">×</button></header>
      <div class="avatar-layout"><aside class="avatar-preview"><div class="avatar-drop-hint">DROP A PART HERE TO EQUIP IT</div><small>YOUR ASTRA AVATAR · DRAG TO ROTATE</small></aside>
      <div><nav class="avatar-tabs" aria-label="Avatar categories"></nav><div class="avatar-tools"><input class="avatar-search" placeholder="Search catalog..." aria-label="Search catalog"><select class="avatar-sort" aria-label="Sort items"><option value="default">Featured</option><option value="az">A to Z</option><option value="rarity">Rarity</option></select></div><div class="avatar-items"></div>
      <section class="avatar-creator" hidden><canvas class="avatar-draw" width="256" height="256" aria-label="Draw your avatar badge"></canvas><div class="avatar-draw-tools"><label>Brush colour<input class="draw-color" type="color" value="#ff784f"></label><label>Brush size<input class="draw-size" type="range" min="2" max="30" value="9"></label><button class="avatar-action draw-eraser">ERASER</button><button class="avatar-action draw-clear">CLEAR</button><button class="avatar-action draw-save">USE DRAWING</button></div></section>
      <div class="avatar-presets" hidden></div>
      <footer class="avatar-footer"><span class="avatar-status">Choose or drag an item to your avatar</span><button class="avatar-wear">EQUIP ITEM</button></footer></div></div>
    </div>`;
  document.querySelector('#game')?.append(overlay);
  const previewHost=$('.avatar-preview',overlay),tabs=$('.avatar-tabs',overlay),items=$('.avatar-items',overlay),search=$('.avatar-search',overlay),sort=$('.avatar-sort',overlay),status=$('.avatar-status',overlay),wear=$('.avatar-wear',overlay),creator=$('.avatar-creator',overlay),presetsHost=$('.avatar-presets',overlay),canvas=$('.avatar-draw',overlay),ctx=canvas.getContext('2d');
  let category='Outfits',selected=null,profile={...getProfile()},previewScene,previewCamera,previewRenderer,previewModel,raf=0,dragging=false,lastPoint=null,erase=false;
  const categories=[...Object.keys(catalog),'Create'];
  tabs.innerHTML=categories.map(c=>`<button class="avatar-tab ${c===category?'active':''}" data-category="${c}">${c.toUpperCase()}</button>`).join('');
  const owned=()=>new Set(profile.ownedAvatarItems||['outfit:#e26c45','hair:swept','gear:scarf','skin:#f1c49a','skin:#f7d8b8','skin:#e8b0a1']);
  function isOwned(item){return item.price===0||owned().has(item.kind+':'+item.value)||profile[item.kind]===item.value;}
  function disposePreview(){if(!previewModel)return;previewScene.remove(previewModel.root);previewModel.root.traverse(o=>{if(o.isMesh){o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();}});previewModel=null;}
  function initPreview(){
    if(previewRenderer)return;
    previewScene=new THREE.Scene();previewScene.background=new THREE.Color(0x263c49);
    previewCamera=new THREE.PerspectiveCamera(34,1,.1,30);previewCamera.position.set(3.1,2.4,4.8);previewCamera.lookAt(0,1,0);
    previewRenderer=new THREE.WebGLRenderer({alpha:false,antialias:true});previewRenderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));previewRenderer.outputColorSpace=THREE.SRGBColorSpace;previewRenderer.setSize(previewHost.clientWidth,previewHost.clientHeight);previewHost.prepend(previewRenderer.domElement);
    previewScene.add(new THREE.HemisphereLight(0xe5f5ff,0x48505b,2.2));const light=new THREE.DirectionalLight(0xffe0b2,3);light.position.set(-3,6,4);previewScene.add(light);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(1.5,48),new THREE.MeshStandardMaterial({color:0x40535a,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.04;previewScene.add(floor);
    const resize=()=>{if(!previewRenderer)return;const w=Math.max(1,previewHost.clientWidth),h=Math.max(1,previewHost.clientHeight);previewRenderer.setSize(w,h,false);previewCamera.aspect=w/h;previewCamera.updateProjectionMatrix();};new ResizeObserver(resize).observe(previewHost);
    const animate=()=>{if(overlay.hidden){raf=0;return;}if(previewModel)previewModel.root.rotation.y+=.004;previewRenderer.render(previewScene,previewCamera);raf=requestAnimationFrame(animate);};raf=requestAnimationFrame(animate);
  }
  function refreshPreview(next=profile){initPreview();disposePreview();previewModel=createPreviewModel?.(next);if(previewModel?.root){previewModel.root.position.set(0,0,0);previewScene.add(previewModel.root);}}
  function showCategory(){const create=category==='Create';items.hidden=create;creator.hidden=!create;presetsHost.hidden=!create;search.hidden=create;sort.hidden=create;wear.hidden=create;selected=null;status.textContent=create?'Draw on the canvas or choose a ready-made design.':'Choose or drag an item to your avatar.';if(!create)render();}
  function render(){
    const q=search.value.trim().toLowerCase();let list=catalog[category].filter(x=>x.name.toLowerCase().includes(q));
    if(sort.value==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort.value==='rarity'){const order={Mythic:0,Legendary:1,Epic:2,Rare:3,Uncommon:4,Common:5,Starter:6};list.sort((a,b)=>(order[a.rarity]??9)-(order[b.rarity]??9));}
    items.innerHTML=list.map(x=>{const active=profile[x.kind]===x.value,ownedItem=isOwned(x);return `<button class="avatar-item ${active?'selected':''}" draggable="true" data-value="${x.value}" data-kind="${x.kind}"><div class="swatch" style="--swatch:${x.kind==='outfit'||x.kind==='skin'?x.value:x.kind==='hair'?'#343044':'linear-gradient(135deg,#425b68,#c17d4e)'}">${x.kind==='hair'?'✦':x.kind==='gear'?'◇':x.kind==='skin'?'◉':''}</div><b>${x.name}</b><small>${x.rarity} · ${ownedItem?'OWNED':x.price+' COINS'}</small></button>`;}).join('');
    items.querySelectorAll('.avatar-item').forEach(el=>{
      const item=list.find(x=>x.value===el.dataset.value);
      el.addEventListener('click',()=>{selected=item;items.querySelectorAll('.avatar-item').forEach(n=>n.classList.toggle('selected',n===el));refreshPreview({...profile,[item.kind]:item.value});status.textContent=isOwned(item)?'Previewing '+item.name+' · drag to avatar or equip':'Previewing '+item.name+' · '+item.price+' coins';});
      el.addEventListener('dragstart',e=>{selected=item;e.dataTransfer.setData('text/plain',item.kind+':'+item.value);e.dataTransfer.effectAllowed='copy';refreshPreview({...profile,[item.kind]:item.value});});
    });
  }
  async function equip(item){
    if(!item)return false;
    if(!isOwned(item)){
      if(!onPurchase(item.price)){status.textContent='Not enough Emberbound Coins. Keep exploring to earn more!';return false;}
      profile.ownedAvatarItems=[...owned(),item.kind+':'+item.value];
    }
    profile={...profile,[item.kind]:item.value};onApply({...profile});refreshPreview(profile);render();status.textContent='Equipped '+item.name+'! Your avatar has been saved.';return true;
  }
  button.addEventListener('click',()=>{profile={...getProfile()};selected=null;overlay.hidden=false;showCategory();refreshPreview(profile);if(!raf){const animate=()=>{if(overlay.hidden){raf=0;return;}if(previewModel)previewModel.root.rotation.y+=.004;previewRenderer.render(previewScene,previewCamera);raf=requestAnimationFrame(animate);};raf=requestAnimationFrame(animate);}});
  $('.avatar-close',overlay).addEventListener('click',()=>overlay.hidden=true);overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.hidden=true;});
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;tabs.querySelectorAll('.avatar-tab').forEach(x=>x.classList.toggle('active',x===b));showCategory();});
  search.addEventListener('input',render);sort.addEventListener('change',render);
  wear.addEventListener('click',()=>equip(selected));
  previewHost.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';});
  previewHost.addEventListener('drop',e=>{e.preventDefault();if(selected)equip(selected);});
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
  canvas.addEventListener('pointerdown',e=>{dragging=true;canvas.setPointerCapture(e.pointerId);lastPoint=point(e);});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;const p=point(e);ctx.strokeStyle=erase?'#f5ead8':$('.draw-color',overlay).value;ctx.lineWidth=Number($('.draw-size',overlay).value);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(p.x,p.y);ctx.stroke();lastPoint=p;});
  const stop=()=>{dragging=false;lastPoint=null;};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
  $('.draw-eraser',overlay).addEventListener('click',()=>{erase=!erase;status.textContent=erase?'Eraser selected':'Brush selected';});
  $('.draw-clear',overlay).addEventListener('click',()=>{ctx.clearRect(0,0,256,256);});
  $('.draw-save',overlay).addEventListener('click',()=>{const art=canvas.toDataURL('image/png');if(art.length>180000){status.textContent='Drawing is too detailed. Use fewer strokes and try again.';return;}profile={...profile,customArt:art};onApply({...profile});refreshPreview(profile);status.textContent='Your custom badge is now on your avatar!';});
  presetsHost.innerHTML=presets.map(p=>`<button class="avatar-preset" data-art="${p.art}" data-color="${p.color}">${p.name}</button>`).join('');
  presetsHost.addEventListener('click',e=>{const b=e.target.closest('[data-art]');if(!b)return;const img=makePresetArt(b.dataset.art,b.dataset.color);const image=new Image();image.onload=()=>{ctx.clearRect(0,0,256,256);ctx.drawImage(image,0,0);status.textContent=b.textContent+' selected · press USE DRAWING';};image.src=img;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)overlay.hidden=true;});
}
