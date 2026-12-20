import * as T from './three.module.js';
// Approximate teaching masks in millimetres in the shared atlas frame.
// These are not clinical segmentations. Mirror the sagittal coordinate only.
const neck='Sternocleidomastoid muscle';
const shoulder='Humerus';
const spine='Ость лопатки',neckFem='Шейка бедренной кости',troch='Большой вертел бедренной кости';
const shaft=(x,y)=>x+.26*(y-1320);
const areas=[
 ['Прикрепление грудных мышц к плечевой кости — большая грудная мышца',shoulder,[193,1330,-16],
 'Латеральная губа межбугорковой борозды.',(x,y,z)=>y>1305&&y<1359&&z>-21&&shaft(x,y)>190&&shaft(x,y)<201],
 ['Прикрепление мышц спины к плечевой кости — широчайшая мышца спины',shoulder,[181,1323,-20],
 'Дно межбугорковой борозды.',(x,y,z)=>y>1299&&y<1341&&z>-24&&shaft(x,y)>181&&shaft(x,y)<=190],
 ['Грудинная головка грудино-ключично-сосцевидной мышцы',neck,[15,1411,49],
 'Внутренняя головка на листе 24. Начинается на рукоятке грудины.',(x,y)=>y<1462&&x<22+.125*(y-1410)],
 ['Ключичная головка грудино-ключично-сосцевидной мышцы',neck,[38,1424,34],
 'Наружная головка на листе 24. Начинается на ключице.',(x,y)=>y<1462&&x>=22+.125*(y-1410)],
 ['Апоневроз наружной косой мышцы живота','External abdominal oblique muscle',[38,1050,105],
 'Показана передняя часть поверхности наружной косой мышцы у прямой мышцы живота. Переход в апоневроз обозначен условно.',(x,y,z)=>z>48&&x<Math.min(83,36+(1250-y)*.48)&&y<1250],
 ['Сухожильная растяжка трапециевидной мышцы',/part of trapezius muscle$/,[10,1440,-90],
 'Показан срединный участок сухожильной части в нижней части шеи и вверху спины.',(x,y,z,mat)=>mat==='Tendon'&&y>1375&&y<1500&&x<32-Math.abs(y-1435)*.32,'back']
];
const masks=new Map([
 [spine,(x,y,z)=>x>63&&x<151&&Math.abs(y-1384-.35*(x-113))<9&&z< -83+.57*(x-113)],
 [neckFem,(x,y,z)=>x>84&&x<117&&Math.abs(y-843+.69*(x-100))<18&&z>-35],
 [troch,(x,y,z)=>x>=117&&y>818&&y<860&&z<0]
]);
for(const [name,,, ,test] of areas)masks.set(name,test);
export function zones(arr){
 return areas.map(([name,target,point,desc,test,view='front'])=>{
 const items=arr.filter(s=>typeof target==='string'?s.base===target:target.test(s.base));
 const anchors=Object.fromEntries(items.map(s=>[s.name,point.map((v,i)=>v*(i===0&&s.meta.side==='right'?-1:1)/1000)]));
 return {name,base:'zone:'+name,items,desc,marker:{name,anchors,view,zone:true}};
 }).filter(g=>g.items.length);
}
const lime=new T.MeshStandardMaterial({color:0xb6f28e,roughness:.8,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
export function patch(s,marker){
 const pelvic=pelvicMasks[marker.name];const test=pelvic?.[1]||masks.get(marker.name);if(!test)return;
 const out=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 s.node.updateWorldMatrix(true,true);
 for(const mesh of s.meshes){
 if(pelvic&&pelvic[0]!==mesh.userData.hipPart&&pelvic[0]!==mesh.userData.originalMaterialNames[0])continue;
 const {index,attributes:{position:p}}=mesh.geometry;
 const vertex=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
 for(let i=0;i<(index?.count??p.count);i+=3){
 vertex(a,i);vertex(b,i+1);vertex(c,i+2);
 if(test(Math.abs(a.x+b.x+c.x)*1000/3,(a.y+b.y+c.y)*1000/3,(a.z+b.z+c.z)*1000/3,mesh.userData.originalMaterialNames[0]))out.push(...a,...b,...c);
 }}
 if(!out.length)return;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(out,3));geo.computeVertexNormals();
 const overlay=new T.Mesh(geo,lime);overlay.userData.patch=true;overlay.renderOrder=10;return overlay;
}
export function knee(group,structures){
 for(const sign of [-1,1]){
 const name='Infrapatellar fat pad (diagram).'+(sign===1?'l':'r');
 const geo=new T.SphereGeometry(1,32,20),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
 p.setXYZ(i,.021*x*(1-.18*y),.012*y+.003*x*x,.007*z*(1+.35*y)+.004*x*x);
 }
 geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:0xf4bc53,roughness:.92}),mesh=new T.Mesh(geo,mat),node=new T.Group();
 node.add(mesh);group.add(node);node.position.set(sign*.084,.419,-.003);
 const entry={name,base:name.slice(0,-2),label:'Капсульный жир колена · схема',node,meshes:[mesh],bbox:new T.Box3().setFromObject(node),system:'muscular',meta:{regions:['leg'],type:'diagram',side:sign===1?'left':'right',synonyms:['жировое тело Гоффа','поднадколенниковое жировое тело']}};
 Object.assign(mesh.userData,{anatomy:entry,defaultMaterial:mat,originalMaterialNames:['Diagram']});structures.push(entry);
 }}

// Selection masks on the original pelvic meshes. Boundaries are educational.
const pelvicMasks={
 'Верхняя ветвь лобковой кости':['Pubis',(x,y,z)=>x>18&&y>833+x*.22&&z>4],
 'Симфизиальная поверхность лобковой кости':['Cartilage',(x,y,z)=>x<12&&z>30],
 'Нижняя ветвь лобковой кости':['Pubis',(x,y,z)=>y<835&&x<43&&z<39],
 'Ветвь седалищной кости':['Ischium',(x,y,z)=>y<828&&z>-29&&x<51],
 'Седалищный бугор':['Ischium',(x,y,z)=>y<822&&z< -26],
 'Тело седалищной кости':['Ischium',(x,y,z)=>y>829&&z< -10],
 'Крыло подвздошной кости':['Ilium',(x,y,z)=>y>912],
 'Подвздошный гребень':['Ilium',(x,y,z)=>y>996-.005*(z+29)**2&&y>941],
 'Вертлужная впадина':['Cartilage',(x,y,z)=>y<899&&x>40]
};
export const hasMask=name=>masks.has(name)||Object.hasOwn(pelvicMasks,name);

