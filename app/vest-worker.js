import {makeRenderer} from './vest'
let render
self.onmessage=({data})=>{
 if(data.texture){render=makeRenderer(data.texture,data.size);return}
 const pixels=render(data.yaw,data.pitch).slice()
 self.postMessage(pixels,[pixels.buffer])
}
