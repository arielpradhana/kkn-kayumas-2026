// The mobile renderer uses the same panels, UVs, seam shading and lighting as vest.js.
// A single indexed draw rotates the garment without sending pixels back to JS.
const vertex=`
attribute vec3 pos;
attribute vec3 norm;
attribute vec3 tex;
uniform vec4 angle;
varying vec2 uv;
varying float light;
void main(){
  float c=angle.x, s=angle.y, cp=angle.z, sp=angle.w;
  vec3 p=vec3(c*pos.x+s*pos.z,pos.y,c*pos.z-s*pos.x);
  float z=p.z*cp+p.y*sp;
  gl_Position=vec4(.886*vec2(p.x,p.y*cp-p.z*sp),-.68*z,1.-.115*z);
  vec3 n=vec3(c*norm.x+s*norm.z,norm.y,c*norm.z-s*norm.x);
  float edge=1.-abs(n.z);
  light=(.62+.49*max(0.,dot(n,vec3(-.57,.54,.69)))+.19*edge*edge*edge)*tex.z;
  uv=tex.xy/vec2(1920.,1080.);
}`
const fragment=`
precision mediump float;
uniform sampler2D fabric;
varying vec2 uv;
varying float light;
void main(){
  vec3 cloth=texture2D(fabric,uv).rgb;
  gl_FragColor=vec4((gl_FrontFacing?cloth:vec3(.55,.443,.341))*light,1.);
}`
export function createVestGL(canvas,mesh,sheet,modest){
 const gl=canvas.getContext('webgl',{alpha:true,depth:true,stencil:false,antialias:!modest,
   preserveDrawingBuffer:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 const buffers=[],program=gl.createProgram(),texture=gl.createTexture()
 function dispose(){
   buffers.forEach(buffer=>gl.deleteBuffer(buffer))
   gl.deleteTexture(texture);gl.deleteProgram(program)
 }
 try{
   for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const shader=gl.createShader(type)
     gl.shaderSource(shader,source);gl.compileShader(shader)
     gl.attachShader(program,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Vest shader')
   gl.useProgram(program)
   function bind(target,data){
     const buf=gl.createBuffer();buffers.push(buf)
     gl.bindBuffer(target,buf);gl.bufferData(target,data,gl.STATIC_DRAW)
   }
   for(const attr of ['pos','norm','tex']){
     bind(gl.ARRAY_BUFFER,mesh[attr])
     const loc=gl.getAttribLocation(program,attr)
     gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0)
   }
   bind(gl.ELEMENT_ARRAY_BUFFER,mesh.idx)
   gl.bindTexture(gl.TEXTURE_2D,texture)
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
   for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet)
   gl.enable(gl.DEPTH_TEST)
   gl.clearColor(0,0,0,0)
   if(gl.getError()!==gl.NO_ERROR)throw Error('Vest resources')
   const loc=gl.getUniformLocation(program,'angle')
   return {dispose,draw(yaw,pitch){
     gl.viewport(0,0,canvas.width,canvas.height)
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     gl.uniform4f(loc,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch))
     gl.drawElements(gl.TRIANGLES,mesh.idx.length,gl.UNSIGNED_SHORT,0)
   }}
 }catch{dispose();return null}
}
