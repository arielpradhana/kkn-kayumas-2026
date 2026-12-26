'use client'
import Ambient from './Ambient'
import {useEffect,useRef,useState} from 'react'
import {Rotate3D,Play,ExternalLink} from 'lucide-react'
import {makeRenderer} from './vest'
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
function Vest({progress,paused,name}){
 const canvas=useRef(),angle=useRef(0),gesture=useRef(null)
 useEffect(()=>{
   let frame,dead=false,watch,worker
   const img=new Image(),node=canvas.current
   img.onload=()=>{
     if(dead)return
     const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1080
     const flat=sheet.getContext('2d')
     flat.drawImage(img,0,0,1920,1080)
     flat.fillStyle='#791105';flat.fillRect(359,268,116,21)
     flat.font='bold 16px Arial';flat.fillStyle='#fff4d5';flat.textAlign='center'
     flat.fillText(name.toUpperCase(),416,284,100)
     const texture=flat.getImageData(0,0,1920,1080).data
     const size=innerWidth<760?384:546
     node.width=node.height=size
     const ctx=node.getContext('2d'),out=ctx.createImageData(size,size)
     let prev=Infinity,current=-.27,active=false,busy=false,render
     function paint(pixels){
       if(dead)return
       out.data.set(pixels);ctx.putImageData(out,0,0);busy=false
     }
     function fallback(){
       worker?.terminate();worker=null;busy=false;prev=Infinity
       render=makeRenderer(texture,size)
     }
     // Keep the drag physics and document scrolling independent from the rasterizer.
     try{
       worker=new Worker(new URL('./vest-worker.js', import.meta.url),{type:'module'})
       worker.onmessage=e=>paint(e.data)
       worker.onerror=fallback
       worker.postMessage({texture,size})
     }catch{fallback()}
     function animate(){
       if(!active||dead)return
       const p=paused?0:progress.current
       const target=-.27+Math.PI*2.06*p+angle.current
       current+=(target-current)*(paused||gesture.current?1:.18)
       if(!busy&&Math.abs(current-prev)>.002){
        const pitch=-.018-.093*Math.sin(p*Math.PI*2)
        if(worker){busy=true;worker.postMessage({yaw:current,pitch})}
        else paint(render(current,pitch))
        prev=current
       }
       frame=requestAnimationFrame(animate)
     }
     watch=new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active){cancelAnimationFrame(frame);animate()}},{rootMargin:'80px'})
     watch.observe(node)
   }
   img.src='/img/rompi.webp'
   return()=>{dead=true;cancelAnimationFrame(frame);watch?.disconnect();worker?.terminate()}
 },[paused,name,progress])
 function spin(){angle.current+=Math.PI}
 return <div className="model">
  <div className="orbit-lines" aria-hidden="true"><i/><i/><i/></div>
  <button className="vest" aria-label="Putar rompi Kayumas 180 derajat" onPointerDown={e=>{
     gesture.current={x:e.clientX,initial:angle.current,drag:false}
     e.currentTarget.setPointerCapture(e.pointerId)
   }} onPointerMove={e=>{
     const g=gesture.current;if(!g)return
     const dx=e.clientX-g.x
     if(Math.abs(dx)>4)g.drag=true
     if(g.drag)angle.current=g.initial+dx*.016
   }} onPointerCancel={()=>gesture.current=null} onPointerUp={()=>{
     if(gesture.current&&!gesture.current.drag)spin()
     gesture.current=null
   }} onClick={e=>{if(!e.detail)spin()}} onKeyDown={e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle.current+=e.key==='ArrowLeft'?-.36:.36}
   }}><canvas ref={canvas}/></button>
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
 const progress=useRef(0),root=useRef(),copy=useRef()
 useEffect(()=>{
  const el=root.current,words=copy.current.querySelectorAll('.word')
  let raf,prev=-2
  function paint(){
    const r=el.getBoundingClientRect()
    const span=Math.max(1,r.height-innerHeight)
    const p=Math.min(1,Math.max(0,(.16*innerHeight-r.top)/(span+.075*innerHeight)))
    if(prev===p)return
    progress.current=p;prev=p
    const deep=paused?0:p*p*(3-2*p)
    el.style.setProperty('--depth',deep.toFixed(4))
    el.style.setProperty('--focus',paused?0:Math.sin(p*Math.PI).toFixed(4))
    const cursor=paused?words.length+3:p*1.11*words.length
    words.forEach((w,i)=>w.style.setProperty('--fill',Math.max(0,Math.min(1,(cursor-i)/2.4))))
  }
  const scroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
  paint();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll)
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll)}
 },[paused])
 return <section className="about" id="tentang" ref={root}>
  <div className="pinned"><Ambient variant="air-about"/><div className="wrap">
    <div className="narration">
     <h2>Tentang Kami</h2>
     <p ref={copy}>{story.flatMap(([line,mark],i)=>line.split(' ').map((s,j)=><span key={i+'-'+j}><span className={'word '+(mark?'mark':'')}>{s}</span>{' '}</span>))}</p>
    </div>
    <Vest progress={progress} paused={paused} name={name}/>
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





