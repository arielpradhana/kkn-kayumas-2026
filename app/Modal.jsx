'use client'
import {useEffect,useRef} from 'react'
import {X} from 'lucide-react'
export default function Modal({children,kind,title,close}){
 const dialog=useRef(null)
 useEffect(()=>{
   const el=dialog.current;el.showModal()
   return ()=>el.close()
 },[])
 useEffect(()=>{dialog.current.scrollTop=0},[kind])
 return <dialog aria-label={title} ref={dialog} className={kind} onCancel={close} onClick={e=>{
   if(e.target===e.currentTarget){const b=e.currentTarget.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}
 }}><button className="close" aria-label="Tutup" onClick={close}><X/></button>{children}</dialog>
}
