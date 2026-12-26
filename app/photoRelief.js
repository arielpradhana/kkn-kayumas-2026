// Each photo stays intact. These normalized landmarks describe the depth
// of the two rows, so the camera can pan without splitting the cutout.
const rows = {
  putri: [
    [.09,.09,0],[.285,.095,0],[.45,.11,0],[.69,.14,0],[.892,.108,0],
    [.307,.261,1],[.49,.257,1],[.7,.27,1]
  ],
  putra: [
    [.145,.078,0],[.318,.098,0],[.617,.13,0],[.843,.09,0],[.449,.134,1]
  ]
}
const box={putri:[210,444,1415,1638],putra:[10,420,1360,1804]}
const vertex=`
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform vec2 motion;
uniform float aspect;
varying vec3 vN;
varying vec2 vUV;
varying vec3 vP;
void main(){
 float c=cos(motion.x*.31),s=sin(motion.x*.31);
 float d=cos(motion.y*.22),t=sin(motion.y*.22);
 mat3 yaw=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 mat3 pitch=mat3(1.,0.,0.,0.,d,-t,0.,t,d);
 mat3 rotation=pitch*yaw;
 vec3 p=rotation*(position*vec3(aspect,1.,1.));
 vN=rotation*normal;
 vP=p;
 vUV=uv;
 float perspective=1.0-p.z*.43;
 gl_Position=vec4(p.xy*1.66,0.,perspective);
}`
const fragment=`
precision mediump float;
uniform sampler2D picture;
uniform vec2 motion;
uniform vec2 stepSize;
uniform float active;
varying vec2 vUV;
varying vec3 vN;
varying vec3 vP;
void main(){
 vec4 tex=texture2D(picture,vUV);
 vec3 n=normalize(vN);
 vec3 light=normalize(vec3(motion.x*.95-.28,motion.y*.72+.51,1.17)-vP*.71);
 float diffuse=max(dot(n,light),0.);
 vec3 halfV=normalize(light+vec3(0.,0.,1.));
 float spec=pow(max(dot(halfV,n),0.),26.);
 float shine=exp(-pow(abs(vP.x-.28*vP.y-.52*motion.x-.15*motion.y)*8.,2.));
 vec2 ray=light.xy*stepSize;
 float left=texture2D(picture,vUV-ray).a;
 float right=texture2D(picture,vUV+ray).a;
 float contour=clamp((left-right)*.88,0.,1.);
 vec3 gold=vec3(1.,.77,.41);
 vec3 color=tex.rgb*(.80+diffuse*.235)+gold*(.016+active*.052)*spec;
 color+=gold*(.10*active*shine+.035*active*max(0.,motion.x*vP.x));
 color+=gold*contour*(.41+active*.48);
 float edge=max(left,right)*.88;
 float opacity=max(tex.a,edge);
 color=mix(gold,color,tex.a);
 gl_FragColor=vec4(color*opacity,opacity);
}`
function depth(points,x,y){
 let z=0
 for(const [cx,cy,front] of points){
   const u=(x-cx)/(front?.116:.097)
   const v=(y-cy)
   const head=Math.exp(-1.35*(u*u+(v/.135)**2))
   const body=Math.exp(-.78*(u*u*.72+((v-.36)/.365)**2))
   const row=front?.068:0
   z=Math.max(z,(.047+row)*head+(.032+row)*body)
 }
 return z
}
function grid(group,image){
 const steps=92,stride=steps+1, vertices=[],indices=[]
 const [x0,y0,x1,y1]=box[group],aspect=(x1-x0)/(y1-y0)
 const points=rows[group]
 const heights=[]
 for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++)heights.push(depth(points,i/steps,j/steps))
 for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   const x=i/steps,y=j/steps,k=j*stride+i
   const dx=(heights[k+(i<steps?1:0)]-heights[k-(i?1:0)])*steps*.34
   const dy=(heights[k+(j<steps?stride:0)]-heights[k-(j?stride:0)])*steps*.34
   vertices.push(x-.5,.5-y,heights[k],-dx,dy,1,
    (x0+x*(x1-x0))/image.naturalWidth,(y0+y*(y1-y0))/image.naturalHeight)
   if(i&&j)indices.push(k-stride-1,k-stride,k,k-stride-1,k,k-1)
 }
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),aspect}
}
export function createRelief(canvas,photo,group){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:false,preserveDrawingBuffer:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,src){
   const obj=gl.createShader(type)
   gl.shaderSource(obj,src);gl.compileShader(obj)
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(obj))
   gl.attachShader(program,obj);gl.deleteShader(obj)
 }
 shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,fragment)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const {vertices,indices,aspect}=grid(group,photo)
 function upload(target,data){
   const v=gl.createBuffer()
   gl.bindBuffer(target,v);gl.bufferData(target,data,gl.STATIC_DRAW)
   return v
 }
 const vb=upload(gl.ARRAY_BUFFER,vertices),ib=upload(gl.ELEMENT_ARRAY_BUFFER,indices)
 for(const [name,len,off] of [['position',3,0],['normal',3,3],['uv',2,6]]){
   const attr=gl.getAttribLocation(program,name)
   gl.vertexAttribPointer(attr,len,gl.FLOAT,false,32,off*4)
   gl.enableVertexAttribArray(attr)
 }
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
 const uniform=k=>gl.getUniformLocation(program,k)
 const motion=uniform('motion'),active=uniform('active')
 gl.uniform2f(uniform('stepSize'),5/photo.naturalWidth,5/photo.naturalHeight)
 gl.uniform1f(uniform('aspect'),aspect)
 gl.clearColor(0,0,0,0)
 return {
   paint(x,y,a){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(motion,x,y);gl.uniform1f(active,a)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   },
   dispose(){
    gl.deleteTexture(tex);gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteProgram(program)
   }
 }
}
