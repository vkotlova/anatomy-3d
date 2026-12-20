import {pelvis,hipParts,sets,pages,entries,forPage} from './curriculum.js';
import {zones,patch,knee,hasMask} from './zones.js?v=3flat';
import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
import {GLTFLoader} from './GLTFLoader.js';
import {DRACOLoader} from './DRACOLoader.js';
import {ruName,landmarks,armLandmarks} from './names.js';
import {sheetBases,parentGroups,referenceMuscles,materialParts} from './reference.js';
import {SoftwareRenderer} from './software.js';
const $=id=>document.getElementById(id);
const base=n=>n.replace(/\.[lr]$/,'');
const side=n=>n.endsWith('.l')?'левая сторона':n.endsWith('.r')?'правая сторона':'';
let mode='skeletal',region='all',view='front',activeTab='model',selection=null,isolate=false,quiz=null,busy=false,request=0,bodySide='all';
// Both anatomical systems share world coordinates. Refit only on the first load
// or when a deliberate region/side change requires it, never on a system switch.
let needsFrame=true;
const caches={},pending={},hidden=new Set(),hiddenMeshes=new Set();
let metadata={},localLandmarks=[],metadataRequest=null;
function loadMetadata(){
 if(!metadataRequest)metadataRequest=Promise.all(['anatomy-metadata','landmarks'].map(async n=>{const r=await fetch('./'+n+'.json');if(!r.ok)throw Error(n);return r.json()})).then(([m,l])=>{metadata=m;localLandmarks=l}).catch(e=>{metadataRequest=null;throw e});
 return metadataRequest;
}
const activeModes=()=>mode==='combined'?['skeletal','muscular']:[mode];
const filterState=()=>({layer:$('layer-select').value,tendons:$('tendons').checked,connective:$('connective').checked,other:$('other-structures').checked});
const canvas=$('canvas'),loading=$('loading');
const scene=new THREE.Scene();
let renderer,software=false;
try{
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65)); renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1;
 canvas.appendChild(renderer.domElement);
}catch(e){software=true;renderer=new SoftwareRenderer();canvas.appendChild(renderer.domElement);}
const camera=new THREE.PerspectiveCamera(36,1,.005,35);
const control=new OrbitControls(camera,renderer.domElement);
control.enableDamping=false;control.enablePan=true;control.minDistance=.05;control.maxDistance=8;control.zoomSpeed=1;control.rotateSpeed=.75;control.enableZoom=true;
scene.add(new THREE.HemisphereLight(0xfff8ec,0x597078,2.4));
const key=new THREE.DirectionalLight(0xfff3db,3);key.position.set(1,2.5,3);scene.add(key);
const fill=new THREE.DirectionalLight(0xbde2ff,1.5);fill.position.set(-2,1,-1.7);scene.add(fill);
const highlight=new THREE.MeshStandardMaterial({color:0xb6f28e,emissive:0x366711,emissiveIntensity:.23,roughness:.7,metalness:0});
const boneMat=new THREE.MeshStandardMaterial({color:0xe9dbc0,roughness:.82,metalness:0});
const cartilageMat=new THREE.MeshStandardMaterial({color:0xb8c1b6,roughness:.75,metalness:0});
const tendonMat=new THREE.MeshStandardMaterial({color:0xc9bbae,roughness:.8,metalness:0});
const redPalette=[0x9a3e34,0xa84b3e,0x953c30,0xb25847,0x8c332b,0x9d4940,0xb14f3d].map(color=>new THREE.MeshStandardMaterial({color,roughness:.78,metalness:0}));
const rend=()=>renderer.render(scene,camera);
let moved=false;control.addEventListener('change',()=>{rend();if(moved&&view!=='free'){view='free';updateView();}});
control.addEventListener('start',()=>{moved=true});control.addEventListener('end',()=>{moved=false});
const draco=new DRACOLoader().setDecoderPath('./').setWorkerLimit(2);
const loader=new GLTFLoader().setDRACOLoader(draco);
const markerGroup=new THREE.Group();scene.add(markerGroup);
const markerMaterial=new THREE.MeshBasicMaterial({color:0xb6f28e,depthTest:false,depthWrite:false});
const markerGeometry=new THREE.SphereGeometry(1,16,12);
function regionMatch(s){return (region==='all'||s.meta.regions.includes(region))&&(bodySide==='all'||s.meta.side==='midline'||s.meta.side===bodySide)}
function passesLayer(s){
 if(s.system==='skeletal')return true;
 const f=filterState(),t=s.meta.type;
 if(t==='muscle')return f.layer==='all'||f.layer===s.meta.layer;
 if(t==='tendon'||t==='aponeurosis')return f.tendons;
 if(['fascia','ligament','connective'].includes(t))return f.connective;
 return f.other;
}
const typeLabels={diagram:'Учебная схема',bone:'Кость',cartilage:'Хрящ',cavity:'Полость',tooth:'Зуб',muscle:'Мышца',tendon:'Сухожилие',aponeurosis:'Апоневроз / сухожильная линия',fascia:'Фасция',ligament:'Связка / удерживатель',bursa:'Синовиальная сумка',sheath:'Влагалище сухожилия',connective:'Соединительная ткань'};
const materialMatch=(mesh,part)=>!part||mesh.userData.hipPart===part||mesh.userData.originalMaterialNames.some(n=>n===part);
const sideLabel=s=>s.meta.side==='left'?'левая сторона':s.meta.side==='right'?'правая сторона':'срединная структура';
function hash(n){let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))|0;return Math.abs(h);}
async function load(m){
 if(caches[m])return caches[m];
 if(pending[m])return pending[m];
 pending[m]=loadModel(m).finally(()=>delete pending[m]);return pending[m];
}
async function loadModel(m){
 const quality=new URLSearchParams(globalThis.location?.search||'').get('quality');
 const suffix=quality==='lite'?'-lite':quality==='study'||(software&&quality!=='full')?'-study':'';
 const gltf=await loader.loadAsync('./'+m+suffix+'.glb',p=>{const progress=loading.querySelector('span');if(p.total&&progress)progress.textContent='Загрузка модели: '+Math.round(p.loaded/p.total*100)+'%';});
 const root=gltf.scene;root.updateMatrixWorld(true);
 let nodes=[];root.traverse(o=>{if(o.userData?.za_name)nodes.push(o)});
 // Preserve each object's world transform, so hiding a parent does not hide a different structure.
 const group=new THREE.Group();
 for(const o of nodes){group.attach(o)}
 group.updateMatrixWorld(true);
 let structures=[];
 for(const node of nodes){
  const name=node.userData.za_name;
  let meshes=[];
  node.traverse(o=>{if(o.isMesh){meshes.push(o);}});
  if(!meshes.length)continue;
  const bbox=new THREE.Box3().setFromObject(node);
  if(bbox.isEmpty())continue;
  const meta=metadata[name];if(!meta)throw Error('Missing anatomy metadata: '+name);
  const wrapper=new THREE.Group();group.add(wrapper);wrapper.attach(node);
  const entry={name,base:base(name),label:meta.russian||ruName(name),node:wrapper,meshes,bbox,meta,system:m};
  for(const mesh of meshes){
   const om=Array.isArray(mesh.material)?mesh.material:[mesh.material];
   mesh.userData.originalMaterialNames=om.map(mat=>mat.name);
   const mats=om.map(mat=>m==='skeletal'?(/Cartilage|Suture/i.test(mat.name)?cartilageMat:boneMat):(meta.type!=='muscle'||/Tendon|Ligament|Fascia|Cartilage/i.test(mat.name)?tendonMat:redPalette[hash(base(name))%redPalette.length]));
   mesh.material=Array.isArray(mesh.material)?mats:mats[0];mesh.userData.anatomy=entry;mesh.userData.defaultMaterial=mesh.material;
  }
  if(entry.base==='Hip bone'){
   const pieces=meshes.filter(mesh=>materialMatch(mesh,'Bone-1'));
   if(pieces.length===3)pieces.forEach((mesh,i)=>mesh.userData.hipPart=['Pubis','Ilium','Ischium'][i]);
  }
  structures.push(entry);
 }
 if(m==='muscular')knee(group,structures);
 caches[m]={group,structures};return caches[m];
}
function items(){return activeModes().flatMap(m=>caches[m]?.structures||[]).filter(regionMatch)}
function entryIncluded(s){return regionMatch(s)&&!hidden.has(s.name)&&(!isolate||selection?.matches.includes(s))&&(passesLayer(s)||Boolean(selection?.matches.includes(s)))}
function entryVisible(s){return entryIncluded(s)&&s.meshes.some(mesh=>mesh.visible)}
function visibleItems(){return items().filter(entryVisible)}
const opacityCache=new Map();
function materialOpacity(mat,alpha){
 if(alpha===1)return mat;
 const key=mat.uuid+':'+alpha;
 if(!opacityCache.has(key)){const copy=mat.clone();copy.opacity=alpha;copy.transparent=true;copy.depthWrite=false;opacityCache.set(key,copy)}
 return opacityCache.get(key)
}
function clearMarkers(){for(const m of markerGroup.children)if(m.userData.patch)m.geometry.dispose();markerGroup.clear()}
function updateMarkers(){
 clearMarkers();
 if(!selection?.marker)return;
 for(const s of selection.matches){const a=selection.marker.anchors[s.name];if(!a||!s.node.visible)continue;
  const surface=patch(s,selection.marker);
  if(surface){markerGroup.add(surface);continue}
  if(selection.marker.zone&&selection.matches.length>2)continue;
  const marker=new THREE.Mesh(markerGeometry,markerMaterial);marker.position.fromArray(a);marker.renderOrder=1000;marker.scale.setScalar(Math.max(.004,Math.min(.006,s.bbox.getSize(new THREE.Vector3()).length()*.012)));markerGroup.add(marker);
 }
}
function updateVisual(){
 const chosen=new Set(selection?.matches||[]);
 for(const m of activeModes())for(const s of caches[m]?.structures||[]){
  s.node.visible=entryIncluded(s);
  for(const mesh of s.meshes){
   const partSelected=chosen.has(s)&&materialMatch(mesh,selection?.part);
   const bakedTendon=s.meta.type==='muscle'&&mesh.userData.originalMaterialNames.every(n=>n==='Tendon');
   mesh.visible=!hiddenMeshes.has(mesh)&&(!isolate||!selection?.part||partSelected)&&(!bakedTendon||filterState().tendons||partSelected);
   const alpha=mode==='combined'?Number($(m==='skeletal'?'bone-opacity':'muscle-opacity').value)/100:1;
   const mats=Array.isArray(mesh.userData.defaultMaterial)?mesh.userData.defaultMaterial:[mesh.userData.defaultMaterial];
   const changed=mats.map((mat,i)=>partSelected&&!selection?.marker&&(!selection.part||mesh.userData.hipPart===selection.part||mesh.userData.originalMaterialNames[i]===selection.part)?highlight:materialOpacity(mat,alpha));
   mesh.material=Array.isArray(mesh.userData.defaultMaterial)?changed:changed[0];
  }
  s.node.visible=s.node.visible&&s.meshes.some(mesh=>mesh.visible);
 }
 updateMarkers();rend();$('restore-row').classList.toggle('hidden',!activeModes().some(m=>(caches[m]?.structures||[]).some(x=>hidden.has(x.name)||x.meshes.some(mesh=>hiddenMeshes.has(mesh)))));
 $('isolate').classList.toggle('on',isolate);$('isolate').textContent=isolate?'Показать всё':'Изолировать';
}
function updateView(){
 document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));
}
function bounds(arr){const b=new THREE.Box3();for(const s of arr)b.union(s.bbox);return b}
function frame(arr,angle=view==='free'?'front':view,margin=1.2){
 const b=bounds(arr);if(b.isEmpty())return;
 const size=b.getSize(new THREE.Vector3());const center=b.getCenter(new THREE.Vector3());
 if(margin===1.2)margin=canvas.clientHeight<500?1.55:1.38; center.y-=size.y*.035;
 const width=['side','right'].includes(angle)?size.z:angle==='quarter'?Math.hypot(size.x,size.z):size.x;
 const fitHeight=(size.y*.5)/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
 const fitWidth=(width*.5)/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(camera.aspect,.3));
 const distance=Math.max(fitWidth,fitHeight,.025)*margin+Math.max(size.z,size.x*.3)*.2;
 const dir=angle==='back'?new THREE.Vector3(0,0,-1):angle==='side'?new THREE.Vector3(1,0,0):angle==='right'?new THREE.Vector3(-1,0,0):angle==='quarter'?new THREE.Vector3(1,0,1).normalize():new THREE.Vector3(0,0,1);
 control.target.copy(center);camera.position.copy(center).addScaledVector(dir,distance);
 camera.near=Math.max(.001,distance/1000);camera.far=20;camera.updateProjectionMatrix();control.minDistance=Math.max(.02,Math.min(distance*.15,.1));control.update();view=angle;needsFrame=false;updateView();rend();
}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);rend();}
new ResizeObserver(resize).observe(canvas);
window.addEventListener('resize',resize);
function clearSelection(){selection=null;isolate=false;updateVisual();renderDetail();renderList();}
function select(matches,title=null,detail=null,marker=null,part=null){
 if(!matches.length)return;
 selection={matches,title:title||matches[0].label,detail,marker,part};isolate=false;
 matches.forEach(s=>{hidden.delete(s.name);s.meshes.filter(mesh=>materialMatch(mesh,part)).forEach(mesh=>hiddenMeshes.delete(mesh))});updateVisual();renderDetail();renderList();
 if(marker){isolate=true;updateVisual();focusMarker();renderDetail();}
 else if(part&&part!=='Tendon'){
 if(mode==='combined'){isolate=true;updateVisual()}
 frame(matches,part==='Ischium'?'back':'front',1.25);
 }
 else if(matches[0].meta.type==='diagram')frame(matches,'quarter',2);

}
function focusMarker(){
 if(!selection?.marker)return;
 const points=selection.matches.map(s=>selection.marker.anchors[s.name]).filter(Boolean).map(a=>new THREE.Vector3(...a));if(!points.length)return;
 const bbox=new THREE.Box3().setFromPoints(points);for(const mesh of markerGroup.children)bbox.expandByObject(mesh);bbox.expandByScalar(.036);
 const a=selection.marker.view==='side'&&bodySide==='right'?'right':selection.marker.view;frame([{bbox}],a,1.8);
}
function renderDetail(){
 $('clear').classList.toggle('hidden',!selection);$('actions').classList.toggle('hidden',!selection);
 $('detail-kicker').textContent=selection?(selection.marker?.zone?'УЧЕБНАЯ ОБЛАСТЬ':selection.marker?'КОСТНЫЙ ОРИЕНТИР':selection.part&&selection.part!=='Tendon'?'ЧАСТЬ ТАЗОВОЙ КОСТИ':selection.part?'СУХОЖИЛЬНАЯ ЧАСТЬ':typeLabels[selection.matches[0].meta.type]?.toUpperCase()||'СТРУКТУРА'):'ИЗУЧЕНИЕ';
 $('selected-title').textContent=selection?.title||'Выбери структуру';
 $('hide').textContent=selection?.marker?'Скрыть основу':selection?.part?'Скрыть часть':'Скрыть';
 const one=selection?.matches.length===1;
 $('selected-desc').textContent=selection?(selection.detail||(one?sideLabel(selection.matches[0]):'Выделены соответствующие структуры')||'Структура выделена на модели.')+(selection.marker?(markerGroup.children.some(m=>m.userData.patch)?' Зелёным показана примерная область. Границы условны.':' Точка обозначает ориентир и видна сквозь модель.'):selection.matches[0].meta.type==='diagram'?' Условная схема поднадколенникового жирового тела (тела Гоффа). Форма и положение приблизительны. Для сравнения с костями выбери «Вместе».':''):'Нажми на структуру модели или найди её в списке ниже.';
 if(selection&&!selection.marker&&selection.matches[0].base==='Hip bone'){
  const related=pelvis(selection.matches).filter(g=>!selection.part||selection.part===g.part);
  const links=document.createElement('div');links.className='hip-links';
  for(const g of related){
   const b=document.createElement('button');b.textContent=g.name;
   b.onclick=()=>select(g.items,g.name,g.desc,null,g.part);links.append(b);
  }
  if(selection.part){
   const ids={Pubis:[3,4,5],Ischium:[6,7,8],Ilium:[28,29]}[selection.part];
   for(const i of ids){const marker=localLandmarks.find(x=>x.name===landmarks[i-1][0]);if(!marker)continue;
    const b=document.createElement('button');b.textContent=i+' · '+marker.name.split(' лобковой')[0].split(' седалищной')[0].split(' подвздошной')[0];b.onclick=()=>select(selection.matches,marker.name,marker.desc,marker);links.append(b)}
  }
  $('selected-desc').append(links)
 }

}
function groups(arr){
 let map=new Map();
 for(const s of arr){if(!map.has(s.base))map.set(s.base,{name:s.label,base:s.base,items:[]});map.get(s.base).items.push(s)}
 return Array.from(map.values());
}
function groupParents(arr){return parentGroups.map(([name,parent])=>({name,base:'group:'+parent,items:arr.filter(s=>s.meta.parent===parent)})).filter(g=>g.items.length)}
function partGroups(arr){return materialParts.map(p=>({name:p.name,base:'part:'+p.name,items:arr.filter(s=>p.bases.includes(s.base)&&s.meshes.some(m=>materialMatch(m,p.material))),desc:p.desc,part:p.material})).filter(g=>g.items.length)}
function referenceGroups(){
 const arr=items(),sk=arr.filter(s=>s.system==='skeletal'),mu=arr.filter(s=>s.system==='muscular');
 let result=[];
 if(activeModes().includes('muscular')){
  result.push(...groups(mu.filter(s=>referenceMuscles.has(s.base)||s.meta.parent)),...groupParents(mu),...partGroups(mu));
  result.push(...groups(mu.filter(s=>s.meta.type==='diagram'||s.base.includes('thoracolumbar fascia'))));
 }
 if(activeModes().includes('skeletal')){
  const markers=new Map(localLandmarks.map(x=>[x.name,x]));
  for(const [list,numbered] of [[landmarks,true],[armLandmarks,false]]){
   for(let i=0;i<list.length;i++){
    const [name,pattern,desc]=list[i],marker=markers.get(name);let group=sk.filter(s=>new RegExp(pattern,'i').test(s.base));
    if(marker)group=group.filter(s=>marker.anchors[s.name]);
    if(group.length)result.push({name,base:'reference:'+name,items:group,desc:marker?.desc||desc,marker,num:numbered?i+1:null});
   }
  }
  for(const marker of localLandmarks){if(result.some(g=>g.name===marker.name))continue;const group=sk.filter(s=>marker.anchors[s.name]);if(group.length)result.push({name:marker.name,base:'marker:'+marker.name,items:group,desc:marker.desc,marker})}
  result.push(...groups(sk));
 }
 result.unshift(...pelvis(arr),...zones(arr),...sets(arr));result.push(...groups(mu));
 const byName=new Map();for(const g of result)if(!byName.has(g.name))byName.set(g.name,g);return [...byName.values()]
}
const otherLabels=new Map();
for(const id of Object.keys(pages))for(const [key,alias] of entries(id))if(alias)otherLabels.set(key,[...(otherLabels.get(key)||[]),alias]);
function fullCatalog(){
 const all=items(),g=[...groups(all),...groupParents(all),...partGroups(all),...zones(all),...pelvis(all),...sets(all)];
 for(const x of referenceGroups())if(x.marker&&!x.marker.zone&&!g.some(y=>y.name===x.name))g.push(x);
 return g;
}
function renderList(){
 const list=$('list');list.replaceChildren();const sheet=activeTab==='ref'?$('sheet').value:'';
 let g=activeTab==='ref'?referenceGroups():fullCatalog();
 const query=$('search').value.toLowerCase().trim();
 if(sheet)g=forPage(g,sheet);
 if(query&&!sheet)g=[...new Map([...g,...referenceGroups()].map(x=>[x.name,x])).values()];
 const norm=s=>String(s||'').toLowerCase().replaceAll('ё','е');
 if(query)g=g.filter(x=>[x.name,x.base,x.alias,...(otherLabels.get(x.name)||[]),...(otherLabels.get(x.base)||[]),...x.items.flatMap(s=>[s.label,s.base,...s.meta.synonyms])].some(s=>norm(s).includes(norm(query))));
 if(!sheet&&(activeTab==='model'||mode!=='skeletal'))g.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 $('list-meta').textContent=g.length+' названий'+(activeTab==='ref'?' · по учебным листам и ориентирам':'')+' · '+visibleItems().length+' видимых объектов';
 if(!g.length){const p=document.createElement('p');p.className='empty';p.textContent=busy?'Загрузка структур…':'Нет совпадений. Попробуй другое название или область.';list.append(p);if(!busy&&query&&(sheet||region!=='all'||mode!=='combined'||bodySide!=='all')){const btn=document.createElement('button');btn.className='zone-link';btn.textContent='Искать по всему телу · кости и мышцы';btn.onclick=async()=>{bodySide=$('side-select').value='all';changeRegion('all');changeTab('model');await switchMode('combined')};list.append(btn)}return}
 const frag=document.createDocumentFragment();
 for(const x of g){
  const b=document.createElement('button');b.setAttribute('role','listitem');
  const chosen=selection&&(selection.title===x.name||(!selection.marker&&!selection.part&&selection.matches[0]?.base===x.base));
  if(chosen)b.classList.add('active');
  if(x.num&&activeTab==='ref'&&(!sheet||sheet==='leg')){const t=document.createElement('span');t.className='num';t.textContent=x.num; b.append(t)}
  const n=document.createElement('span');n.className='name';n.textContent=x.name;
  if(x.alias){const alt=document.createElement('span');alt.className='status';alt.textContent=x.alias;n.append(alt)}
  if(x.marker||x.part||x.missing||x.items.every(s=>!entryVisible(s))){const st=document.createElement('span');st.className='status';st.textContent=x.missing?x.desc:x.marker&&hasMask(x.name)?'Примерные границы':x.marker?'Костный ориентир':x.part?'Часть геометрии': 'Скрыта слоем или вручную';n.append(st);}
  if(x.missing){b.disabled=true;b.classList.add('unavailable');}
  const c=document.createElement('span');c.className='chev';c.textContent='›';b.append(n,c);
  b.addEventListener('click',()=>{const scroll=list.scrollTop;select(x.items,x.name,x.desc,x.marker,x.part);
  if(sheet&&!x.marker&&!x.part&&x.items[0].meta.type!=='diagram'){
   isolate=true;updateVisual();frame(x.items,({'52':'back','29':'back','74':'side','75':'right'})[sheet]||'front',1.45);renderList();
  }
  list.scrollTop=scroll;if(window.matchMedia('(max-width:760px)').matches)$('viewer').scrollIntoView({behavior:'smooth',block:'start'});});frag.append(b);
 }
 list.append(frag);
}
function changeTab(tab){activeTab=tab;$('sheet').classList.toggle('hidden',tab!=='ref');$('all-tab').classList.toggle('active',tab==='model');$('ref-tab').classList.toggle('active',tab==='ref');renderList()}
async function switchMode(m){
 $('sheet').value='';const token=++request;mode=m;busy=true;selection=null;isolate=false;stopQuiz();clearMarkers();
 for(const [id,value] of [['bones','skeletal'],['muscles','muscular'],['combined','combined']]){$(id).classList.toggle('active',m===value);$(id).setAttribute('aria-pressed',String(m===value))}
 $('muscle-options').classList.toggle('hidden',m==='skeletal');$('opacity-options').classList.toggle('hidden',m!=='combined');
 Object.values(caches).forEach(c=>scene.remove(c.group));
 loading.classList.remove('hidden');loading.innerHTML='<div class="spinner"></div><strong>Загружаем 3D-модель…</strong><span>Первое открытие может занять несколько секунд</span>';
 renderDetail();renderList();
 try{await loadMetadata();if(token!==request)return;const cs=await Promise.all(activeModes().map(load));if(token!==request)return;cs.forEach(c=>scene.add(c.group));busy=false;updateVisual();resize();if(needsFrame)frame(visibleItems());else updateView();renderList();loading.classList.add('hidden')}
 catch(e){if(token!==request)return;console.error(e);busy=false;loading.innerHTML='<strong>Модель не загрузилась</strong><span>Проверь подключение и попробуй снова.</span><button id="retry">Повторить</button>';$('retry').style.cssText='padding:12px;border:1px solid #789;background:#345;border-radius:8px';$('retry').onclick=()=>switchMode(m);}
}
function changeRegion(r){
 $('sheet').value='';if(region!==r)needsFrame=true;region=r;document.querySelectorAll('[data-region]').forEach(b=>b.classList.toggle('active',b.dataset.region===r));
 stopQuiz();clearSelection();if(!busy){frame(visibleItems());}renderList();
}
$('bones').onclick=()=>{if(mode!=='skeletal'||busy)switchMode('skeletal')};$('muscles').onclick=()=>{if(mode!=='muscular'||busy)switchMode('muscular')};
$('combined').onclick=()=>{if(mode!=='combined'||busy)switchMode('combined')};
$('side-select').onchange=()=>{bodySide=$('side-select').value;needsFrame=true;stopQuiz();clearSelection();if(!busy)frame(visibleItems())};
for(const id of ['layer-select','tendons','connective','other-structures'])$(id).onchange=()=>{stopQuiz();clearSelection()};
for(const id of ['bone-opacity','muscle-opacity'])$(id).oninput=()=>updateVisual();

document.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>changeRegion(b.dataset.region));
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(!busy)frame(visibleItems(),b.dataset.view)});
$('reset').onclick=()=>frame(visibleItems(),'front');$('clear').onclick=clearSelection;
$('zoomIn').onclick=()=>{camera.position.lerp(control.target,.23);control.update();rend()};
$('zoomOut').onclick=()=>{camera.position.copy(control.target.clone().add(camera.position.clone().sub(control.target).multiplyScalar(1.3)));control.update();rend()};
$('focus').onclick=()=>{if(selection?.marker)focusMarker();else if(selection)frame(selection.matches,view==='free'?'front':view,1.65)};
$('isolate').onclick=()=>{isolate=!isolate;updateVisual();if(isolate&&selection.marker)focusMarker();else if(isolate)frame(selection.matches,view==='free'?'front':view,1.45);else frame(visibleItems());};
$('hide').onclick=()=>{if(!selection)return;stopQuiz();selection.matches.forEach(s=>{if(selection.part)s.meshes.filter(mesh=>materialMatch(mesh,selection.part)).forEach(mesh=>hiddenMeshes.add(mesh));else hidden.add(s.name)});clearSelection()};
$('restore').onclick=()=>{stopQuiz();activeModes().forEach(m=>(caches[m]?.structures||[]).forEach(s=>{hidden.delete(s.name);s.meshes.forEach(mesh=>hiddenMeshes.delete(mesh))}));clearSelection();frame(visibleItems())};
$('sheet').onchange=async()=>{
 const id=$('sheet').value;$('search').value='';$('list').scrollTop=0;
 if(!id){bodySide=$('side-select').value='all';changeRegion('all');frame(visibleItems(),'front');return}
 $('sheet').disabled=true;
 try{
 bodySide=$('side-select').value=['74','75'].includes(id)?'left':'all';
 changeRegion('all');await switchMode(['14','leg'].includes(id)?'skeletal':'combined');
 $('sheet').value=id;renderList();
 const matches=forPage(referenceGroups(),id).flatMap(g=>g.items);
 if(matches.length)frame(matches,({'52':'back','29':'back','74':'side','75':'right'})[id]||'front',1.32);
 }finally{$('sheet').disabled=false}
};
$('search').oninput=renderList;$('all-tab').onclick=()=>changeTab('model');$('ref-tab').onclick=()=>changeTab('ref');
$('about').onclick=()=>{$('about-dialog').showModal()};$('close-about').onclick=()=>{$('about-dialog').close()};
let start=null,pointers=new Set();const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1)start={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()};else start=null});
renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);start=null});
renderer.domElement.addEventListener('pointerup',e=>{
 pointers.delete(e.pointerId);if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>8||performance.now()-start.time>550||busy){start=null;return}start=null;
 const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);raycaster.setFromCamera(ndc,camera);
 const candidates=visibleItems().flatMap(s=>s.meshes.filter(m=>m.visible));const hit=raycaster.intersectObjects(candidates,false)[0];if(hit){const e=hit.object.userData.anatomy;if(quiz)answerQuiz(e);else {
 const opts=[...zones([e]),...localLandmarks.filter(x=>['Ость лопатки','Шейка бедренной кости','Большой вертел бедренной кости'].includes(x.name)&&x.anchors[e.name]).map(x=>({...x,items:[e],marker:x}))];const piece=pelvis([e]).find(o=>o.part&&o.part===hit.object.userData.hipPart);if(piece)select([e],piece.name,piece.desc,null,piece.part);else select([e]);
 if(opts.length){const el=$('selected-desc');for(const opt of opts){const btn=document.createElement('button');btn.className='zone-link';btn.textContent=opt.name;btn.onclick=()=>select(opt.items,opt.name,opt.desc,opt.marker,opt.part);el.append(btn)}}
 }}
});
function quizCandidates(){
 let g=groups(visibleItems().filter(s=>s.label!==s.base&&(s.meta.type==='bone'||s.meta.type==='muscle')));
 if(mode==='skeletal'||mode==='combined')g=g.filter(x=>!/phalanx|metacarpal|metatarsal|rib|Vertebra|cartilage|tooth|molar|incisor|canine|sinus|cells|stapes|incus|malleus/i.test(x.base));
 else g=g.filter(x=>/acromial part of deltoid|long head of biceps brachii|long head of triceps brachii|brachioradialis|descending part of trapezius|latissimus|sternocostal head|rectus abdominis|external abdominal oblique|gluteus maximus|rectus femoris|vastus lateralis|vastus medialis|sartorius|tibialis anterior|medial head of gastrocnemius|long head of biceps femoris|frontalis|temporalis|orbicularis oris|sternocleidomastoid/i.test(x.base));
 return g;
}
function startQuiz(){clearSelection();const g=quizCandidates();if(!g.length){stopQuiz();return}quiz={pool:g.sort(()=>Math.random()-.5),index:0,correct:0,done:false};$('quiz').classList.remove('hidden');$('list-controls').classList.add('hidden');$('quiz-toggle').textContent='Выйти';showQuestion()}
function stopQuiz(){quiz=null;$('quiz-overlay').classList.add('hidden');$('quiz').classList.add('hidden');$('list-controls').classList.remove('hidden');$('quiz-toggle').textContent='Самопроверка';}
function showQuestion(){
 if(!quiz)return;clearSelection();quiz.done=false;
 if(quiz.index>=quiz.pool.length){$('quiz-overlay').classList.add('hidden');$('quiz-count').textContent='Тренировка завершена';$('question').textContent='Результат: '+quiz.correct+' / '+quiz.pool.length;$('feedback').textContent='Можно начать ещё раз.';$('hint').disabled=true;$('next').textContent='Начать заново';return}
 $('hint').disabled=false;$('next').textContent='Следующая';const target=quiz.pool[quiz.index];$('quiz-overlay').textContent='Найди: '+target.name;$('quiz-overlay').classList.remove('hidden');$('question').textContent=target.name;$('quiz-count').textContent=(quiz.index+1)+' / '+quiz.pool.length+' · Верно: '+quiz.correct;$('feedback').textContent='';$('feedback').className='';
}
function answerQuiz(s){if(!quiz||quiz.done||quiz.index>=quiz.pool.length)return;const q=quiz.pool[quiz.index];
 if(s.base===q.base){quiz.done=true;quiz.correct++;$('quiz-overlay').textContent='Верно! '+q.name;$('feedback').textContent='Верно!';$('feedback').className='good';select([s]);$('hint').disabled=true}
 else{$('feedback').textContent='Это: '+s.label+'. Попробуй ещё раз.';$('feedback').className='bad'}
}
$('quiz-toggle').onclick=()=>{if(quiz){stopQuiz();clearSelection()}else startQuiz()};$('quiz-close').onclick=()=>{stopQuiz();clearSelection()};
$('hint').onclick=()=>{if(!quiz||quiz.done||quiz.index>=quiz.pool.length)return;quiz.done=true;const q=quiz.pool[quiz.index];select(q.items,q.name);isolate=true;updateVisual();frame(q.items,view==='free'?'front':view,1.45);$('quiz-overlay').textContent='Ответ: '+q.name;$('feedback').textContent='Ответ выделен на модели.';$('feedback').className='';$('hint').disabled=true};
$('next').onclick=()=>{if(!quiz)return;if(quiz.index>=quiz.pool.length){startQuiz();return}quiz.index++;showQuestion()};
resize();
function getViewState(){return {position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),target:control.target.toArray(),fov:camera.fov,near:camera.near,far:camera.far,view,region,side:bodySide}}
export const ready=switchMode('skeletal');
export {items,visibleItems,frame,select,clearSelection,changeRegion,switchMode,updateVisual,referenceGroups,renderList,getViewState};

