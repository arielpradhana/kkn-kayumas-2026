"use client"
import {useState,useEffect,useCallback,useRef} from 'react'
import {CalendarDays,UsersRound,Images,Play,Menu,X,Pause,RotateCcw,BookOpen,Globe2,HeartPulse,Sprout,Music2,ZoomIn,ChevronsUp,Sun,Moon} from 'lucide-react'
import {About,Cinema,AfterMovie,Extra} from './Story'
import Player from './Player'
import {cards,projects} from './data'
import Badge,{Type} from './Badge'
import Gallery from './Gallery'
import Crew from './Crew'
import Portraits from './Portraits'
import Modal from './Modal'
import Title from './Title'
import Ambient from './Ambient'
import {motionProfile,mobileQuery} from './motionProfile'
import Splash from './Splash'
const ig='https://www.instagram.com/kknkayumas2026/'
const links=[['beranda','Beranda'],['tentang','Tentang'],['program','Program Kerja'],['crew','Crew'],['dokumentasi','Galeri'],['film','After Movie']]
function Instagram(){return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.5" cy="6.6" r=".5"/></svg>}
function Topo(){
 return <svg className="topo" viewBox="0 0 1440 580" preserveAspectRatio="none" aria-hidden="true">
 {Array.from({length:29},(_,i)=><path key={i} d={'M -20 '+(25+17*i)+' C '+(260-i*4)+' '+(200+20*i)+' 166 '+(453+i*9)+' 514 '+(352+i*12)+' S 1000 '+(660+i*7)+' 1160 '+(361+i*13)+' S 1380 '+(335+i*7)+' 1520 '+(50+i*9)}/>)}
 </svg>
}
function Program(){
 const [current,set]=useState(null),[poster,zoom]=useState(false)
 const item=projects[current]
 return <section id="program" className="light section"><Ambient variant="air-program"/>
  <div className="wrap">
    <div className="section-title" data-reveal=""><Title>Program Kerja</Title>
    <p>Dari kebun kopi ke ruang digital, inilah tiga program utama kami bersama warga Kayumas.</p></div>
    <div className="projects">{projects.map((p,i)=>{
     const I=[Globe2,HeartPulse,Sprout][i]
     return <button className={'project project'+i} key={p.title} data-reveal="" onClick={()=>{zoom(false);set(i)}} style={{'--delay':i*100+'ms'}}>
      <span className="p-photo"><img loading="lazy" src={'/img/'+[p.photo,'005.jpg','003.jpg'][i]} alt=""/></span>
      <span className="prose"><span className="p-cat"><I size={18}/>{p.category}</span>
       <strong>{p.title}</strong><span className="desc">{p.desc}</span>
       {!i&&<span className="developer">Pengembang website <b>Fiqri Ariel Pradhana</b></span>}
       <span className="more"><BookOpen size={17}/> Baca cerita</span>
      </span>
     </button>})}</div><Extra/>
  </div>
  {item&&<Modal title={item.title} close={()=>set(null)} kind={poster?'poster':'story'}>
   {poster?<><button className="back-btn" onClick={()=>zoom(false)}>Kembali ke cerita</button><img className="poster-full" src={'/img/poster-'+(current+1)+'.jpg'} alt={'Poster '+item.title}/></>:<>
    <img className="group-shot" src={'/img/'+item.group} alt={item.title}/>
    <article><div className="kicker">{item.category}</div><h3>{item.title}</h3>{current===0&&<div className="developer">Pengembang website <b>Fiqri Ariel Pradhana</b></div>}<h4>{item.result}</h4><p>{item.detail}</p><p>{item.body}</p>
    <button className="btn wine" onClick={()=>zoom(true)}><ZoomIn size={18}/> Lihat poster program</button></article></>}
   </Modal>}
 </section>
}
function Beans(){
 return <div aria-hidden="true" className="drifters">{[0,1,2,3].map(i=><div key={i} className={'bean bean'+i}><span/></div>)}</div>
}
function Motion({paused}){
 useEffect(()=>{
   const els=[...document.querySelectorAll('[data-reveal]')]
   const obs=new IntersectionObserver(items=>items.forEach(x=>{
     if(x.isIntersecting){x.target.classList.add('revealed');obs.unobserve(x.target)}
   }),{threshold:.095})
   els.forEach(e=>obs.observe(e))
   return()=>obs.disconnect()
 },[])
 useEffect(()=>{
   const root=document.documentElement
   const fields=[...document.querySelectorAll('.site .landscape')]
   const beans=[...document.querySelectorAll('.bean')], hero=document.getElementById('beranda')
   const sky=hero.querySelector('.sky'),copy=hero.querySelector('.hero')
   const header=document.querySelector('header'),p=header.querySelector('.scroll-progress')
   const sections=links.map(([id])=>document.getElementById(id))
   const nav=[...header.querySelectorAll('nav a')]
   const media=matchMedia(mobileQuery)
   let profile=motionProfile(),sy=scrollY,dx=0,dy=0,px=0,py=0,id=0,lastY=-1,current=-1
   let width,height,heroHeight,extent,starts,dirty=true,lastDecor=-Infinity
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       const target=entry.target
       target.classList.toggle('motion-outside',!entry.isIntersecting)
     }
     wake()
   })
   const zones=[...document.querySelectorAll('.site main > section, .site .cover, .site .footart')]
   zones.forEach(el=>observer.observe(el))
   function measure(){
     width=root.clientWidth;height=innerHeight;heroHeight=hero.offsetHeight
     extent=Math.max(1,root.scrollHeight-height)
     starts=sections.map(section=>section.getBoundingClientRect().top+scrollY)
     dirty=false;lastY=-1
   }
   function resize(){dirty=true;wake()}
   function mode(){profile=motionProfile();dx=dy=px=py=0;resize()}
   const sizes=new ResizeObserver(resize)
   sizes.observe(document.body)
   for(const el of sections)sizes.observe(el)
   function mouse(e){
     if(paused||profile.mobile||e.pointerType!=='mouse')return
     dx=e.clientX/width-.5;dy=e.clientY/height-.5;wake()
   }
   function wake(){
     if(!id&&!document.hidden)id=requestAnimationFrame(animate)
   }
   function animate(now){
     id=0
     if(dirty)measure()
     const y=Math.max(0,scrollY)
     const moved=lastY!==y
     const {mobile,interval}=profile
     // Read the active backgrounds together, before changing any styles.
     const fieldsInView=[]
     const decorate=now-lastDecor>=interval-1
     if(!paused&&decorate&&!mobile){
       for(const f of fields){
         const bounds=f.getBoundingClientRect()
         if(bounds.bottom>0&&bounds.top<height)fieldsInView.push([f,(height-bounds.top)/(height+bounds.height)-.5])
       }
     }
     if(moved){
       p.style.transform='scaleX('+Math.min(1,y/extent)+')'
       if(lastY<0||(lastY>45)!==(y>45))header.classList.toggle('scrolled',y>45)
       lastY=y
       const active=starts.reduce((n,top,i)=>top<=y+height*.32?i:n,0)
       if(current!==active){
         nav[current]?.removeAttribute('aria-current')
         nav[active]?.setAttribute('aria-current','location')
         current=active
       }
     }
     if(paused)return
     sy=mobile?y:sy+(y-sy)*.14
     px+=(dx-px)*.055;py+=(dy-py)*.055
     if(decorate){
       lastDecor=now
       for(const [f,depth] of fieldsInView){
         f.style.setProperty('--drift',(depth*110+py*18).toFixed(2)+'px')
         f.style.setProperty('--pan',(px*38-depth*90).toFixed(2)+'px')
       }
     }
     if(sy<heroHeight+50){
       sky.style.transform='translate3d('+(px*20).toFixed(1)+'px,'+(sy*.145+py*6).toFixed(1)+'px,0)'
       copy.style.transform='translate3d(0,'+(sy*.06).toFixed(1)+'px,0)'
       if(decorate)beans.forEach((b,i)=>{
         const m=i%2?1:-1
         const frame=(([8,86,15,36][i]+Math.round(sy*.104*m))%96+96)%96
         // Only the in-focus bean needs the changing sprite during a swipe.
         if(!mobile||i===2||!b.style.backgroundPosition)
           b.style.backgroundPosition=(frame%12)/11*100+'% '+Math.floor(frame/12)/7*100+'%'
         let moveX=px*8+Math.sin(sy/height*3+i)*Math.min(32,width*.018)
         if(i===2&&width>940)moveX+=width*(.035*Math.min(1,sy/(height*.63))-.023)
         if(i===2&&width<=760)moveX+=width*.067*Math.min(1,sy/(height*.45))
         const moveY=py*14+Math.sin(sy/height*2+i)*height*(i===2?.046:.11)
         b.style.transform='translate3d('+moveX+'px,'+moveY+'px,0) rotate('+([46,-32,-43,51][i]+sy*.17*m)+'deg)'
       })
     }
     if(Math.abs(sy-y)>.06||Math.abs(px-dx)+Math.abs(py-dy)>.0009)wake()
   }
   root.classList.toggle('paused',paused)
   if(paused){sky.style.transform='none';copy.style.transform='none'}
   window.addEventListener('scroll',wake,{passive:true})
   window.addEventListener('resize',resize)
   window.addEventListener('pointermove',mouse,{passive:true})
   document.addEventListener('visibilitychange',wake)
   media.addEventListener('change',mode)
   wake()
   return()=>{
     cancelAnimationFrame(id);observer.disconnect();sizes.disconnect()
     window.removeEventListener('scroll',wake);window.removeEventListener('pointermove',mouse)
     window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',wake)
     media.removeEventListener('change',mode)
   }
 },[paused])
 return null
}
function Header({movie,paused}){
 const [dark,setDark]=useState(false)
 const switching=useRef({busy:false,pending:false})
 useEffect(()=>{
   try{if(localStorage.getItem('kayumas-theme-v4')==='dark'){document.documentElement.dataset.theme='dark';setDark(true)}}catch{}
 },[])
 function theme(e){
   const state=switching.current
   if(state.busy){state.pending=!state.pending;return}
   switchTheme(e.currentTarget)
 }
 function switchTheme(button){
   const root=document.documentElement
   const b=button.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
   const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
   const wasDark=root.dataset.theme!=='light'
   const apply=()=>{root.dataset.theme=wasDark?'light':'dark';setDark(!wasDark);try{localStorage.setItem('kayumas-theme-v4',root.dataset.theme)}catch{}}
   if(paused){apply();return}
   const circle=r=>'circle('+r+'px at '+x+'px '+y+'px)'
   const frames={clipPath:[circle(0),circle(radius)]}
   const timing={duration:785,easing:'cubic-bezier(.4,0,.15,1)',fill:'both'}
   // Never start another root snapshot while the previous one is being composited.
   const state=switching.current
   state.busy=true
   function done(){
     requestAnimationFrame(()=>{
       state.busy=false
       if(state.pending&&button.isConnected){state.pending=false;switchTheme(button)}
     })
   }
   if(document.startViewTransition){
     try{
       const t=document.startViewTransition(apply)
       t.ready.then(()=>root.animate(frames,{...timing,pseudoElement:'::view-transition-new(root)'})).catch(()=>{})
       t.finished.then(done,()=>{apply();done()})
     }catch{apply();done()}
   }else{
     if(!Element.prototype.animate){apply();done();return}
     const veil=document.createElement('div')
     veil.style.cssText='pointer-events:none;position:fixed;inset:0;z-index:60;background:'+(wasDark?'#fcf1d9':'#620d07')
     document.body.append(veil)
     veil.animate(frames,timing).onfinish=()=>{apply();veil.animate({opacity:[1,0]},240).onfinish=()=>{veil.remove();done()}}
   }
 }
 const [open,set]=useState(false)
 useEffect(()=>{
  function shut(e){if(e.key==='Escape'||!e.target.closest('header'))set(false)}
  document.addEventListener('pointerdown',shut);document.addEventListener('keydown',shut)
  return()=>{document.removeEventListener('pointerdown',shut);document.removeEventListener('keydown',shut)}
 },[])
 return <header className={open?'open':''}>
  <div className="wrap">
   <a className="brand" aria-label="KKN Kayumas 2026" href="#beranda" onClick={()=>set(false)}><img src="/img/crest.webp" alt=""/><span className="brand-ink"/></a>
   <nav className={open?'open':''} id="menu">{links.map(([id,t])=><a href={'#'+id} key={id} onClick={()=>set(false)}>{t}</a>)}</nav>
   <div className="utilities">
   <Player movie={movie}/>

   <button className="theme" aria-label={dark?'Mode terang':'Mode gelap'} title={dark?'Mode terang':'Mode gelap'} onClick={theme}>{dark?<Sun size={22}/>:<Moon size={20}/>}</button>
   <button aria-label={open?'Tutup menu':'Buka menu'} className="mobile-menu" aria-expanded={open} aria-controls="menu" onClick={()=>set(v=>!v)}>{open?<X/>:<Menu/>}</button></div>
  </div><div className="scroll-progress"/>
 </header>
}
export default function Home(){
 const [intro,showIntro]=useState(true),[paused,pause]=useState(false),[selection,pick]=useState({index:0}),[movie,watch]=useState(false)
 const [galleryVideo,setGalleryVideo]=useState(false)
 const finish=useCallback(()=>showIntro(false),[])
 useEffect(()=>{
   if(matchMedia('(prefers-reduced-motion:reduce)').matches){pause(true);finish()}
   if(location.hash&&location.hash!=='#beranda')finish()
   else if(!location.hash){
    const before=history.scrollRestoration
    history.scrollRestoration='manual'
    window.scrollTo({top:0,behavior:'instant'})
    return()=>{history.scrollRestoration=before}
   }
 },[finish])
 useEffect(()=>{document.body.classList.toggle('intro-playing',intro)
  return()=>document.body.classList.remove('intro-playing')},[intro])
 function selectCard(p){pick({index:cards.findIndex(t=>t.id===p.id)});location.hash='beranda';window.scrollTo({top:0,behavior:paused?'instant':'smooth'})}
 return <>
  <Motion paused={paused}/>
  <div inert={intro||undefined} className={intro?'site waiting':'site ready'}>
  <Header movie={movie||galleryVideo} paused={paused}/>
  <main><div className="cover"><section id="beranda">
     <div className="sky"/><div className="vignette"/><div className="sun"/><div className="leak"/><Topo/>
     <div className="embers" aria-hidden="true">{Array.from({length:42},(_,i)=><i key={i} style={{left:(i*47.04%100)+'%',top:((i*13.73)%99)+'%',animationDuration:(6+i%9)+'s',animationDelay:-(i*2.7%11)+'s','--size':i%6===0?'4px':'2px'}}/>)}</div>
     <div className="wrap hero">
      <div className="hero-copy">
       <div className="partners"><img src="/img/mitra.webp" alt="Situbondo Naik Kelas, Universitas Jember, Universitas dr. Soebandi Jember, dan KKN Kayumas"/></div>
       <h1><Type alt="KKN Kolaboratif 2026 Kayumas, Desa Kayumas, Kecamatan Arjasa, Kabupaten Situbondo"/><i className="glint g1"/><i className="glint g2"/></h1>
       <div className="postmark"><span>35 hari di lereng Ijen</span></div>
       <p>Kami datang bertiga belas dari Jember. Di antara kebun kopi dan ruang kelas, kami menemukan rumah kedua.</p>
       <div className="actions">
        <a className="btn gold" href="#dokumentasi"><Images/>Lihat Dokumentasi</a>
        <a className="btn glass" href="#crew"><UsersRound/>Kenali Crew</a>
       </div>
      </div>
     </div>
   <Beans/>
   <div className="wrap hero-foot"><div className="date"><CalendarDays size={18}/>14 Juli – 18 Agustus 2026</div><a className="scroll-link" href="#tentang"><i/>Gulir untuk menjelajah</a><div className="foot-actions"><button className="toggle" title={paused?'Jalankan animasi':'Jeda animasi'} aria-label={paused?'Jalankan animasi':'Jeda animasi'} onClick={()=>pause(!paused)}>{paused?<Play size={16} fill="currentColor"/>:<Pause size={16} fill="currentColor"/>}</button><button className="replay" onClick={()=>{window.scrollTo({top:0,behavior:"instant"});showIntro(true)}}><RotateCcw size={16}/>Putar intro</button></div></div>
  </section>
  <Badge selection={selection} active={!intro&&!movie} paused={paused}/>
  </div>
  <About name={cards[selection.index].nick} paused={paused}/>
  <Portraits paused={paused}/><Program/>
  <Crew onChoose={selectCard} paused={paused||movie}/><Gallery onVideo={setGalleryVideo} paused={intro||paused||movie}/><Cinema open={()=>watch(true)}/></main>
  <footer><div className="footart"><Ambient variant="air-footer"/>
   <div data-reveal=""><Type alt="KKN Kolaboratif 2026 Kayumas"/>
   <p className="farewell">Sampai jumpa lagi, Kayumas!</p><div className="social"><a href={ig} target="_blank" rel="noopener noreferrer"><Instagram/> Instagram</a><a href="https://www.tiktok.com/@kknkayumas2026" target="_blank" rel="noopener noreferrer"><Music2 size={19}/>TikTok</a></div></div>
  </div>
  <div className="wrap bottom"><span>© 2026 KKN Kolaboratif Desa Kayumas</span><span>Website ini dikembangkan oleh <b>Fiqri Ariel Pradhana</b></span><a href="#beranda">Kembali ke atas <ChevronsUp size={19}/></a></div>
  </footer>
  </div>
  {intro&&<Splash finish={finish}/>}
  {movie&&<AfterMovie close={()=>watch(false)}/>}
 </>
}
