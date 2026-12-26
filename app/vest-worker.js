import {makeRenderer,vestMesh} from './vest'
let render
self.onmessage=({data})=>{
  if(data.mesh){
    const model=vestMesh(data.width,data.height)
    self.postMessage(model,Object.values(model).map(a=>a.buffer))
    return
  }
  if(data.texture){
    render=makeRenderer(data.texture,data.size,data.compact)
    return
  }
  const pixels=render(data.yaw,data.pitch)
  // Reuse the buffer returned after putImageData instead of allocating one every frame.
  const next=data.recycle || new Uint8ClampedArray(pixels.length)
  next.set(pixels)
  self.postMessage(next,[next.buffer])
}
