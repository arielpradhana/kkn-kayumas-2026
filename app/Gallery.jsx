'use client'
import Ambient from './Ambient'
import {useState,useRef,useEffect} from 'react'
import localIndex from './album-index.json'
import {Coffee, MapPin, TreePine, CalendarDays, Camera, UsersRound, HeartPulse, School, MoonStar, Mountain, Shirt, Globe2, PartyPopper, MessagesSquare, Leaf, BookOpen, Tent, Download, Play,FolderOpen, ChevronLeft, ChevronRight, Image as ImageIcon, Images, Film, Maximize2, Shuffle, RefreshCw, ArrowDownWideNarrow} from 'lucide-react'
import {photos,driveId,folders,subalbums,videos,journal} from './data'
import Modal from './Modal'
import Title from './Title'
const drive='https://drive.google.com/'
const folderUrl=id=>drive+'drive/folders/'+id
const fileUrl=id=>drive+'file/d/'+id+'/view'
const root={name:'Semua album',id:driveId}
const tabs=[['Foto pilihan',Images],['Album Drive',FolderOpen],['Jurnal 35 Hari',Film]]

// Keep the selection stable while changing tabs. Avoid repeating the last cover.
function drawPhotos(previous){
 const pool=photos.slice()
 let old=previous?.[0]
 try{old=old||JSON.parse(sessionStorage.getItem('kayumas-cover'))}catch{}
 for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 const lead=pool.findIndex(p=>p.name!==old?.name&&p.id&&p.name!=='Satu lingkaran, banyak langkah')
 const first=pool.splice(Math.max(0,lead),1)[0]
 const wide=pool.findIndex(p=>p.src||/balai desa|halaman sekolah|di sekolah/i.test(p.name))
 const next=[first,...pool.splice(wide,1),...pool.slice(0,10)]
 try{sessionStorage.setItem('kayumas-cover',JSON.stringify(first))}catch{}
 return next
}

function Photo({file,large=false}){
 const [tries,retry]=useState(0)
 if(file.src)return <img src={file.src} alt={file.name} loading={large?'eager':'lazy'}/>
 const w=large?'1600':'700'
 if(tries>1||file.kind==='video'&&large)return large?<iframe className="drive-item" src={drive+'file/d/'+file.id+'/preview'} title={file.name} allowFullScreen/>:<span className="failed"><ImageIcon/>{file.name}</span>
 return <img style={{objectPosition:file.position}} referrerPolicy="no-referrer" loading={large?'eager':'lazy'} src={tries===0?'https://lh3.googleusercontent.com/d/'+file.id+'=w'+w:drive+'thumbnail?id='+file.id+'&sz=w'+w} alt={file.name} onError={()=>retry(n=>n+1)}/>
}
function Lightbox({list,initial,close}){
 const [n,set]=useState(initial),f=list[n],touch=useRef(null)
 function next(delta){set(old=>(old+delta+list.length)%list.length)}
 useEffect(()=>{
   const key=e=>{if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}
   document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)
 },[list.length])
 return <Modal kind="viewer" title={f.name} close={close}>
  <div className="full-photo" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{
    const d=touch.current-e.changedTouches[0].clientX;if(Math.abs(d)>48)next(d>0?1:-1)
  }}>
   <Photo key={f.src||f.id} file={f} large/>
   {list.length>1&&<><button className="prev" aria-label="Sebelumnya" onClick={()=>next(-1)}><ChevronLeft/></button>
   <button className="next" aria-label="Berikutnya" onClick={()=>next(1)}><ChevronRight/></button></>}
  </div>
  <div className="caption"><span>{n+1} / {list.length}</span><strong>{f.name}</strong>{f.id?<a className="btn glass" href={fileUrl(f.id)} target="_blank" rel="noreferrer">Buka di Drive</a>:<a className="btn glass" href={f.src} download><Download/>Unduh</a>}</div>
 </Modal>
}
function PhotoGrid({list,curated=false}){
 const [max,more]=useState(12),[viewer,pick]=useState(null)
 if(!list.length&&!viewer)return null
 return <>
  <div className={curated?"tiles curated":"tiles"}>{list.slice(0,max).map((f,i)=><button key={f.src||f.id} className="photo" aria-label={'Buka '+f.name} onClick={()=>pick({list,initial:i})}>
    <Photo file={f}/><span className="hover"><Maximize2 size={20}/>{f.name}</span>{f.kind==='video'&&<span className="play"><Play fill="currentColor"/></span>}
   </button>)}</div>
   {max<list.length&&<div className="more-wrap"><button className="btn wine" onClick={()=>more(m=>m+24)}>Lihat {Math.min(24,list.length-max)} lainnya</button></div>}
   {viewer&&<Lightbox list={viewer.list} initial={viewer.initial} close={()=>pick(null)}/>}
 </>
}
const badges=[
 [/posyandu/i,HeartPulse],[/tebing/i,Mountain],[/vest/i,Shirt],[/milkyway/i,MoonStar],[/website/i,Globe2],[/pdd/i,Camera],[/karnaval/i,PartyPopper],[/rapat|secret/i,MessagesSquare],[/week/i,CalendarDays],[/bocil|ciwi/i,UsersRound],[/last day/i,Tent]
]
function AlbumIcon({album}){
 const day=Number(album.name.match(/day (\d+)/i)?.[1])
 const Icon=day?({1:MapPin,2:MessagesSquare,3:HeartPulse,4:Leaf,5:TreePine,7:MapPin,8:Coffee,9:Coffee,10:School,11:UsersRound,12:TreePine,14:Leaf,17:School,19:Leaf,21:BookOpen,22:Globe2,24:HeartPulse,26:HeartPulse,29:PartyPopper,31:Coffee,34:PartyPopper}[day]||CalendarDays):badges.find(([pattern])=>pattern.test(album.name))?.[1]||Camera
 return <span className="album-mark" aria-hidden="true"><Icon size={22} strokeWidth={1.65}/></span>
}
function indexed(folder){
 return (localIndex[folder.id]||[]).map((key,i)=>{
   const video=key.startsWith('!')
   return {id:video?key.slice(1):key,name:folder.name+' · '+(video?'Video ':'Foto ')+(i+1),kind:video?'video':'photo'}
 })
}
function Drive(){
 const [tree,path]=useState([root]),[catalog,update]=useState({}),[view,change]=useState(false)
 const [byName,sortByName]=useState(false),[loading,setLoading]=useState(false)
 const here=tree.at(-1),idx=here.id,content=catalog[idx],pending=!content
 const files=content?.files||[]
 const fallback=idx===driveId?folders:subalbums[idx]||[]
 const children=files.filter(f=>f.kind==='folder')
 const order=(a,b)=>Number(!/^day /i.test(a.name))-Number(!/^day /i.test(b.name))||a.name.localeCompare(b.name,'id',{numeric:true})
 const unique=xs=>[...new Map(xs.map(x=>[x.id,x])).values()]
 const api=content?.mode==='api'
 // The server already sorted the entire album by its Drive creation time.
 const albums=api ? children : unique([...fallback,...children])
 if(!api||byName)albums.sort(order)
 const live=files.filter(f=>f.kind!=='folder')
 const media=api ? live : unique([...indexed(here),...live])
 if(api&&byName)media.sort(order)
 const samples=!media.length&&idx!==driveId?albums.flatMap(a=>indexed(a).slice(0,6)):[]
 const preview=media.length?media:samples
 const anchor=useRef(null),reload=useRef(null)
 const embed=view
 useEffect(()=>{
   if(view)return
   const query=new URLSearchParams({path:tree.map(f=>f.id).join('/')})
   let active=true,controller=null,lastCheck=0
   async function check(force=false){
     if(!active||controller)return
     lastCheck=Date.now()
     controller=new AbortController()
     const current=controller
     const timeout=setTimeout(()=>current.abort(),22000)
     setLoading(true)
     let data
     try{
       const res=await fetch('/api/album?'+query+(force?'&refresh=1':''),{
         signal:current.signal,cache:'no-store'
       })
       if(!res.ok)throw Error('Gagal memuat daftar')
       data=await res.json()
       if(!Array.isArray(data.files))throw Error('Daftar tidak valid')
     }catch{
       data={files:[],mode:'offline'}
     }finally{
       clearTimeout(timeout)
       controller=null
     }
     if(!active)return
     update(old=>{
       const previous=old[idx]
       // Keep the last successful listing while a transient failure is reported.
       if(previous?.mode==='api' && data.mode!=='api'){
         return {...old,[idx]:{...previous,stale:true}}
       }
       return {...old,[idx]:data}
     })
     setLoading(false)
   }
   reload.current=()=>check(true)
   check()
   function automatic(){
     if(document.visibilityState==='visible'&&Date.now()-lastCheck>=55000)check()
   }
   const timer=setInterval(automatic,60000)
   document.addEventListener('visibilitychange',automatic)
   return()=>{
     active=false
     controller?.abort()
     clearInterval(timer)
     document.removeEventListener('visibilitychange',automatic)
     reload.current=null
   }
 },[tree,idx,view])
 function jump(t){path(t);change(false);anchor.current.scrollIntoView({block:'start'})}
 return <div className="drive" ref={anchor}>
   <div className="browser-bar">
    <div className="crumbs">{tree.map((f,i)=><span key={f.id}>{i>0&&<ChevronRight size={16}/>}<button onClick={()=>jump(tree.slice(0,i+1))}>{f.name}</button></span>)}</div>
    {!embed&&api&&<button type="button" title={byName?'Urutkan dari yang terbaru':'Urutkan berdasarkan nama'} onClick={()=>sortByName(v=>!v)}
      style={{display:'inline-flex',alignItems:'center',gap:7,fontWeight:700,padding:'9px 0'}}>
      <ArrowDownWideNarrow size={17}/>{byName?'Nama A–Z':'Terbaru'}
    </button>}
    {!embed&&<button className="sync" disabled={loading} title="Muat ulang album" aria-label="Muat ulang album" onClick={()=>reload.current?.()}><RefreshCw size={17} className={loading?'spin':''}/></button>}
    <a target="_blank" rel="noreferrer" href={folderUrl(idx)}><FolderOpen size={18}/> Buka di Drive</a>
   </div>
   {pending&&!albums.length&&!preview.length&&<div role="status" className="pending">Membuka {here.name}…</div>}
   {!embed&&!pending&&(content.stale||!api||content.partial)&&<p className="album-note" role="status">
    {content.stale||content.mode==='offline'?'Drive belum bisa diperbarui. Menampilkan daftar tersimpan.':'Pratinjau terbatas. Beberapa unggahan mungkin belum terlihat.'}
   </p>}
   {!embed&&idx===driveId&&!!media.length&&<PhotoGrid list={media} key={idx}/>}
   {!embed&&albums.length>0&&<div className={idx===driveId?'folders collections':'folders nested'} style={idx===driveId&&media.length?{marginTop:24}:undefined}>{albums.map(a=><button key={a.id} onClick={()=>jump([...tree,a])}>{idx===driveId?<AlbumIcon album={a}/>:<FolderOpen size={19}/>}<span>{a.name}</span></button>)}</div>}
   {!embed&&!!samples.length&&<p className="album-note">Sekilas dari subfolder</p>}
   {!embed&&idx!==driveId&&<PhotoGrid list={preview} key={idx}/>}
   {!embed&&!pending&&!preview.length&&!albums.length&&<p className="album-note">Belum ada pratinjau untuk folder ini. Coba muat ulang atau buka di Drive.</p>}
   {(!pending||albums.length>0||preview.length>0)&&<div className="drive-mode"><button onClick={()=>change(!view)}>{embed?'Kembali ke pratinjau':'Lihat folder lengkap di Google Drive'}</button></div>}
   {embed&&<iframe key={idx} className="drive-embed" title={'Google Drive · '+here.name} src={drive+'embeddedfolderview?id='+idx+'#grid'}/>}
  </div>
}
function Journal(){
 const [week,select]=useState(0)
 return <div className="journal">
   {videos.map(([id,t,desc],i)=><div className="week" key={id}>
    <button onClick={()=>select(week===i?-1:i)} aria-expanded={week===i}><span className="mono">Minggu 0{i+1}</span><strong>{t}</strong><span>{week===i?'−':'+'}</span></button>
    {week===i&&<div className="entries">
     {journal[i].map((label,k)=>{
       const day=7*i+k+1, date=day+13
       const album=folders.find(f=>f.name==='Day '+day)
       return <div className="entry" key={day}><span className="mono">Hari {day}</span><time>{date<=31?date+' Jul':(date-31)+' Agu'}</time><p>{label}</p>
        {album&&<a href={folderUrl(album.id)} target="_blank" rel="noreferrer"><Images size={16}/> Foto hari {day}</a>}</div>
     })}
     <a className="btn" href={'https://youtu.be/'+id} title={desc} target="_blank" rel="noreferrer"><Play size={15} fill="currentColor"/> Video minggu {i+1}</a>
    </div>}
   </div>)}
 </div>
}
export default function Gallery(){
 const [tab,setTab]=useState(0)
 const [picks,choose]=useState([]),ready=useRef(false)
 useEffect(()=>{if(!ready.current){choose(drawPhotos());ready.current=true}},[])
 return <section id="dokumentasi" className="section light"><Ambient variant="air-gallery"/>
  <div className="wrap">
   <div className="section-title" data-reveal=""><Title>Dokumentasi</Title>
    <p>Hari-hari kami di Kayumas, dari rapat pertama sampai malam perpisahan.</p></div>
   <div className="tab-row">{tabs.map(([name,I],i)=><button aria-pressed={tab===i} key={name} onClick={()=>setTab(i)}><I size={18}/>{name}</button>)}{!tab&&<button className="shuffle" onClick={()=>choose(drawPhotos(picks))}><Shuffle size={17}/>Acak foto</button>}</div>
   <div className="gallery" key={tab}>
    {tab===0?<PhotoGrid list={picks} curated/>:tab===1?<Drive/>:<Journal/>}
   </div>
  </div>
 </section>
}



