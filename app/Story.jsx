'use client'
import Ambient from './Ambient'
import {useEffect,useRef,useState} from 'react'
import {Rotate3D,Play,ExternalLink} from 'lucide-react'
import {makeRenderer,vestMesh} from './vest'
import {createVestGL} from './vestGL'
import {motionProfile} from './motionProfile'
import Modal from './Modal'
import Title from './Title'

const youtubeId='4VMl530zAuY'
const watchURL='https://www.youtube.com/watch?v='+youtubeId
// The ordinary embed still exposes its own controls if the API script is blocked.
let loadingAPI
function youtubeAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!loadingAPI)loadingAPI=new Promise((resolve,reject)=>{
   const tag=document.createElement('script')
   const previous=window.onYouTubeIframeAPIReady
   const fail=()=>{clearTimeout(timer);tag.remove();loadingAPI=null;window.onYouTubeIframeAPIReady=previous;reject(new Error('YouTube API tidak tersedia'))}
   const timer=setTimeout(fail,12000)
   window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT);previous?.()}
   tag.src='https://www.youtube.com/iframe_api'
   tag.onerror=fail
   document.head.append(tag)
 })
 return loadingAPI
}
export function AfterMovie({close}){
 const [attempt,retry]=useState(0),[message,setMessage]=useState(''),[external,setExternal]=useState(false)
 const host=useRef(null),controller=useRef(null)
 useEffect(()=>{
  if(external)return
  let active=true
  const el=host.current,frame=document.createElement('iframe')
  frame.title='After Movie KKN Kayumas 2026'
  frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share'
  frame.allowFullscreen=true
  frame.referrerPolicy='strict-origin-when-cross-origin'
  const params=new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0',enablejsapi:'1',origin:location.origin,hl:'id'})
  frame.src='https://www.youtube.com/embed/'+youtubeId+'?'+params
  el.replaceChildren(frame)
  setMessage('')
  youtubeAPI().then(YT=>{
    if(!active)return
    controller.current=new YT.Player(frame,{events:{
      onReady:e=>{if(active&&e.target.getPlayerState()===YT.PlayerState.UNSTARTED)e.target.playVideo()},
      onStateChange:e=>{if(active&&e.data===YT.PlayerState.PLAYING)setMessage('')},
      onAutoplayBlocked:()=>{if(active)setMessage('Tekan putar pada video untuk mulai menonton.')},
      onError:e=>{
        if(!active)return
        setExternal(true)
        setMessage([101,150].includes(e.data)?'YouTube membatasi pemutaran di situs ini. Tonton filmnya langsung di YouTube.':'Video belum bisa diputar di sini. Buka YouTube atau muat ulang pemutar.')
      }
    }})
  }).catch(()=>{/* Native controls remain usable. */})
  return()=>{active=false;controller.current?.destroy?.();controller.current=null;el.replaceChildren()}
 },[attempt,external])
 return <Modal kind="movie" title="After Movie KKN Kayumas 2026" close={close}>
  <div className="movie-head">After Movie · Kayumas 2026</div>
  {external?<a className="watch-cover" href={watchURL} rel="noopener" target="_blank"><img src="/img/aftermovie.webp" alt="After Movie KKN Kayumas 2026"/><span><Play size={22} fill="currentColor"/> Tonton di YouTube</span></a>:<div className="screen" ref={host}/>}
  {message&&<p className="film-message" role="status">{message}</p>}
  <div className="film-links">{!external&&<a href={watchURL} rel="noopener" target="_blank" onClick={()=>controller.current?.pauseVideo?.()}>Tonton di YouTube <ExternalLink size={16}/></a>}
   <button onClick={()=>{setExternal(false);retry(n=>n+1)}}>Muat ulang pemutar</button></div>
 </Modal>
}
export function Cinema({open}){
 return <section className="film" id="film"><Ambient variant="air-film"/>
  <div className="wrap" data-reveal="">
   <div className="film-heading"><Title>After Movie</Title><span className="mono">Kayumas Crew &nbsp; / &nbsp; 2026</span></div>
   <button data-film="" aria-label="Putar After Movie KKN Kayumas" onClick={open}>
    <img src="/img/aftermovie.webp" loading="lazy" alt="After Movie KKN Kayumas 2026"/>
    <span><Play fill="currentColor" size={36}/></span>
   </button>
  </div>
 </section>
}
function Vest({progress,notify,paused,name}){
 const surface=useRef(),angle=useRef(0),gesture=useRef(null)
 useEffect(()=>{
   const host=surface.current,img=new Image()
   const {mobile,modest,interval}=motionProfile()
   let dead=false,active=false,started=false,frame=0,worker,renderer,draw,busy=false
   let last=0,current=-.27,prev=Infinity,previousPitch=Infinity,rate=interval
   let node,release=()=>{},timer=0,job=0
   function wake(){
     if(!frame&&active&&draw&&!busy&&!dead&&!document.hidden)frame=requestAnimationFrame(animate)
   }
   notify.current=wake
   function animate(now){
     frame=0
     if(!active||dead||!draw||busy||document.hidden)return
     const p=paused?0:progress.current
     const target=-.27+Math.PI*2.06*p+angle.current
     const pitch=-.018-.093*Math.sin(p*Math.PI*2)
     if(Math.abs(target-prev)<.002&&Math.abs(pitch-previousPitch)<.001){last=0;return}
     const dt=last?now-last:16.667
     if(last&&dt<rate-1.2){wake();return}
     last=now
     const direct=paused||gesture.current?.drag
     current+=(target-current)*(direct?1:1-Math.exp(-Math.min(90,dt)/83))
     if(Math.abs(target-current)<.002)current=target
     prev=current;previousPitch=pitch
     draw(current,pitch)
     if(current!==target)wake()
     else last=0
   }
   function canvas(size){
     const el=document.createElement('canvas')
     el.width=el.height=size;el.setAttribute('aria-hidden','true')
     node=el
     return el
   }
   function garment(scale){
     const sheet=document.createElement('canvas')
     sheet.width=1920*scale;sheet.height=1080*scale
     const flat=sheet.getContext('2d')
     flat.scale(scale,scale)
     flat.drawImage(img,0,0,1920,1080)
     flat.fillStyle='#791105';flat.fillRect(359,268,116,21)
     flat.font='bold 16px Arial';flat.fillStyle='#fff4d5';flat.textAlign='center'
     flat.fillText(name.toUpperCase(),416,284,100)
     return sheet
   }
   function initWorker(){return new Worker(new URL('./vest-worker.js',import.meta.url),{type:'module'})}
   function display(method){
     prev=Infinity;previousPitch=Infinity;busy=false;last=0
     node.dataset.renderer=method;host.replaceChildren(node);wake()
   }
   function software(){
     if(dead)return
     release();release=()=>{}
     renderer?.dispose();renderer=null;worker?.terminate();worker=null
     const size=mobile?(modest?240:320):546
     const target=canvas(size),ctx=target.getContext('2d')
     rate=mobile?1000/(modest?20:24):0
     let recycle
     function pixels(){
       const sheet=garment(mobile?.5:1)
       return sheet.getContext('2d').getImageData(0,0,sheet.width,sheet.height).data
     }
     function local(){
       if(dead)return
       worker?.terminate();worker=null
       const render=makeRenderer(pixels(),size,mobile)
       if(mobile)rate=1000/18
       draw=(yaw,pitch)=>ctx.putImageData(new ImageData(render(yaw,pitch),size,size),0,0)
       display('canvas')
     }
     try{
       worker=initWorker()
       worker.onerror=local
       worker.onmessage=({data})=>{
         if(dead)return
         if(active)ctx.putImageData(new ImageData(data,size,size),0,0)
         else prev=Infinity
         recycle=data;busy=false;wake()
       }
       const texture=pixels()
       worker.postMessage({texture,size,compact:mobile},[texture.buffer])
       draw=(yaw,pitch)=>{
         busy=true
         worker.postMessage({yaw,pitch,recycle},recycle?[recycle.buffer]:[])
         recycle=null
       }
       display('worker')
     }catch{local()}
   }
   function init(){
     if(dead||started||!img.naturalWidth)return
     started=true
     if(!mobile||!window.WebGLRenderingContext){software();return}
     function setup(mesh){
       if(dead)return
       worker?.terminate();worker=null
       const target=canvas(modest?320:448)
       try{renderer=createVestGL(target,mesh,garment(modest?.5:1),modest)}catch{}
       if(!renderer){software();return}
       function lost(e){e.preventDefault();software()}
       target.addEventListener('webglcontextlost',lost)
       release=()=>target.removeEventListener('webglcontextlost',lost)
       draw=renderer.draw
       display('webgl')
     }
     try{
       // Build the grid and normals once, off the main thread.
       worker=initWorker()
       worker.onmessage=e=>setup(e.data)
       worker.onerror=software
       worker.postMessage({mesh:true,width:modest?48:68,height:modest?56:82})
     }catch{setup(vestMesh(44,48))}
   }
   const watch=new IntersectionObserver(([e])=>{
     active=e.isIntersecting
     if(active){last=0;init();wake()}
     else{cancelAnimationFrame(frame);frame=0}
   })
   watch.observe(host)
   img.decoding='async'
   img.onload=()=>{
     if(dead)return
     if(active)init()
     else if(window.requestIdleCallback)job=window.requestIdleCallback(init,{timeout:2400})
     else timer=setTimeout(init,1200)
   }
   img.src='/img/rompi.webp'
   document.addEventListener('visibilitychange',wake)
   return()=>{
     dead=true;img.onload=null;notify.current=null;cancelAnimationFrame(frame)
     clearTimeout(timer);if(job)window.cancelIdleCallback(job)
     document.removeEventListener('visibilitychange',wake)
     watch.disconnect();release();worker?.terminate();renderer?.dispose();host.replaceChildren()
   }
 },[name,notify,paused,progress])
 function spin(){angle.current+=Math.PI;notify.current?.()}
 return <div className="model">
  <div className="orbit-lines" aria-hidden="true"><i/><i/><i/></div>
  <button className="vest" aria-label="Putar rompi Kayumas 180 derajat" onPointerDown={e=>{
     gesture.current={x:e.clientX,initial:angle.current,drag:false}
     e.currentTarget.setPointerCapture(e.pointerId)
   }} onPointerMove={e=>{
     const g=gesture.current;if(!g)return
     const dx=e.clientX-g.x
     if(Math.abs(dx)>4)g.drag=true
     if(g.drag){angle.current=g.initial+dx*.016;notify.current?.()}
   }} onPointerCancel={()=>gesture.current=null} onPointerUp={()=>{
     if(gesture.current&&!gesture.current.drag)spin()
     gesture.current=null
   }} onClick={e=>{if(!e.detail)spin()}} onKeyDown={e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle.current+=e.key==='ArrowLeft'?-.36:.36;notify.current?.()}
   }}><span className="vest-surface" ref={surface}/></button>
  <button className="spin-vest" onClick={spin}><Rotate3D size={20}/> Putar rompi</button>
 </div>
}
const story=[
 ['KKN Kayumas',true],
 ['mempertemukan 13 mahasiswa Universitas Jember dan Universitas dr. Soebandi dengan warga Desa Kayumas, Situbondo.'],
 ['Selama 35 hari, kami merancang'],
 ['website potensi desa dan UMKM,',true],
 ['mengadakan penyuluhan'],
 ['SEHATI di Posyandu ILP,',true],
 ['dan mengolah kulit kopi menjadi'],
 ['pupuk organik cair.',true]
]
export function About({paused,name}){
 const progress=useRef(0),root=useRef(),copy=useRef(),notify=useRef(null)
 useEffect(()=>{
  const el=root.current,words=copy.current.querySelectorAll('.word')
  const model=el.querySelector('.model'),hills=el.querySelector('.hills'),lines=el.querySelector('.landscape svg')
  const orbit=el.querySelector('.orbit-lines')
  let raf=0,prev=-2,visible=false,top,span,height,mobile,narrow
  function paint(){
    raf=0
    const p=Math.min(1,Math.max(0,(scrollY+.16*height-top)/span))
    if(prev===p)return
    progress.current=p
    const deep=paused?0:p*p*(3-2*p)
    if(mobile){
      // Change only the composited layers. Inherited variables used to invalidate every word.
      if(narrow)model.style.transform='scale('+(.9+deep*.125).toFixed(4)+')'
      else model.style.transform='translateZ('+(-58+deep*100)+'px) translateY('+((.5-deep)*26)+'px)'
      orbit.style.transform='rotate('+(33*deep).toFixed(2)+'deg)'
      hills.style.transform='scale('+(1+deep*.23).toFixed(4)+')'
      lines.style.transform='scale('+(1+deep*.41).toFixed(4)+')'
    }else{
      el.style.setProperty('--depth',deep.toFixed(4))
      el.style.setProperty('--focus',paused?0:Math.sin(p*Math.PI).toFixed(4))
    }
    const cursor=paused?words.length+3:p*1.11*words.length
    const last=prev*1.11*words.length
    const start=prev<0?0:Math.max(0,Math.floor(Math.min(cursor,last)-2.4))
    const end=prev<0?words.length:Math.min(words.length,Math.ceil(Math.max(cursor,last)))
    for(let i=start;i<end;i++){
      const fill=Math.max(0,Math.min(1,(cursor-i)/2.4))
      words[i].style.opacity=(.34+fill*.66).toFixed(3)
    }
    prev=p
    notify.current?.()
  }
  function scroll(){if(visible&&!raf)raf=requestAnimationFrame(paint)}
  function measure(){
    const r=el.getBoundingClientRect()
    top=scrollY+r.top;height=innerHeight;span=Math.max(1,r.height-height)+.075*height
    mobile=motionProfile().mobile;narrow=r.width<=760
    for(const layer of [model,hills,lines,orbit])layer.style.removeProperty('transform')
    if(mobile){el.style.removeProperty('--depth');el.style.removeProperty('--focus')}
    prev=-2;paint()
  }
  const eye=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)measure()})
  const resize=new ResizeObserver(measure)
  eye.observe(el);resize.observe(el);resize.observe(document.querySelector('.cover'))
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure)
  return()=>{eye.disconnect();resize.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure)}
 },[paused])
 return <section className="about" id="tentang" ref={root}>
  <div className="pinned"><Ambient variant="air-about"/><div className="wrap">
    <div className="narration">
     <h2>Tentang Kami</h2>
     <p ref={copy}>{story.flatMap(([line,mark],i)=>line.split(' ').map((s,j)=><span key={i+'-'+j}><span className={'word '+(mark?'mark':'')}>{s}</span>{' '}</span>))}</p>
    </div>
    <Vest progress={progress} notify={notify} paused={paused} name={name}/>
  </div></div>
 </section>
}
const other=[
 ['Edukasi di sekolah','Kami membahas cara mencegah perundungan di SDN 5 dan SDN 4 Kayumas. Siswa juga berlatih mencuci tangan di SDN 5 dan menyikat gigi di SDN 4.'],
 ['Penyuluhan bahaya narkoba','Di SMP Negeri 3 Arjasa, kami berdiskusi dengan siswa tentang dampak penyalahgunaan narkoba dan cara mencegahnya.'],
 ['Pemeriksaan kesehatan siswa','Tim kami mendampingi tenaga kesehatan Desa Kayumas memeriksa dan mencatat kondisi kesehatan siswa di beberapa sekolah.'],
 ['Pendataan warga','Bersama perangkat desa, kami mencocokkan data penduduk dengan kondisi di lapangan di Dusun Tanah Merah dan Tunggul Gunung.'],
 ['Kerja bakti dan karnaval','Kami ikut memperbaiki jalan bersama warga Dusun Kayumas. Menjelang Hari Kemerdekaan, kami juga mendokumentasikan karnaval dan pentas seni SDN 5 Kayumas.']
]
export function Extra(){
 const [which,open]=useState(0)
 return <div className="extra" data-reveal="">
  <div className="collage">
   <span className="orbit"/><img className="group-a" src="/img/kompak.webp" alt="Kebersamaan tim KKN Kayumas" loading="lazy"/>
   <img className="group-b" src="/img/semuaanggota2.webp" alt="" loading="lazy"/>
  </div>
  <div><h3>Kegiatan pendukung</h3>
  {other.map(([t,desc],i)=><div className="support" key={t}><button aria-expanded={i===which} onClick={()=>open(i===which?-1:i)}>{t}<span>{i===which?'−':'+'}</span></button>
    {i===which&&<p>{desc}</p>}</div>)}</div>
 </div>
}





