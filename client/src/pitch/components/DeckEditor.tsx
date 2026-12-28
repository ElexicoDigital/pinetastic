import { Eye, EyeOff, LockKeyhole, Settings as Gear, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { verifyEditCode } from '../lib/gate.functions'
import { BrandPanel } from './Confirm'
import { SlideStudio } from './SlideStudio'

type Props=ComponentProps<typeof SlideStudio>&{allowed:boolean;authorize:()=>void}
export function EditorIcon({size=21}:{size?:number}){
 return <Gear size={size} strokeWidth={1.7} aria-hidden="true"/>
}
export function DeckEditor({allowed,authorize,...studio}:Props){
 return allowed?<SlideStudio {...studio}/>:<EditorGate authorize={authorize} close={studio.close}/>
}

function EditorGate({authorize,close}:{authorize:()=>void;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const check=useServerFn(verifyEditCode)
 const [shown,show]=useState(false)
 const [complete,setComplete]=useState(false)
 const [busy,setBusy]=useState(false)
 const [err,error]=useState('')
 useEffect(()=>{const node=ref.current!;node.showModal();node.querySelector('input')?.focus();return()=>node.close()},[])
 async function verify(form:HTMLFormElement){
   if(!complete || busy)return
   setBusy(true);error('')
   try{
     const refused=await check({data:{code:String(new FormData(form).get('code'))}})
     if(!ref.current?.open)return
     if(refused)error(refused)
     else authorize()
   }catch{error('Could not verify access. Please retry.')}finally{setBusy(false)}
 }
 return <dialog ref={ref} className="eg" onCancel={close} aria-labelledby="eg-title">
  <BrandPanel note="Investor Space"/>
  <form className="eg-main" onSubmit={e=>{e.preventDefault();void verify(e.currentTarget)}}>
   <button type="button" className="eg-close" aria-label="Close editor" onClick={close}><X size={17}/></button>
   <h2 id="eg-title">Editor <b>Access</b></h2>
   <p>Enter your code to edit the slides.</p>
   <label htmlFor="eg-code">Edit Code</label>
   <div className="eg-code" data-bad={!!err}>
    <LockKeyhole size={17} strokeWidth={1.8} aria-hidden="true"/>
    <input id="eg-code" autoFocus type={shown?'text':'password'} name="code" autoComplete="off" inputMode="numeric"
      maxLength={128} pattern="[0-9]+" aria-label="Edit code" aria-invalid={!!err} required
      onChange={e=>{setComplete(/^[0-9]+$/.test(e.currentTarget.value));error('')}}/>
    <button type="button" aria-label={shown?'Hide code':'Show code'} onClick={()=>show(!shown)}>{shown?<EyeOff size={17}/>:<Eye size={17}/>}</button>
   </div>
   <div className="eg-error" role="alert">{err}</div>
   <button type="submit" className="eg-open" disabled={busy || !complete}>{busy?'Checking...':'Open Editor'}</button>
  </form></dialog>
}
