import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'

export type Option={value:string;label:string;sub?:string|undefined;end?:string|undefined;group?:string|undefined}
type Props={
 label:string;value:string;options:Option[];onChange:(value:string)=>void
 /** Shows a search box and one tab for each group: [group, short name]. */
 tabs?:[string,string][]
 hideLabel?:boolean;find?:string|undefined
}

/** A dropdown that looks the same everywhere. It opens above everything, so no panel can cut it off. */
export function Select({label,value,options,onChange,tabs,hideLabel=false,find}:Props){
 const id=useId()
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null)
 const [open,setOpen]=useState(false)
 const [active,setActive]=useState(value)
 const [query,setQuery]=useState('')
 const [tab,setTab]=useState('')
 const typed=useRef({text:'',time:0})
 const current=options.find(o=>o.value===value)
 const words=query.toLowerCase().split(/\s+/).filter(Boolean)
 // An option without a group always stays in the list.
 const list=options.filter(o=>(!tab||!o.group||o.group===tab)&&(!o.group||words.every(w=>`${o.label} ${o.sub??''} ${o.group}`.toLowerCase().includes(w))))
 const at=Math.max(0,list.findIndex(o=>o.value===active))

 const show=()=>{setActive(value);setQuery('');setTab('');setOpen(true)}
 const hide=(refocus=true)=>{setOpen(false);if(refocus)trigger.current?.focus({preventScroll:true})}
 const choose=(o:Option|undefined)=>{if(!o)return;hide();if(o.value!==value)onChange(o.value)}

 useLayoutEffect(()=>{
   if(!open)return
   const el=panel.current!,box=trigger.current!.getBoundingClientRect()
   el.showPopover()
   const width=Math.min(innerWidth-24,tabs?Math.max(box.width,540):box.width)
   const below=innerHeight-box.bottom-18,above=box.top-18,wanted=Math.min(tabs?560:320,el.scrollHeight+2)
   const down=below>=Math.min(wanted,280)||below>=above
   const height=Math.min(wanted,Math.max(down?below:above,160))
   Object.assign(el.style,{width:width+'px',left:Math.max(12,Math.min(box.right-width,innerWidth-width-12))+'px',maxHeight:height+'px',height:tabs?height+'px':'',top:down?box.bottom+6+'px':'auto',bottom:down?'auto':innerHeight-box.top+6+'px'})
   if(tabs)el.querySelector('input')?.focus({preventScroll:true})
   const away=(e:Event)=>{if(!root.current?.contains(e.target as Node))setOpen(false)}
   const moved=(e:Event)=>{if(!el.contains(e.target as Node))setOpen(false)}
   const resized=()=>setOpen(false)
   document.addEventListener('pointerdown',away,true)
   document.addEventListener('scroll',moved,true)
   window.addEventListener('resize',resized)
   return()=>{document.removeEventListener('pointerdown',away,true);document.removeEventListener('scroll',moved,true);window.removeEventListener('resize',resized)}
   // eslint-disable-next-line react-hooks/exhaustive-deps -- placed once each time it opens
 },[open])
 useEffect(()=>{if(open)panel.current?.querySelector('[data-active=true]')?.scrollIntoView({block:'nearest'})},[open,at,tab])

 function key(e:KeyboardEvent){
   if(e.key==='Tab'){setOpen(false);return}
   if(!open){if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();show()}return}
   e.stopPropagation()
   const to=({ArrowDown:at+1,ArrowUp:at-1,...(!tabs&&{Home:0,End:list.length-1})} as Record<string,number>)[e.key]
   if(to!==undefined){e.preventDefault();const next=list[Math.max(0,Math.min(list.length-1,to))];if(next)setActive(next.value)}
   else if(e.key==='Enter'||(e.key===' '&&!tabs)){e.preventDefault();choose(list[at])}
   else if(e.key==='Escape'){e.preventDefault();hide()}
   else if(!tabs&&e.key.length===1){
     const now=Date.now();typed.current={text:(now-typed.current.time<700?typed.current.text:'')+e.key.toLowerCase(),time:now}
     const hit=list.find(o=>o.label.toLowerCase().startsWith(typed.current.text));if(hit)setActive(hit.value)
   }
 }
 const listed={'aria-controls':id+'l','aria-activedescendant':open&&list.length?id+at:undefined}
 return <div className="sl" ref={root} data-find={find}>
  {!hideLabel&&<span className="sl-label" id={id+'n'}>{label}</span>}
  <button type="button" ref={trigger} className="sl-trigger" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current?.label??''}`} {...listed} onKeyDown={key} onClick={()=>open?hide():show()}>
   <span><b>{current?.label}</b>{current?.sub&&<small>{current.sub}</small>}</span>
   {current?.end&&<em>{current.end}</em>}<ChevronDown size={16} aria-hidden="true"/>
  </button>
  {open&&<div className="sl-panel" ref={panel} popover="manual" data-wide={!!tabs}>
   {tabs&&<div className="sl-top">
    <div className="sl-search"><Search size={16} aria-hidden="true"/><input type="text" aria-label={'Search '+label} placeholder="Search by name or institute" value={query} {...listed} onKeyDown={key} onChange={e=>{setQuery(e.target.value);setActive('')}}/></div>
    <div className="sl-tabs">{[['','All'] as [string,string],...tabs].map(([group,name])=><button type="button" key={name} aria-pressed={tab===group} onClick={()=>{setTab(group);setActive('')}}>{name}</button>)}</div>
   </div>}
   <div className="sl-list" role="listbox" id={id+'l'} aria-label={label}>
    {list.map((o,i)=><div key={o.value} role="presentation">
     {o.group&&o.group!==list[i-1]?.group&&<h5>{o.group}</h5>}
     <div role="option" id={id+i} className="sl-option" aria-selected={o.value===value} data-active={i===at} data-alone={!!tabs&&!o.group} onMouseMove={()=>{if(i!==at)setActive(o.value)}} onClick={()=>choose(o)}>
      <span><b>{o.label}</b>{o.sub&&<small>{o.sub}</small>}</span>{o.end&&<em>{o.end}</em>}<Check size={16} aria-hidden="true"/>
     </div></div>)}
   </div>
  </div>}
 </div>
}
