import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
import {GLTFLoader} from './GLTFLoader.js';
import {DRACOLoader} from './DRACOLoader.js';
import {ruName,names,landmarks,armLandmarks} from './names.js';
import {SoftwareRenderer} from './software.js';
const $=id=>document.getElementById(id);
const base=n=>n.replace(/\.[lr]$/,'');
const side=n=>n.endsWith('.l')?'левая сторона':n.endsWith('.r')?'правая сторона':'';
const labelFor={all:'Всё тело',head:'Голова и шея',torso:'Торс',arm:'Руки',leg:'Ноги и таз'};
const viewFor={front:'спереди',back:'сзади',side:'сбоку',free:'свободный вид'};
let mode='skeletal',region='all',view='front',activeTab='model',selection=null,isolate=false,quiz=null,lexicon={},busy=false,request=0;
const caches={}, hidden={skeletal:new Set(),muscular:new Set()};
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
fetch('lexicon.json').then(r=>r.json()).then(j=>{lexicon=j;if(!busy){renderList();if(selection)renderDetail()}}).catch(()=>{});
function anatomyRegion(name,center){
 let n=base(name).toLowerCase();
 if(/hip bone|sacrum|coccyx|femur|tibia|fibula|patella|calcaneus|talus|metatarsal|cuneiform|navicular bone|cuboid bone|foot|plantar|hallucis|glute|iliacus|psoas|piriform|obturator|gemellus|sartorius|gracilis|adductor (magnus|longus|brevis|minimus)|pectineus|vastus|femoris|gastrocnemius|soleus|plantaris|popliteus|fibularis|leg|calcaneal|iliotibial|tensor fasciae|quadratus plantae|extensor digitorum (longus|brevis)|flexor digitorum (longus|brevis)/.test(n)) return 'leg';
 if(/humerus|radius|ulna|clavicle|scapula|metacarpal|trapezium bone|trapezoid bone|capitate bone|hamate bone|lunate bone|pisiform bone|scaphoid bone|triquetrum bone|hand|brachi|deltoid|anconeus|supinator|pronator|carpi|pollicis|digitorum|digiti minimi|extensor indicis|palmaris|infraspinatus|supraspinatus|subscapularis|teres (major|minor)/.test(n))return 'arm';
 if(center.y>1.45||/capitis|colli|thyro|hyoid|arytenoid|scalenus|cervical|platysma|sternocleidomastoid|vertebra c|atlas|axis/.test(n))return 'head';
 if(center.y<.90&&Math.abs(center.x)<.17)return 'leg';
 if(Math.abs(center.x)>.19)return 'arm';
 return 'torso';
}
function properStructure(n){
 // The upstream muscular system includes bags, fascial sheaths and ligaments.
 return !/bursa|fascia(?!e latae)|intermuscular septum|retinaculum|sheath|ligament|iliopectineal arch|tarsus|trochlea|tendinous arch|common tendinous ring/i.test(n);
}
function getLatin(name){return lexicon[name]?.la||lexicon[base(name)]?.la||''}
function hash(n){let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))|0;return Math.abs(h);}
async function load(m){
 if(caches[m])return caches[m];
 const filename=m+(software?"-lite":"")+".glb"; const count={"muscular.glb":10,"muscular-lite.glb":3,"skeletal.glb":4,"skeletal-lite.glb":2}[filename]; let done=0; const chunks=await Promise.all(Array.from({length:count},async(_,i)=>{const res=await fetch("./"+filename+"."+i);if(!res.ok) throw Error(filename);const chunk=await res.arrayBuffer();loading.querySelector("span").textContent="Загрузка модели: "+Math.round(++done/count*100)+"%";return chunk}));const gltf=await loader.parseAsync(await new Blob(chunks).arrayBuffer(),"./");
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
  const reg=anatomyRegion(name,bbox.getCenter(new THREE.Vector3()));
  const entry={name,base:base(name),label:ruName(name),node,meshes,bbox,reg,enabled:m==='skeletal'||properStructure(name)};
  for(const mesh of meshes){
   const om=Array.isArray(mesh.material)?mesh.material:[mesh.material];
   const mats=om.map(mat=>m==='skeletal'?(/Cartilage|Suture/i.test(mat.name)?cartilageMat:boneMat):(/Tendon|Ligament|Fascia|Cartilage/i.test(mat.name)?tendonMat:redPalette[hash(base(name))%redPalette.length]));
   mesh.material=Array.isArray(mesh.material)?mats:mats[0];mesh.userData.anatomy=entry;mesh.userData.defaultMaterial=mesh.material;
  }
  structures.push(entry);
 }
 caches[m]={group,structures};return caches[m];
}
function items(){return (caches[mode]?.structures||[]).filter(s=>s.enabled&&(region==='all'||s.reg===region))}
function visibleItems(){return items().filter(s=>!hidden[mode].has(s.name)&&(!isolate||selection?.matches.includes(s)))}
function updateVisual(){
 const c=caches[mode];if(!c)return;
 const chosen=new Set(selection?.matches||[]);
 for(const s of c.structures){
  s.node.visible=s.enabled&&(region==='all'||s.reg===region)&&!hidden[mode].has(s.name)&&(!isolate||chosen.has(s));
  for(const mesh of s.meshes){if(selection&&chosen.has(s)){mesh.material=Array.isArray(mesh.userData.defaultMaterial)?mesh.userData.defaultMaterial.map(()=>highlight):highlight}else mesh.material=mesh.userData.defaultMaterial;}
 }
 rend();$('restore-row').classList.toggle('hidden',!hidden[mode].size);
 $('isolate').classList.toggle('on',isolate);$('isolate').textContent=isolate?'Показать всё':'Изолировать';
}
function updateView(){
 $('view-label').textContent=labelFor[region]+' · '+viewFor[view];document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));
}
function bounds(arr){const b=new THREE.Box3();for(const s of arr)b.union(s.bbox);return b}
function frame(arr,angle=view==='free'?'front':view,margin=1.2){
 const b=bounds(arr);if(b.isEmpty())return;
 const size=b.getSize(new THREE.Vector3());const center=b.getCenter(new THREE.Vector3());
 if(margin===1.2)margin=canvas.clientHeight<500?1.55:1.38; center.y-=size.y*.035;
 const width=angle==='side'?size.z:size.x;
 const fitHeight=(size.y*.5)/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
 const fitWidth=(width*.5)/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(camera.aspect,.3));
 const distance=Math.max(fitWidth,fitHeight,.025)*margin+Math.max(size.z,size.x*.3)*.2;
 const dir=angle==='back'?new THREE.Vector3(0,0,-1):angle==='side'?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1);
 control.target.copy(center);camera.position.copy(center).addScaledVector(dir,distance);
 camera.near=Math.max(.001,distance/1000);camera.far=20;camera.updateProjectionMatrix();control.minDistance=Math.max(.02,Math.min(distance*.15,.1));control.update();view=angle;updateView();rend();
}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);rend();}
new ResizeObserver(resize).observe(canvas);
window.addEventListener('resize',resize);
function clearSelection(){selection=null;isolate=false;updateVisual();renderDetail();renderList();}
function select(matches,title=null,detail=null,landmark=false){
 if(!matches.length)return;
 selection={matches,title:title||matches[0].label,detail,landmark};isolate=false;
 matches.forEach(s=>hidden[mode].delete(s.name));updateVisual();renderDetail();renderList();
}
function renderDetail(){
 $('clear').classList.toggle('hidden',!selection);$('actions').classList.toggle('hidden',!selection);
 $('detail-kicker').textContent=selection?(selection.landmark?'КОСТНЫЙ ОРИЕНТИР':mode==='skeletal'?'КОСТНАЯ СИСТЕМА':'МЫШЕЧНАЯ СИСТЕМА'):'ИЗУЧЕНИЕ';
 $('selected-title').textContent=selection?.title||'Выбери структуру';
 const latin=selection&&!selection.landmark?getLatin(selection.matches[0].name):'';
 $('selected-latin').textContent=latin;$('selected-latin').classList.toggle('hidden',!latin);
 const one=selection?.matches.length===1;
 $('selected-desc').textContent=selection?(selection.detail||[one?side(selection.matches[0].name):'Выделены соответствующие структуры',!latin&&selection.matches[0].label!==selection.matches[0].base?selection.matches[0].base:''].filter(Boolean).join(' · ')||'Структура выделена на модели.')+(selection.landmark?' Подсвечена соответствующая кость целиком.':''):'Нажми на '+(mode==='skeletal'?'кость':'мышцу')+' на модели или найди её в списке ниже.';
}
const refMuscles=/deltoid|trapezius|pectoralis major|pectoralis minor|biceps|triceps|brachialis|brachioradialis|anconeus|pronator teres|carpi|palmaris|infraspinatus|teres|latissimus|serratus anterior|abdominal oblique|rectus abdominis|transversus abdominis|iliocostalis|gluteus|tensor fasciae|iliotibial|rectus femoris|vastus|semitendinosus|semimembranosus|gastrocnemius|soleus|fibularis|tibialis|extensor digitorum|extensor hallucis|flexor digitorum|calcaneal|sartorius|pectineus|adductor longus|gracilis|iliacus|psoas|abductor digiti minimi|abductor hallucis|frontalis|occipitalis|orbicularis|temporalis|nasalis|procerus|zygomaticus|masseter|mentalis|sternocleidomastoid|digastric|scalenus|levator labii|depressor anguli|rhomboid/i;
function groups(arr){
 let map=new Map();
 for(const s of arr){if(!map.has(s.base))map.set(s.base,{name:s.label,base:s.base,items:[]});map.get(s.base).items.push(s)}
 return Array.from(map.values());
}
function referenceGroups(){
 if(mode==='muscular')return groups(items().filter(s=>refMuscles.test(s.base)));
 let result=[];if(region==='all'||region==='leg')for(let i=0;i<landmarks.length;i++){let [name,pattern,desc]=landmarks[i];result.push({name,base:pattern,items:items().filter(s=>new RegExp(pattern,'i').test(s.base)),desc,landmark:true,num:i+1})}
 if(region==='all'||region==='arm')for(let i=0;i<armLandmarks.length;i++){let [name,pattern,desc]=armLandmarks[i];result.push({name,base:pattern,items:items().filter(s=>new RegExp(pattern,'i').test(s.base)),desc,landmark:true})}
 if(region==='head'||region==='torso')return groups(items().filter(s=>s.label!==s.base));
 return result.filter(g=>g.items.length);
}
function renderList(){
 const list=$('list');list.replaceChildren();let g=activeTab==='ref'?referenceGroups():groups(items());
 const query=$('search').value.toLowerCase().trim();
 if(query)g=g.filter(x=>[x.name,x.base,getLatin(x.items[0]?.name||'')].some(s=>s.toLowerCase().includes(query)));
 if(activeTab==='model'||mode==='muscular')g.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 $('list-meta').textContent=activeTab==='ref'&&mode==='skeletal'?'Ориентиры из учебных материалов · подсвечивается вся кость':g.length+' названий'+(activeTab==='ref'?' · по учебным листам':'');
 if(!g.length){const p=document.createElement('p');p.className='empty';p.textContent=busy?'Загрузка структур…':'Нет совпадений. Попробуй другое название или область.';list.append(p);return}
 const frag=document.createDocumentFragment();
 for(const x of g){
  const b=document.createElement('button');b.setAttribute('role','listitem');
  const chosen=selection&&(selection.title===x.name||(!selection.landmark&&selection.matches[0]?.base===x.base));
  if(chosen)b.classList.add('active');
  if(x.num){const t=document.createElement('span');t.className='num';t.textContent=x.num; b.append(t)}
  const n=document.createElement('span');n.className='name';n.textContent=x.name;
  if(!x.landmark){const e=document.createElement('span');e.className='eng';e.textContent=getLatin(x.items[0]?.name||'')|| (x.name!==x.base?x.base:'');if(e.textContent)n.append(e)}
  const c=document.createElement('span');c.className='chev';c.textContent='›';b.append(n,c);
  b.addEventListener('click',()=>{const scroll=list.scrollTop;select(x.items,x.name,x.desc,x.landmark);list.scrollTop=scroll;if(window.matchMedia('(max-width:760px)').matches)$('viewer').scrollIntoView({behavior:'smooth',block:'start'});});frag.append(b);
 }
 list.append(frag);
}
function changeTab(tab){activeTab=tab;$('all-tab').classList.toggle('active',tab==='model');$('ref-tab').classList.toggle('active',tab==='ref');renderList()}
async function switchMode(m){
 const token=++request;mode=m;busy=true;selection=null;isolate=false;stopQuiz();$('bones').classList.toggle('active',m==='skeletal');$('muscles').classList.toggle('active',m==='muscular');$('bones').setAttribute('aria-pressed',String(m==='skeletal'));$('muscles').setAttribute('aria-pressed',String(m==='muscular'));
 Object.values(caches).forEach(c=>scene.remove(c.group));
 loading.classList.remove('hidden');loading.innerHTML='<div class="spinner"></div><strong>Загружаем 3D-модель…</strong><span>Первое открытие может занять несколько секунд</span>';
 renderDetail();renderList();
 try{const c=await load(m);if(token!==request)return;scene.add(c.group);busy=false;updateVisual();resize();frame(items());renderList();loading.classList.add('hidden')}
 catch(e){if(token!==request)return;console.error(e);busy=false;loading.innerHTML='<strong>Модель не загрузилась</strong><span>Проверь подключение и попробуй снова.</span><button id="retry">Повторить</button>';$('retry').style.cssText='padding:12px;border:1px solid #789;background:#345;border-radius:8px';$('retry').onclick=()=>switchMode(m);}
}
function changeRegion(r){
 region=r;document.querySelectorAll('[data-region]').forEach(b=>b.classList.toggle('active',b.dataset.region===r));
 stopQuiz();clearSelection();if(!busy){frame(items());}renderList();
}
$('bones').onclick=()=>{if(mode!=='skeletal'||busy)switchMode('skeletal')};$('muscles').onclick=()=>{if(mode!=='muscular'||busy)switchMode('muscular')};
document.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>changeRegion(b.dataset.region));
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>frame(visibleItems(),b.dataset.view));
$('reset').onclick=()=>frame(visibleItems(),'front');$('clear').onclick=clearSelection;
$('zoomIn').onclick=()=>{camera.position.lerp(control.target,.23);control.update();rend()};
$('zoomOut').onclick=()=>{camera.position.copy(control.target.clone().add(camera.position.clone().sub(control.target).multiplyScalar(1.3)));control.update();rend()};
$('focus').onclick=()=>{if(selection)frame(selection.matches,view==='free'?'front':view,1.65)};
$('isolate').onclick=()=>{isolate=!isolate;updateVisual();if(isolate)frame(selection.matches,view==='free'?'front':view,1.45);else frame(visibleItems());};
$('hide').onclick=()=>{if(!selection)return;selection.matches.forEach(s=>hidden[mode].add(s.name));clearSelection()};
$('restore').onclick=()=>{hidden[mode].clear();isolate=false;updateVisual();frame(visibleItems());renderList()};
$('search').oninput=renderList;$('all-tab').onclick=()=>changeTab('model');$('ref-tab').onclick=()=>changeTab('ref');
$('about').onclick=()=>{$('about-dialog').showModal()};$('close-about').onclick=()=>{$('about-dialog').close()};
let start=null,pointers=new Set();const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1)start={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()};else start=null});
renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);start=null});
renderer.domElement.addEventListener('pointerup',e=>{
 pointers.delete(e.pointerId);if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>8||performance.now()-start.time>550||busy){start=null;return}start=null;
 const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(ndc,camera);
 const candidates=visibleItems().flatMap(s=>s.meshes);const hit=raycaster.intersectObjects(candidates,false)[0];if(hit){const e=hit.object.userData.anatomy;if(quiz)answerQuiz(e);else select([e]);}
});
function quizCandidates(){
 let g=groups(items().filter(s=>!hidden[mode].has(s.name)&&s.label!==s.base));
 if(mode==='skeletal')g=g.filter(x=>!/phalanx|metacarpal|metatarsal|rib|Vertebra|cartilage|tooth|molar|incisor|canine|sinus|cells|stapes|incus|malleus/i.test(x.base));
 else g=g.filter(x=>/acromial part of deltoid|long head of biceps brachii|long head of triceps brachii|brachioradialis|descending part of trapezius|latissimus|sternocostal head|rectus abdominis|external abdominal oblique|gluteus maximus|rectus femoris|vastus lateralis|vastus medialis|sartorius|tibialis anterior|medial head of gastrocnemius|long head of biceps femoris|frontalis|temporalis|orbicularis oris|sternocleidomastoid/i.test(x.base));
 return g;
}
function startQuiz(){const g=quizCandidates();if(!g.length){return}clearSelection();quiz={pool:g.sort(()=>Math.random()-.5),index:0,correct:0,done:false};$('quiz').classList.remove('hidden');$('list-controls').classList.add('hidden');$('quiz-toggle').textContent='Выйти';showQuestion()}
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
$('hint').onclick=()=>{if(!quiz||quiz.done||quiz.index>=quiz.pool.length)return;quiz.done=true;const q=quiz.pool[quiz.index];select(q.items,q.name);$('quiz-overlay').textContent='Ответ: '+q.name;$('feedback').textContent='Ответ выделен на модели.';$('feedback').className='';$('hint').disabled=true};
$('next').onclick=()=>{if(!quiz)return;if(quiz.index>=quiz.pool.length){startQuiz();return}quiz.index++;showQuestion()};
resize();switchMode('skeletal');
