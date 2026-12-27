'use client'
import Ambient from './Ambient'
import {useState,useRef,useEffect} from 'react'
import localIndex from './album-index.json'
import {Coffee, MapPin, TreePine, CalendarDays, Camera, UsersRound, HeartPulse, School, MoonStar, Mountain, Shirt, Globe2, PartyPopper, MessagesSquare, Leaf, BookOpen, Tent, Download, Play, VolumeX, FolderOpen, ChevronLeft, ChevronRight, Image as ImageIcon, Images, Film, Maximize2, Shuffle, RefreshCw, ArrowDownWideNarrow} from 'lucide-react'
import {selectMedia, byAlbumName} from './galeriPilihan'
import {driveId,folders,subalbums,videos,journal} from './data'
import Modal from './Modal'
import Title from './Title'
const drive='https://drive.google.com/'
const folderUrl=id=>drive+'drive/folders/'+id
const fileUrl=id=>drive+'file/d/'+id+'/view'
const root={name:'Semua album',id:driveId}
const tabs=[['Galeri Pilihan',Images],['Galeri',FolderOpen],['Jurnal 35 Hari',Film]]

const sessionKey = 'kayumas:galeri-pilihan:v2'
function draw(pool, current) {
  let last = current
  if (!last?.length) {
    try { last = JSON.parse(sessionStorage.getItem(sessionKey)) } catch {}
  }
  const items = selectMedia(pool, Array.isArray(last) ? last : [])
  if (items.length) {
    const recent = items.map(({id,albumId})=>({id,albumId}))
    try { sessionStorage.setItem(sessionKey, JSON.stringify(recent)) } catch {}
  }
  return items
}

// Lazy-load only metadata. Shuffle locally, refreshing an expired set on
// demand without clearing the current thumbnails during a slow request.
function useFeatured(section) {
  const pool = useRef(null)
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('waiting')
  const [partial, setPartial] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let stopped = false, timeout, observer
    const controller = new AbortController()
    async function load() {
      observer?.disconnect()
      timeout = setTimeout(() => controller.abort(), 22000)
      try {
        const retry = attempt && !pool.current?.data
        const response = await fetch('/api/album?pilihan=1' + (retry ? '&refresh=1' : ''), {
          signal: controller.signal, cache: 'no-store'
        })
        if (!response.ok) throw Error('Album tidak tersedia')
        const next = await response.json()
        if (stopped) return
        if (!Array.isArray(next.photos) || !Array.isArray(next.videos)) throw Error('Daftar tidak valid')
        const selection = draw(next)
        if (!selection.length && next.partial) throw Error('Album belum siap')
        pool.current = selection.length ? {data:next, expires:Date.now()+45000} : null
        setItems(selection)
        setPartial(Boolean(next.partial))
        setStatus(selection.length ? 'ready' : 'empty')
      } catch {
        if (stopped) return
        if (pool.current) {
          setPartial(true)
          setItems(draw(pool.current.data))
          setStatus('ready')
        } else setStatus('error')
      } finally {
        clearTimeout(timeout)
      }
    }
    if (attempt || !window.IntersectionObserver) load()
    else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) load()
      }, {rootMargin:'800px 0px'})
      observer.observe(section.current)
    }
    return () => {
      stopped = true
      observer?.disconnect()
      clearTimeout(timeout)
      controller.abort()
    }
  }, [section, attempt])
  function shuffle() {
    if (status === 'waiting') return
    if (pool.current?.expires > Date.now()) setItems(draw(pool.current.data, items))
    else {
      setStatus('waiting')
      setAttempt(n => n + 1)
    }
  }
  return {items, status, shuffle, partial}
}

function Photo({file,large=false}){
 const [tries,retry]=useState(0)
 if(file.src)return <img src={file.src} alt={file.name} loading={large?'eager':'lazy'}/>
 const w=large?'1600':'700'
 if(tries>1||file.kind==='video'&&large)return large?<iframe className="drive-item" src={drive+'file/d/'+file.id+'/preview'} title={file.name} allowFullScreen/>:<span className="failed"><ImageIcon/>{file.name}</span>
 return <img style={{objectPosition:file.position}} referrerPolicy="no-referrer" loading={large?'eager':'lazy'} src={tries===0?'https://lh3.googleusercontent.com/d/'+file.id+'=w'+w:drive+'thumbnail?id='+file.id+'&sz=w'+w} alt={file.name} onError={()=>retry(n=>n+1)}/>
}
const videoUrl = file => '/api/album?' + new URLSearchParams({video:file.id, path:file.path})
const previewQuery = '(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

// A phone gets only the poster. Never assign a video URL just to check eligibility.
function FeaturedClip({file, paused}) {
 const tile = useRef(null)
 const [visible, show] = useState(false)
 const [failed, fail] = useState(false)
 useEffect(() => {
   if (failed || !window.IntersectionObserver || navigator.userAgentData?.mobile) return
   const screen = window.matchMedia(previewQuery)
   const connection = navigator.connection
   let inView = false, timer
   function update() {
     clearTimeout(timer)
     if (!inView || !screen.matches || document.hidden || connection?.saveData ||
         ['slow-2g','2g'].includes(connection?.effectiveType)) show(false)
     else timer = setTimeout(() => show(true), 220)
   }
   const observer = new IntersectionObserver(entries => {
     const last = entries[entries.length-1]
     inView = last.isIntersecting && last.intersectionRatio >= .35
     update()
   }, {threshold: [0, .35]})
   observer.observe(tile.current)
   screen.addEventListener('change', update)
   connection?.addEventListener?.('change', update)
   document.addEventListener('visibilitychange', update)
   return () => {
     clearTimeout(timer)
     observer.disconnect()
     screen.removeEventListener('change', update)
     connection?.removeEventListener?.('change', update)
     document.removeEventListener('visibilitychange', update)
   }
 }, [failed])
 return <span ref={tile} style={{position:'absolute',inset:0}} aria-hidden="true">
   <Photo file={file}/>
   {visible && !paused && !failed && <MutedPreview file={file} fail={fail}/>}
 </span>
}

function MutedPreview({file, fail}) {
 const ref = useRef(null)
 const [playing, setPlaying] = useState(false)
 useEffect(() => {
   const clip = ref.current
   let disposed = false
   const stop = () => { if (!disposed) fail(true) }
   const timer = setTimeout(stop, 10000)
   const started = () => { clearTimeout(timer); setPlaying(true) }
   clip.addEventListener('playing', started)
   clip.addEventListener('error', stop)
   clip.defaultMuted = true
   clip.muted = true
   clip.src = videoUrl(file)
   clip.play().catch(stop)
   return () => {
     disposed = true
     clearTimeout(timer)
     clip.removeEventListener('playing', started)
     clip.removeEventListener('error', stop)
     clip.pause()
     clip.removeAttribute('src')
     clip.load()
   }
 }, [file.id, fail])
 return <>
   <video ref={ref} muted loop playsInline disablePictureInPicture disableRemotePlayback
     preload="metadata" tabIndex={-1}
     onTimeUpdate={e=>{const clip=e.currentTarget;if(clip.currentTime>=4)clip.currentTime=0}}
     style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',
       pointerEvents:'none',opacity:playing?1:0,transition:'opacity .24s'}}/>
   {playing && <span style={{position:'absolute',top:10,left:10,display:'grid',placeItems:'center',
     background:'#230703b8',color:'#fff3db',width:30,height:30,borderRadius:'50%'}}><VolumeX size={16}/></span>}
 </>
}

function FeaturedPlayer({file, start}) {
 const [fallback, setFallback] = useState(false)
 const player = useRef(null)
 useEffect(() => {
   if (fallback) return
   const el = player.current
   const timer = setTimeout(() => {
     if (!el.readyState) setFallback(true)
   }, 15000)
   return () => {
     clearTimeout(timer)
     el.pause()
   }
 }, [fallback])
 if (fallback) return <Photo file={file} large/>
 return <video ref={player} className="drive-item" aria-label={file.name} controls playsInline
   autoPlay={start} preload="metadata" src={videoUrl(file)}
   poster={'https://lh3.googleusercontent.com/d/'+file.id+'=w1000'}
   onError={()=>setFallback(true)}/>
}

const mediaLabel = f => f.album ? f.album + ' · ' + f.name : f.name
function Lightbox({list,initial,close,onVideo}){
 const [n,set]=useState(initial),f=list[n],touch=useRef(null)
 const [direct,setDirect]=useState(true)
 useEffect(()=>{
   if(f.kind!=='video'||!onVideo)return
   onVideo(true)
   return ()=>onVideo(false)
 },[f.kind,onVideo])
 function next(delta){setDirect(false);set(old=>(old+delta+list.length)%list.length)}
 useEffect(()=>{
   const key=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}
   document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)
 },[list.length])
 return <Modal kind="viewer" title={mediaLabel(f)} close={close}>
  <div className="full-photo" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{
    if(e.target.tagName==='VIDEO')return
    const d=touch.current-e.changedTouches[0].clientX;if(Math.abs(d)>48)next(d>0?1:-1)
  }}>
   {onVideo && f.kind==='video' ? <FeaturedPlayer key={f.id} file={f} start={direct}/> : <Photo key={f.src||f.id} file={f} large/>}
   {list.length>1&&<><button className="prev" aria-label="Sebelumnya" onClick={()=>next(-1)}><ChevronLeft/></button>
   <button className="next" aria-label="Berikutnya" onClick={()=>next(1)}><ChevronRight/></button></>}
  </div>
  <div className="caption"><span>{n+1} / {list.length}</span><strong title={mediaLabel(f)}>{mediaLabel(f)}</strong>{f.id?<a className="btn glass" href={fileUrl(f.id)} target="_blank" rel="noreferrer">Buka di Drive</a>:<a className="btn glass" href={f.src} download><Download/>Unduh</a>}</div>
 </Modal>
}
function PhotoGrid({list,curated=false,onVideo,paused}){
 const [max,more]=useState(12),[viewer,pick]=useState(null)
 if(!list.length&&!viewer)return null
 return <>
  <div className={curated?"tiles curated":"tiles"}>{list.slice(0,max).map((f,i)=><button key={f.src||f.id} className="photo" data-album={f.albumId} aria-label={(curated&&f.kind==='video'?'Putar video ':'Buka ')+mediaLabel(f)} onClick={()=>pick({list,initial:i})}>
    {curated&&f.kind==='video'?<FeaturedClip file={f} paused={paused||!!viewer}/>:<Photo file={f}/>}
    <span className="hover">{curated&&f.kind==='video'?f.album+' · Putar dengan suara':<><Maximize2 size={20}/>{f.album||f.name}</>}</span>
    {f.kind==='video'&&<span className="play"><Play fill="currentColor"/></span>}
   </button>)}</div>
   {max<list.length&&<div className="more-wrap"><button className="btn wine" onClick={()=>more(m=>m+24)}>Lihat {Math.min(24,list.length-max)} lainnya</button></div>}
   {viewer&&<Lightbox onVideo={onVideo} list={viewer.list} initial={viewer.initial} close={()=>pick(null)}/>}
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
 const unique=xs=>[...new Map(xs.map(x=>[x.id,x])).values()]
 const api=content?.mode==='api'
 // The server already sorted the entire album by its Drive creation time.
 const albums=(api ? children : unique([...fallback,...children])).sort(byAlbumName)
 const live=files.filter(f=>f.kind!=='folder')
 const media=api ? live : unique([...indexed(here),...live])
 if(api&&byName)media.sort(byAlbumName)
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
    {!embed&&api&&media.length>1&&<button type="button" title={byName?'Urutkan file dari yang terbaru':'Urutkan file berdasarkan nama'} onClick={()=>sortByName(v=>!v)}
      style={{display:'inline-flex',alignItems:'center',gap:7,fontWeight:700,padding:'9px 0'}}>
      <ArrowDownWideNarrow size={17}/>{byName?'File A–Z':'File terbaru'}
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
export default function Gallery({onVideo,paused}) {
 const [tab,setTab]=useState(0)
 const section=useRef(null)
 const {items,status,shuffle,partial}=useFeatured(section)
 const waiting=status==='waiting', retry=status==='error'||status==='empty'
 return <section id="dokumentasi" className="section light" ref={section}><Ambient variant="air-gallery"/>
  <div className="wrap">
   <div className="section-title" data-reveal=""><Title>Dokumentasi</Title>
    <p>Hari-hari kami di Kayumas, dari rapat pertama sampai malam perpisahan.</p></div>
   <div className="tab-row">
    {tabs.map(([name,I],i)=><button aria-pressed={tab===i} key={name} onClick={()=>setTab(i)}><I size={18}/>{name}</button>)}
    {tab===0&&<button type="button" className="shuffle" disabled={waiting} aria-busy={waiting} onClick={shuffle}>
     {retry?<><RefreshCw size={17}/>Coba lagi</>:<><Shuffle size={17}/>Acak lagi</>}
    </button>}
   </div>
   <div className="gallery" key={tab}>
    {tab===0?<>{waiting&&!items.length?<div className="pending" role="status">Menyiapkan galeri pilihan…</div>:
     retry?<p className="album-note" role="status">
      {status==='empty'?'Belum ada foto atau video di folder dokumentasi.':'Galeri pilihan belum bisa dimuat.'}
      {' '}<a href={folderUrl(driveId)} target="_blank" rel="noreferrer" style={{textDecoration:'underline'}}>Buka dokumentasi di Drive</a>
     </p>:<PhotoGrid list={items} curated onVideo={onVideo} paused={paused}/>}
     {partial&&items.length>0&&<p className="album-note" role="status">Sebagian album belum bisa dimuat. Foto dan video diambil dari album yang tersedia.</p>}
     </>:tab===1?<Drive/>:<Journal/>}
   </div>
  </div>
 </section>
}
