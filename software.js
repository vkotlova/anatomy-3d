import * as THREE from 'three';
// Software triangle rasterizer for browsers without a WebGL context. It displays
// the same open, individually named anatomical meshes at reduced polygon count.
export class SoftwareRenderer{
 constructor(){
  this.domElement=document.createElement('canvas');
  this.ctx=this.domElement.getContext('2d',{alpha:true});
  this.scratch=new THREE.Matrix4();this.pv=new THREE.Matrix4();
  this.normal=new THREE.Matrix3();this.pending=false;
 }
 setPixelRatio(){}
 setSize(w,h){let scale=Math.min(1,660/Math.max(w,h));this.domElement.width=Math.max(2,Math.round(w*scale));this.domElement.height=Math.max(2,Math.round(h*scale));}
 render(scene,camera){this.scene=scene;this.camera=camera;if(this.pending)return;this.pending=true;requestAnimationFrame(()=>{this.pending=false;this.draw(this.scene,this.camera);});}
 draw(scene,camera){
  const c=this.domElement,w=c.width,h=c.height;if(!w||!h)return;
  const im=this.ctx.createImageData(w,h),pixels=im.data,zbuf=new Float32Array(w*h);zbuf.fill(Infinity);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);this.pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const items=[];scene.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.position)items.push(o);});
  items.sort((a,b)=>a.renderOrder-b.renderOrder);
  for(const mesh of items){
   const geom=mesh.geometry,pos=geom.attributes.position,ns=geom.attributes.normal,idx=geom.index?.array,mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
   const hex=mat.color?.getHex()??0xdddddd,cr=hex>>16&255,cg=hex>>8&255,cb=hex&255;
   this.scratch.multiplyMatrices(this.pv,mesh.matrixWorld);const m=this.scratch.elements;
   this.normal.getNormalMatrix(mesh.matrixWorld);const no=this.normal.elements;
   const xp=new Float32Array(pos.count),yp=new Float32Array(pos.count),zp=new Float32Array(pos.count),brightness=new Float32Array(pos.count);
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),pw=m[3]*x+m[7]*y+m[11]*z+m[15];
    if(pw<=.0001){zp[i]=Infinity;continue;}
    xp[i]=((m[0]*x+m[4]*y+m[8]*z+m[12])/pw*.5+.5)*w;yp[i]=(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/pw*.5)*h;zp[i]=(m[2]*x+m[6]*y+m[10]*z+m[14])/pw;
    if(ns){const nx=ns.getX(i),ny=ns.getY(i),nz=ns.getZ(i);let a=no[0]*nx+no[3]*ny+no[6]*nz,b=no[1]*nx+no[4]*ny+no[7]*nz,d=no[2]*nx+no[5]*ny+no[8]*nz;const length=Math.hypot(a,b,d)||1;brightness[i]=.67+.34*Math.max(0,(a*.30+b*.8+d*.5)/length)+.08*Math.max(0,(-a*.4+d*-.65)/length);}
    else brightness[i]=.85;
   }
   const len=idx?idx.length:pos.count,alpha=mat.opacity??1;
   const dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],phase=mesh.userData.anatomy?.system==='muscular'?8:0;
   for(let j=0;j<len;j+=3){
    const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,d=idx?idx[j+2]:j+2;
    const ax=xp[a],ay=yp[a],bx=xp[b],by=yp[b],dx=xp[d],dy=yp[d],az=zp[a],bz=zp[b],dz=zp[d];
    if(!Number.isFinite(az+bz+dz))continue;
    const xmin=Math.max(0,Math.floor(Math.min(ax,bx,dx))),xmax=Math.min(w-1,Math.ceil(Math.max(ax,bx,dx)));
    const ymin=Math.max(0,Math.floor(Math.min(ay,by,dy))),ymax=Math.min(h-1,Math.ceil(Math.max(ay,by,dy)));
    if(xmin>xmax||ymin>ymax)continue;
    const denom=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);if(Math.abs(denom)<.001)continue;
    const da=(by-dy)/denom,db=(dy-ay)/denom,ea=(dx-bx)/denom,eb=(ax-dx)/denom;
    const ac=brightness[a],bc=brightness[b],dc=brightness[d];
    for(let y=ymin;y<=ymax;y++){
     let u=da*(xmin+.5-dx)+ea*(y+.5-dy),v=db*(xmin+.5-dx)+eb*(y+.5-dy);
     let i=y*w+xmin;
     for(let x=xmin;x<=xmax;x++,i++,u+=da,v+=db){
      const t=1-u-v;if(u<-.005||v<-.005||t<-.005)continue;
      const z=az*u+bz*v+dz*t;if(z< -1||z>1||(mat.depthTest!==false&&z>=zbuf[i]+(mesh.userData.patch?0.0000003:0))||alpha<1&&(dither[(y%4)*4+(x%4)]+phase)%16>=alpha*16)continue;
      if(mat.depthTest!==false||mat.depthWrite!==false)zbuf[i]=z;const shade=ac*u+bc*v+dc*t;const p=i*4;
      pixels[p]=cr*shade;pixels[p+1]=cg*shade;pixels[p+2]=cb*shade;pixels[p+3]=255;
     }
    }
   }
  }
  this.ctx.putImageData(im,0,0);
 }
}
