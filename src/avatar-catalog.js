const $ = (s, root=document) => root.querySelector(s);
const catalog = {
  Outfits: [
    {name:"Ember Scout",value:"#e26c45",kind:"outfit",rarity:"Starter",price:"FREE"},
    {name:"Astra Royal",value:"#8b6bc8",kind:"outfit",rarity:"Epic",price:"FREE"},
    {name:"Moonlit Blue",value:"#438eb5",kind:"outfit",rarity:"Rare",price:"FREE"},
    {name:"Moss Ranger",value:"#668b58",kind:"outfit",rarity:"Uncommon",price:"FREE"},
    {name:"Sunset Gold",value:"#d99b39",kind:"outfit",rarity:"Rare",price:"FREE"},
    {name:"Shadow Runner",value:"#454052",kind:"outfit",rarity:"Epic",price:"FREE"},
    {name:"Frostbound",value:"#9bb9c9",kind:"outfit",rarity:"Rare",price:"FREE"},
    {name:"Crimson Guard",value:"#a83f45",kind:"outfit",rarity:"Epic",price:"FREE"}
  ],
  Hair: [
    {name:"Swept",value:"swept",kind:"hair",rarity:"Classic",price:"FREE"},
    {name:"Spiky",value:"spiky",kind:"hair",rarity:"Uncommon",price:"FREE"},
    {name:"Long",value:"long",kind:"hair",rarity:"Rare",price:"FREE"}
  ],
  Gear: [
    {name:"Trail Scarf",value:"scarf",kind:"gear",rarity:"Starter",price:"FREE"},
    {name:"Wayfarer Cape",value:"cape",kind:"gear",rarity:"Epic",price:"FREE"},
    {name:"Explorer Pack",value:"pack",kind:"gear",rarity:"Rare",price:"FREE"}
  ],
  Skin: [
    {name:"Warm",value:"#f1c49a",kind:"skin",rarity:"Classic",price:"FREE"},
    {name:"Fair",value:"#f7d8b8",kind:"skin",rarity:"Classic",price:"FREE"},
    {name:"Golden",value:"#dca477",kind:"skin",rarity:"Classic",price:"FREE"},
    {name:"Cocoa",value:"#a96f50",kind:"skin",rarity:"Classic",price:"FREE"},
    {name:"Deep",value:"#704832",kind:"skin",rarity:"Classic",price:"FREE"},
    {name:"Rose",value:"#e8b0a1",kind:"skin",rarity:"Classic",price:"FREE"}
  ]
};
const css = `
#avatar-open{border:1px solid #ffffff32;border-radius:8px;background:#162a35d9;padding:9px 11px;font:8px 'DM Mono',monospace;letter-spacing:.09em;color:#f8edda}
#avatar-catalog{position:absolute;z-index:30;inset:0;display:grid;place-items:center;padding:18px;background:#09131cdb;backdrop-filter:blur(10px)}
#avatar-catalog[hidden]{display:none}
.avatar-shell{width:min(1050px,100%);max-height:94vh;overflow:auto;border:1px solid #ffffff24;border-radius:20px;background:linear-gradient(145deg,#1b2d39f5,#101a25f5);box-shadow:0 30px 100px #0009;color:#fff4de;padding:24px}
.avatar-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.avatar-head h2{font-size:clamp(24px,4vw,38px);margin:5px 0}.avatar-head p{color:#c6c7c1;font-size:11px;margin:0}.avatar-close{border:1px solid #ffffff30;background:#ffffff10;border-radius:9px;width:36px;height:36px;font-size:22px}
.avatar-layout{display:grid;grid-template-columns:260px 1fr;gap:20px;margin-top:20px}
.avatar-preview{position:relative;min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;border:1px solid #ffffff20;border-radius:15px;background:radial-gradient(ellipse at 50% 35%,#49636a,#172b37 70%)}
.avatar-preview:before{content:"";position:absolute;width:190px;height:190px;border-radius:50%;background:#ffc66c18;filter:blur(25px)}
.avatar-dummy{position:relative;width:100px;height:190px;display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 12px 8px #0005)}
.avatar-dummy .head{width:62px;height:65px;border-radius:45% 45% 38% 38%;background:var(--skin,#f1c49a);position:relative;z-index:2}
.avatar-dummy .hair{position:absolute;z-index:3;top:-5px;width:68px;height:26px;border-radius:60% 60% 20% 20%;background:#292637}
.avatar-dummy .body{width:78px;height:76px;margin-top:4px;border-radius:15px 15px 9px 9px;background:var(--outfit,#e26c45);position:relative}
.avatar-dummy .body:after{content:"";position:absolute;left:-22px;top:6px;width:18px;height:70px;border-radius:12px;background:var(--outfit)}
.avatar-dummy .legs{display:flex;gap:7px}.avatar-dummy .legs i{width:29px;height:48px;background:#344052;border-radius:5px 5px 9px 9px}
.avatar-preview small{position:relative;margin-top:16px;color:#ffdb9c;font:9px 'DM Mono',monospace;letter-spacing:.14em}
.avatar-tabs{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}.avatar-tab{border:1px solid #ffffff22;background:#ffffff08;border-radius:8px;padding:9px 13px;font:9px 'DM Mono',monospace;color:#e9dfcd}.avatar-tab.active{background:#ffbd6b;color:#19232b;border-color:#ffbd6b}
.avatar-tools{display:flex;gap:8px;margin-bottom:12px}.avatar-search{flex:1;min-width:0;border:1px solid #ffffff24;border-radius:8px;background:#07131d88;padding:10px 12px;color:#fff4de;font:11px inherit}.avatar-sort{border:1px solid #ffffff24;border-radius:8px;background:#172a35;color:#fff4de;padding:8px;font-size:10px}
.avatar-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-height:390px;overflow:auto;padding:2px}
.avatar-item{min-width:0;text-align:left;border:1px solid #ffffff20;border-radius:12px;padding:10px;background:#ffffff08;transition:.18s}.avatar-item:hover,.avatar-item.selected{border-color:#ffd080;background:#ffffff15;transform:translateY(-2px)}
.avatar-item .swatch{height:72px;border-radius:8px;margin-bottom:9px;background:var(--swatch);border:1px solid #ffffff25;display:grid;place-items:center;color:#fff;text-shadow:0 2px 8px #000;font-size:22px}
.avatar-item b{display:block;font-size:10px}.avatar-item small{display:block;margin-top:4px;color:#bdbdb4;font:8px 'DM Mono',monospace}
.avatar-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:15px;padding-top:14px;border-top:1px solid #ffffff18}.avatar-status{color:#c5d9c9;font:9px 'DM Mono',monospace}.avatar-wear{border:0;border-radius:9px;padding:12px 20px;background:linear-gradient(120deg,#ffb765,#e66b47);color:#1b2228;font:800 10px 'DM Mono',monospace;letter-spacing:.08em}
@media(max-width:700px){#avatar-catalog{padding:7px}.avatar-shell{padding:15px;max-height:96vh}.avatar-layout{grid-template-columns:1fr;gap:12px}.avatar-preview{min-height:190px}.avatar-dummy{transform:scale(.72);height:145px}.avatar-preview small{margin-top:0}.avatar-items{grid-template-columns:repeat(2,minmax(0,1fr));max-height:38vh}.avatar-item .swatch{height:54px}}
`;
export function setupAvatarCatalog({getProfile,onApply}){
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  const button=document.createElement('button');button.id='avatar-open';button.textContent='AVATAR';button.title='Open avatar catalog';
  const actions=$('.top-actions');if(actions)actions.insertBefore(button,$('#sound-toggle'));
  const overlay=document.createElement('section');overlay.id='avatar-catalog';overlay.hidden=true;overlay.innerHTML=`
    <div class="avatar-shell" role="dialog" aria-modal="true" aria-labelledby="avatar-title">
      <header class="avatar-head"><div><div class="card-kicker">✦ WAYFARER WORKSHOP · AVATAR MARKETPLACE</div><h2 id="avatar-title">Avatar catalog</h2><p>Build your look. Pick an item, preview it, then wear it in Astra.</p></div><button class="avatar-close" aria-label="Close">×</button></header>
      <div class="avatar-layout"><aside class="avatar-preview"><div class="avatar-dummy"><div class="hair"></div><div class="head"></div><div class="body"></div><div class="legs"><i></i><i></i></div></div><small>YOUR ASTRA AVATAR</small></aside>
      <div><nav class="avatar-tabs" aria-label="Avatar categories"></nav><div class="avatar-tools"><input class="avatar-search" placeholder="Search catalog..." aria-label="Search catalog"><select class="avatar-sort" aria-label="Sort items"><option value="default">Featured</option><option value="az">A to Z</option></select></div><div class="avatar-items"></div><footer class="avatar-footer"><span class="avatar-status">Choose an item to preview</span><button class="avatar-wear">WEAR ITEM</button></footer></div></div>
    </div>`;
  document.querySelector('#game')?.append(overlay);
  const tabs=$('.avatar-tabs',overlay),items=$('.avatar-items',overlay),search=$('.avatar-search',overlay),sort=$('.avatar-sort',overlay),status=$('.avatar-status',overlay),wear=$('.avatar-wear',overlay),dummy=$('.avatar-dummy',overlay);
  let category='Outfits',selected=null,profile={...getProfile()};
  const categories=Object.keys(catalog);
  tabs.innerHTML=categories.map(c=>`<button class="avatar-tab ${c===category?'active':''}" data-category="${c}">${c.toUpperCase()}</button>`).join('');
  function preview(){dummy.style.setProperty('--skin',profile.skin);dummy.style.setProperty('--outfit',profile.outfit);$('.hair',dummy).style.height=profile.hair==='spiky'?'38px':profile.hair==='long'?'48px':'26px';}
  function render(){
    const q=search.value.trim().toLowerCase();let list=catalog[category].filter(x=>x.name.toLowerCase().includes(q));
    if(sort.value==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
    items.innerHTML=list.map(x=>{const current=profile[x.kind];const active=current===x.value;return `<button class="avatar-item ${active?'selected':''}" data-value="${x.value}" data-kind="${x.kind}"><div class="swatch" style="--swatch:${x.kind==='outfit'?x.value:x.kind==='skin'?x.value:x.kind==='hair'?'#343044':'linear-gradient(135deg,#425b68,#c17d4e)'}">${x.kind==='hair'?'✦':x.kind==='gear'?'◇':x.kind==='skin'?'◉':''}</div><b>${x.name}</b><small>${x.rarity} · ${x.price}</small></button>`}).join('');
    items.querySelectorAll('.avatar-item').forEach(el=>el.addEventListener('click',()=>{selected=list.find(x=>x.value===el.dataset.value);items.querySelectorAll('.avatar-item').forEach(n=>n.classList.toggle('selected',n===el));status.textContent=`Previewing ${selected.name}`;const p={...profile,[selected.kind]:selected.value};dummy.style.setProperty('--skin',p.skin);dummy.style.setProperty('--outfit',p.outfit);$('.hair',dummy).style.height=p.hair==='spiky'?'38px':p.hair==='long'?'48px':'26px';}));
  }
  button.addEventListener('click',()=>{profile={...getProfile()};selected=null;preview();render();overlay.hidden=false;});
  $('.avatar-close',overlay).addEventListener('click',()=>overlay.hidden=true);
  overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.hidden=true;});
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;tabs.querySelectorAll('.avatar-tab').forEach(x=>x.classList.toggle('active',x===b));selected=null;render();});
  search.addEventListener('input',render);sort.addEventListener('change',render);
  wear.addEventListener('click',()=>{if(!selected){status.textContent='Choose an item first';return;}profile={...profile,[selected.kind]:selected.value};onApply({...profile});selected=null;preview();render();status.textContent='Equipped! Your avatar has been updated.';});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)overlay.hidden=true;});
}
