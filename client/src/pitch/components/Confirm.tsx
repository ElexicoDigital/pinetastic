import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import mark from '@/assets/Generated/pinetastic-mark.png'

/** The brown panel shared by the private pop-ups. */
export const BrandPanel=({note}:{note:string})=><div className="eg-brand" aria-hidden="true"><i/><i/><i/><img src={mark} alt=""/><b>Pinetastic</b><span>{note}</span></div>

/** A yes or no question. The safe answer has the focus. */
export function Confirm({title,bold,text,no,yes,onNo,onYes}:{title:string;bold:string;text:string;no:string;yes:string;onNo:()=>void;onYes:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),safe=useRef<HTMLButtonElement>(null)
 useEffect(()=>{const node=ref.current!;node.showModal();safe.current?.focus();return()=>node.close()},[])
 return <dialog ref={ref} className="eg" aria-labelledby="eg-ask" onCancel={e=>{e.preventDefault();e.stopPropagation();onNo()}}>
  <BrandPanel note="Investor Space"/>
  <div className="eg-main">
   <button type="button" className="eg-close" aria-label="Close" onClick={onNo}><X size={17}/></button>
   <h2 id="eg-ask">{title} <b>{bold}</b></h2>
   <p>{text}</p>
   <div className="eg-choices"><button type="button" ref={safe} onClick={onNo}>{no}</button><button type="button" className="eg-open" onClick={onYes}>{yes}</button></div>
  </div></dialog>
}
