'use client'
import {useEffect,useRef,useState} from 'react'
import {Play,Pause,SkipForward,Volume2,VolumeX,Music2,X} from 'lucide-react'
const tracks=[['Banda Neira','Sampai Jadi Debu','sampai-jadi-debu.mp3?v=55fb6223'],['TULUS','Nala','nala.mp3']]
export default function Player({movie}){
 const audio=useRef(),box=useRef(),wish=useRef(true),idx=useRef(0),blocked=useRef(false)
 const [playing,set]=useState(false),[n,pick]=useState(0),[open,expand]=useState(false),[vol,volume]=useState(.5),[error,warn]=useState('')
 const oldVolume=useRef(.5)
 function start(){
  const a=audio.current
  if(!a||blocked.current||!wish.current)return
  warn('')
  a.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')warn('Lagu gagal dimuat. Coba putar lagi.')})
 }
 function choose(i){
  const a=audio.current
  idx.current=i;pick(i);wish.current=true
  a.src='/audio/'+tracks[i][2]
  start()
 }
 function toggle(){
  if(audio.current.paused){wish.current=true;start()}
  else{wish.current=false;audio.current.pause()}
 }
 function change(v){
  audio.current.volume=v;audio.current.muted=v===0;volume(v)
  if(v)oldVolume.current=v

 }
 useEffect(()=>{
  change(.5)
  choose(Math.random()<.5?0:1)
  const a=audio.current
  function gesture(e){
    if(!box.current?.contains(e.target)&&!e.target.closest?.('[data-film]')&&a.paused)start()
  }
  const outside=e=>{if(!box.current?.contains(e.target))expand(false)}
  const key=e=>{if(e.key==='Escape')expand(false);else if(!e.repeat)gesture(e)}
  const events=['pointerdown','pointerup','touchend','click']
  events.forEach(t=>document.addEventListener(t,gesture,{capture:true,passive:true}));document.addEventListener('keydown',key)
  document.addEventListener('pointerdown',outside)
  return()=>{a.pause();events.forEach(t=>document.removeEventListener(t,gesture,true));document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)}
 },[])
 useEffect(()=>{
   const was=blocked.current;blocked.current=movie
   if(movie){audio.current.pause();expand(false)}
   else if(was)start()
 },[movie])
 return <div className="player" ref={box}>
  <audio ref={audio} autoPlay playsInline preload="auto" onPlay={e=>{if(blocked.current||!wish.current)e.currentTarget.pause()}} onPlaying={()=>set(true)} onPause={()=>set(false)} onEnded={()=>choose(1-idx.current)}/>
  <button className="listen" aria-expanded={open} aria-label="Pengaturan musik" title="Musik" onClick={()=>{expand(!open);if(!open&&audio.current.paused)start()}}>
   {playing?<span className="soundbars">{[1,2,3,4,5].map(i=><i key={i}/>)}</span>:<Music2 size={20}/>}
  </button>
  <button className="quick" title={playing?'Jeda musik':'Putar musik'} aria-label={playing?'Jeda musik':'Putar musik'} onClick={toggle}>{playing?<Pause size={14} fill="currentColor"/>:<Play size={14} fill="currentColor"/>}</button>
  {open&&<div className="player-box" role="group" aria-label="Pemutar musik">
   <button className="small-close" aria-label="Tutup pemutar musik" onClick={()=>expand(false)}><X size={18}/></button>
   <div className="title-track"><span className={'disc '+(playing?'rolling':'')}/><div><strong>{tracks[n][1]}</strong><span>{tracks[n][0]}</span></div></div>
   <div className="mix">
    <button aria-label={playing?'Jeda lagu':'Putar lagu'} onClick={toggle}>{playing?<Pause size={20} fill="currentColor"/>:<Play size={20} fill="currentColor"/>}</button>
    <button aria-label="Ganti lagu" onClick={()=>choose(1-n)}><SkipForward size={21} fill="currentColor"/></button>
    <button aria-label={vol?'Bisukan musik':'Aktifkan suara'} onClick={()=>change(vol?0:oldVolume.current)}>{vol?<Volume2 size={19}/>:<VolumeX size={19}/>}</button>
    <input type="range" min="0" max="100" aria-label="Volume musik" value={Math.round(vol*100)} onChange={e=>change(e.target.value/100)}/><output>{Math.round(vol*100)}%</output>
   </div>{error&&<span role="status">{error}</span>}
  </div>}
 </div>
}

