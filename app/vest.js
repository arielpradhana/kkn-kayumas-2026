// The two halves of each garment panel are joined at the shoulders and below
// the armpits. UVs use the original 1920×1080 tailoring artwork as a texture.
const {sin,cos,sqrt,abs,min,max,exp,PI,round}=Math
const cl=x=>max(0,min(1,x)),ease=t=>cl(t)**2*(3-2*cl(t))
function profile(t,points){
 for(let j=2;j<points.length;j+=2)if(t<=points[j])return points[j-1]+(points[j+1]-points[j-1])*(t-points[j-2])/(points[j]-points[j-2])
 return points.at(-1)
}
const chest=[0,280,.08,274,.15,268,.24,265,.30,266,.35,273,.40,289,.45,312,.47,337,1,337]
const back=[0,290,.10,285,.2,281,.26,282,.32,285,.39,298,.432,316,.46,335,.48,357,1,357]
function panel(u,v,rear){
 const p=abs(u),sign=u<0?-1:1
 const neck=rear?.355*cl(1-v/.054)**.42:.36*cl(1-v/.343)**.93
 const q=neck+(1-neck)*p,shoulder=ease(1-v/.47)
 const angle=(PI/2-.62*shoulder)*q
 const rad=.747+.031*cos(2*PI*(v-.28))+.031*ease((v-.68)/.27)
 const depth=(.44-.23*exp(-v*12)+.028*cos(v*7-2))*cos(angle)
 const wave=.016*sin(q*15+v*5+sign)*sin(PI*q)+.02*sin(q*18-v*4)*v+.007*sin(q*38-v*9)*sin(v*8)
 const x=sign*rad*sin(angle),y=.99-v*1.95-.103*shoulder*q**2+.026*sin(u*5)*v*v+.035*q*q*v
 const edge=profile(v,rear?back:chest)
 const ix=rear?1314-sign*(edge*p+(1-p)*neck*383):579+sign*(edge*p+(1-p)*neck*347)
 const iy=rear?104+v*899+50*shoulder*p-19*v*p:81+v*906+48*shoulder*p-33*v*p
 let z=depth+wave*(1-q**6)+.032*ease((v-.77)*5)*sin(8*angle)*cos(angle),shade=1-.12*q*q-.07*ease((v-.83)*6)
 if(!rear){
  const pocket=(a,b,c,d)=>{
    const dist=min(a,b,c,d)
    z+=.029*ease((dist+4)/19)+.014*ease((dist+6)/9)+.010*exp(-((c-48)**2)/38)*ease(dist/9)
    shade-=.17*exp(-((dist+5)**2)/54)+.16*exp(-((c-63)**2)/41)*ease(dist/12)
  }
  const r=abs(ix-579)
  pocket(r-81,228-r,iy-381,551-iy);pocket(r-75,289-r,iy-668,918-iy)
  z+=.027*exp(-(r*r)/100)-.022*exp(-((r-18)**2)/130)
  shade-=.16*exp(-((r-18)**2)/100)
  if(iy>371&&r<10)shade*=.7+.23*cos(iy*2)
  if(iy>572&&iy<616)shade*=1.1
 }
 z+=.009*exp(-((p-.98)**2)/.00009)
 return [x,y,rear?-z:z,ix,iy,shade]
}
export function vestMesh(W=80,H=94){
 const pts=[],idx=[]
 function grid(w,h,fn,rev){
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const a=pts.length
    pts.push(fn(i/w,j/h))
    if(i&&j)rev?idx.push(a-w-2,a-w-1,a,a-w-2,a,a-1):idx.push(a-w-2,a,a-w-1,a-w-2,a-1,a)
  }
 }
 for(const rear of [false,true])for(const side of [-1,1])grid(W/2,H,(u,v)=>panel((u+.00000001)*side,v,rear),rear!==(side<0))
 for(const side of [-1,1])grid(24,16,(u,v)=>{
  const a=panel(u*side,0,false),b=panel(u*side,0,true)
  return [a[0],a[1]+.046*sin(v*PI),a[2]*(1-v)+b[2]*v,a[3],a[4]+6,.91+.08*sin(v*PI)]
 },side>0)
 const pos=new Float32Array(pts.length*3),tex=new Float32Array(pts.length*3),norm=new Float32Array(pos.length)
 pts.forEach(([x,y,z,s,t,ao],i)=>{pos.set([x,y,z],i*3);tex.set([s,t,ao],i*3)})
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
  const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2]
  const vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2]
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-vx*uy
  for(let n=i;n<i+3;n++){let o=idx[n]*3;norm[o]+=x;norm[o+1]+=y;norm[o+2]+=z}
 }
 for(let i=0;i<norm.length;i+=3){
  const len=Math.hypot(norm[i],norm[i+1],norm[i+2])||1
  for(let j=0;j<3;j++)norm[i+j]/=len
 }
 return {pos,tex,norm,idx:new Uint16Array(idx)}
}
// A software z-buffer allows interactive rotation on browsers without WebGL.
export function makeRenderer(texture,size,compact=false){
 const {pos,tex,norm,idx}=compact?vestMesh(44,48):vestMesh()
 const points=new Float32Array(pos.length),light=new Float32Array(pos.length/3)
 const color=new Uint8ClampedArray(size*size*4),zbuf=new Float32Array(size*size)
 const noise=Float32Array.from({length:4096},(_,i)=>.963+Math.random()*.064+(i%2)*.012)
 return function draw(yaw,pitch=-.08){
  const co=cos(yaw),si=sin(yaw),C=cos(pitch),S=sin(pitch)
  color.fill(0);zbuf.fill(-9)
  for(let i=0;i<pos.length;i+=3){
   const x=co*pos[i]+si*pos[i+2],z=co*pos[i+2]-si*pos[i]
   const dep=z*C+pos[i+1]*S,scale=size*.443/(1-dep*.115)
   points[i]=size/2+x*scale;points[i+1]=size/2-(pos[i+1]*C-z*S)*scale;points[i+2]=dep
   const nx=norm[i]*co+norm[i+2]*si,ny=norm[i+1],nz=norm[i+2]*co-norm[i]*si
   light[i/3]=(.62+.49*max(0,.69*nz-.57*nx+.54*ny)+.19*(1-abs(nz))**3)*tex[i+2]
  }
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
   const x=points[a],y=points[a+1],z=points[a+2]
   const x1=points[b],x2=points[c],y1=points[b+1],y2=points[c+1]
   const det=(x1-x)*(y2-y)-(x2-x)*(y1-y)
   if(abs(det)<.000001)continue
   const bx=(y2-y)/det,by=(x-x2)/det,cx=(y-y1)/det,cy=(x1-x)/det
   const L=max(0,Math.ceil(min(x,x1,x2))),R=min(size-1,max(x,x1,x2))
   const T=max(0,Math.ceil(min(y,y1,y2))),B=min(size-1,max(y,y1,y2))
   const z1=points[b+2]-z,z2=points[c+2]-z
   const la=light[a/3],lb=light[b/3]-la,lc=light[c/3]-la
   for(let yy=T;yy<=B;yy++){
    let u=(L-x)*bx+(yy-y)*by,v=(L-x)*cx+(yy-y)*cy,o=yy*size+L
    for(let xx=L;xx<=R;xx++,u+=bx,v+=cx,o++){
     if(u<-.00003||v<-.00003||u+v>1.00003)continue
     const depth=z+z1*u+z2*v
     if(depth<zbuf[o])continue
     zbuf[o]=depth
     const p=o*4,shade=(la+lb*u+lc*v)*noise[(xx&63)+((yy&63)<<6)]
     if(det>0){color[p]=140*shade;color[p+1]=113*shade;color[p+2]=87*shade}
     else{
      const s=round(tex[a]*(1-u-v)+tex[b]*u+tex[c]*v),t=round(tex[a+1]*(1-u-v)+tex[b+1]*u+tex[c+1]*v)
      const k=compact?((t>>1)*960+(s>>1))*4:(t*1920+s)*4
      color[p]=texture[k]*shade;color[p+1]=texture[k+1]*shade;color[p+2]=texture[k+2]*shade
     }
     color[p+3]=255
    }
   }
  }
  return color
 }
}
