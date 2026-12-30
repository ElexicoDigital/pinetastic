import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, Redo2, RotateCcw, Trash2, Undo2, X } from 'lucide-react'
import { amounts, totalPercent, MAX_PARTS, type Fund } from './allocations'
import { currencies, defaults, granted, money, problem, toRupees, type CardKey, type UnitKey, type Values, type useEdits } from './editModel'
import { CUSTOM, FOCUS, GROUPS, grantPlan, milestoneFor, SCHEMES, schemeOf, type Focus } from './grants'
import { evenGoal } from './plan'
import { detailPages } from './pages'
import { Slide } from './Slide'
import { useDrawn, type DeckSlide } from './useDrawn'
import { Confirm } from './Confirm'
import { Select, type Option } from './Select'
import { changedText, originalText, textRuns } from './TextEdits'

type Props=Omit<ReturnType<typeof useEdits>,'restored'>&{
 slides:DeckSlide[];initial:number;go:(n:number)=>void;close:()=>void
 convert:(slides:DeckSlide[])=>DeckSlide[]
}
const durations=[0,20,30,60,120,240,300]
type NumberKey={[K in keyof Values]:Values[K] extends number?K:never}[keyof Values]
type MoneyKey='previous'|'ytd'|'orderRevenue'|'orderCost'|'scaling'
type TextKey='lead'|'tagline'|'taglineBold'|'milestone'|'grantSource'|'equitySource'
const GRANTORS=['HIMCOSTE','Himachal Pradesh University','C-CAMP, Bengaluru','CSK HPKV, Palampur','NIT Hamirpur']
const YEARS=['2026-27','2027-28','2028-29','2029-30']
// The products behind the Unit Economics buttons, in their order on the slide. The planters are in pilot and have no figures.
const PRODUCTS:(UnitKey|null)[]=['laptop','conference','folder','jacket',null,'gift','shawl','stole','cap','lace']
const CARDS:[CardKey,string][]=[['laptop','Laptop & Gift Bags'],['conference','Conference Totes'],['folder','Degree Folders'],['jacket','Nehru Jackets'],['gift','HIM GI Gift Kit']]
type Box={left:number;top:number;width:number;height:number}
/** The field being edited: `was` for a text, `at` and `base` for the values and words before the change. */
type Editing={holder:Element;was:string|undefined;at:Values;base:string[]}
const readable=/[\p{L}\p{N}×]/u
const lakh=(n:number)=>n>=1e7?`₹${n/1e7} Crore`:`₹${n/1e5} Lakh`
const TABS:[string,string][]=GROUPS.map(g=>[g,({'Himachal Pradesh':'Himachal','Central Government':'Central','IIT and IIM Incubators':'IIT and IIM','Other Incubators':'Incubators','Textiles and Materials':'Textiles','Women Founders':'Women','Global and Climate':'Global','Other States':'States'} as Record<string,string>)[g]??g])
const GRANTS:Option[]=[...SCHEMES.map(s=>{
 const [label,...rest]=s.name.split(', '),sub=rest.join(', ')||(s.from.includes(s.name)?s.group:s.from)
 return {value:s.id,label:label!,sub:sub[0]!.toUpperCase()+sub.slice(1),end:lakh(s.max),group:s.group}
}),{value:CUSTOM,label:'My Own Grant',sub:'Not in the List'}]
const whole=(needle:string)=>new RegExp(`(?<![\\p{L}\\p{N}.,])${needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}]|[.,]\\p{N})`,'iu')
/** The words to look for on the slide for a field that has not been changed yet. */
function clues(holder:Element):{words:string[];most:number}{
 const given=holder.getAttribute('data-find')
 if(given)return {words:JSON.parse(given) as string[],most:9}
 const input=holder.querySelector('input')
 if(!input?.value||input.type==='checkbox')return {words:[],most:0}
 if(input.type!=='number')return {words:[input.value],most:9}
 const x=input.valueAsNumber
 return holder.textContent?.includes('%')?{words:[x+'%'],most:9}:{words:[String(x),x.toLocaleString('en-US'),x.toLocaleString('en-IN')],most:3}
}

const THUMB=148
/** Small live pictures of every slide. They follow an edit once typing leaves time for it. */
const Thumbs=memo(function Thumbs({slides,texts,current,open}:Pick<Props,'slides'>&{texts:Values['texts'];current:number;open:(num:number)=>void}){
 const list=useRef<HTMLElement>(null)
 useEffect(()=>{
   // The editor window opens after its content is ready.
   const frame=requestAnimationFrame(()=>list.current?.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}))
   return()=>cancelAnimationFrame(frame)
 },[current,slides.length])
 return <nav ref={list} className="ps-nav" aria-label="Slides">{slides.map((slide,i)=>{const {label,num}=slide;return <button key={num} type="button" aria-current={current===num} onClick={()=>open(num)}>
  <small>{i+1}</small><span className="ps-thumb pd-print-page" inert><span style={{transform:`scale(${THUMB/1280})`}}><Slide slide={slide} texts={texts}/></span></span><em>{label}</em></button>})}</nav>
})

/** The editor: the real slide on the left, its numbers and words on the right. */
export function SlideStudio({slides:originals,initial,session,go,close,save,reset,convert}:Props){
 const ref=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),list=useRef<HTMLDivElement>(null)
 const [n,select]=useState(initial)
 const [part,setPart]=useState<string>(String(initial))
 const [tab,setTab]=useState<'all'|'specific'>('all')
 const [err,error]=useState('')
 const [start]=useState<Values>(session?.values??defaults)
 const [v,put]=useState<Values>(start)
 // Undo steps. Quick typing in a row counts as one step.
 const past=useRef<Values[]>([]),future=useRef<Values[]>([]),lastEdit=useRef(0)
 const set=(next:Values)=>{
   const now=Date.now()
   if(now-lastEdit.current>700||!past.current.length)past.current.push(v)
   lastEdit.current=now;future.current=[]
   // The goal names the break-even month, so it moves with the plan unless it was rewritten.
   const goal=evenGoal(next)
   put(goal&&next.milestone===evenGoal(v)?{...next,milestone:goal}:next)
 }
 const travel=(from:Values[],to:Values[])=>{
   const next=from.pop()
   if(!next)return
   to.push(v);lastEdit.current=0;otherRound.current=null;put(next);setEditing(null);error('');ask(false)
 }
 const undo=()=>travel(past.current,future.current),redo=()=>travel(future.current,past.current)
 const [minutes,time]=useState(session?.minutes??300)
 const [custom,customize]=useState(!durations.includes(minutes))
 const [confirm,ask]=useState(false)
 const [discard,setDiscard]=useState(false)
 const [editing,setEditing]=useState<Editing|null>(null)
 const [marks,setMarks]=useState<Box[]>([])
 const leaving=useRef(0)
 const [scale,setScale]=useState(0)
 const [found,setFound]=useState<string[]>([])
 const [tight,setTight]=useState<string[]>([])
 const [hover,setHover]=useState<Box|null>(null)
 const [picked,pick]=useState<string|null>(null)
 // Each kind of funding keeps its own round while the other is open.
 const roundOf=({amount,currency,stage,milestone}:Values)=>({amount,currency,stage,milestone})
 const otherRound=useRef<ReturnType<typeof roundOf>|null>(null)
 const preset=v.preset!=='none'
 const dirty=JSON.stringify(v)!==JSON.stringify(start)
 const wrong=problem(v)
 // The slide shows the last values that can be drawn.
 const valid=useRef(start)
 if(!wrong)valid.current=v
 const shown=valid.current
 const pages=detailPages(n)
 const view=pages.find(p=>p.key===part)?.view??null
 // The server draws the figures. The words change here at once.
 const {slides:drawn,pending,failed,retry}=useDrawn(originals,shown,180)
 const slides=useMemo(()=>convert(drawn),[convert,drawn])
 const pictured=useDeferredValue(slides),words=useDeferredValue(shown.texts)
 const index=Math.max(0,slides.findIndex(s=>s.num===n)),slide=slides[index]!
 const openRef=useRef<(num:number)=>void>(()=>{})
 openRef.current=num=>open(num)
 const [openSlide]=useState(()=>(num:number)=>openRef.current(num))

 useEffect(()=>{const node=ref.current!;node.showModal();return()=>node.close()},[])
 useEffect(()=>{
   const el=stage.current!
   const measure=()=>setScale(Math.min(el.clientWidth/1280,el.clientHeight/720))
   measure()
   const size=new ResizeObserver(measure);size.observe(el)
   return()=>size.disconnect()
 },[])
 // Collect the words once numbers have finished counting up.
 useEffect(()=>{
   const slide=stage.current!.querySelector('article')
   if(!slide)return
   let timer=0
   const read=()=>{
     const runs=textRuns(slide)
     setFound([...new Set(runs.map(originalText).filter(t=>/[\p{L}\p{N}×]/u.test(t)))])
     setTight(runs.filter(r=>r.parent.hasAttribute('data-tight')).map(originalText))
   }
   const later=()=>{clearTimeout(timer);timer=window.setTimeout(read,250)}
   later()
   const watch=new MutationObserver(later)
   watch.observe(slide,{subtree:true,childList:true,characterData:true})
   return()=>{clearTimeout(timer);watch.disconnect()}
 },[part,scale>0,slide.num])
 useEffect(()=>{
   if(picked===null)return
   const input=[...list.current?.querySelectorAll<HTMLElement>('[data-was]')??[]].find(x=>x.dataset['was']===picked)
   input?.scrollIntoView({block:'center'});input?.querySelector('textarea')?.focus()
 },[picked,tab])

 // Frame on the slide what the field on the right changes.
 useEffect(()=>{
   const slide=stage.current?.querySelector('article'),frame=stage.current?.querySelector('.ps-slide')
   if(!slide||!frame||!editing){setMarks([]);return}
   let timer=0
   const measure=()=>{
     timer=0
     const runs=textRuns(slide).filter(r=>readable.test(originalText(r))),texts=runs.map(originalText)
     let hit=runs.filter((_,i)=>texts[i]===editing.was)
     if(editing.was===undefined){
       if(v===editing.at)editing.base=texts
       const before=[...editing.base]
       const same=before.length===texts.length
       hit=runs.filter((_,i)=>{if(same)return texts[i]!==before[i];const k=before.indexOf(texts[i]!);if(k<0)return true;before.splice(k,1);return false})
       if(!hit.length){
         const {words,most}=clues(editing.holder),tests=words.filter(Boolean).map(whole)
         hit=runs.filter((_,i)=>tests.some(t=>t.test(texts[i]!))||words.includes(texts[i]+'%'))
         if(hit.length>most)hit=[]
       }
     }
     const base=frame.getBoundingClientRect(),row=editing.holder.matches('.pe-alloc-row')
     const boxes=hit.map(r=>{
       const line=row&&r.parent.closest('li,tr')
       if(line)return line.getBoundingClientRect()
       const range=document.createRange();range.setStartBefore(r.nodes[0]!);range.setEndAfter(r.nodes.at(-1)!)
       return range.getBoundingClientRect()
     }).filter(b=>b.width>0).map(b=>({left:b.left-base.left-4,top:b.top-base.top-3,width:b.width+8,height:b.height+6}))
     const next=[...new Map(boxes.map(b=>[JSON.stringify(b),b])).values()]
     setMarks(old=>JSON.stringify(old)===JSON.stringify(next)?old:next)
   }
   const later=()=>{timer||=window.setTimeout(measure,120)}
   later()
   // Again once the slide has finished moving in.
   const settle=window.setTimeout(measure,1500)
   const watch=new MutationObserver(later)
   watch.observe(slide,{subtree:true,childList:true,characterData:true})
   return()=>{clearTimeout(timer);clearTimeout(settle);watch.disconnect()}
 },[editing,v,part,scale,slide.num])
 function follow(target:Element){
   clearTimeout(leaving.current)
   const holder=target.closest('[data-was],[data-find],.pe-alloc-row,.pe-band,label')
   // Opening the grant list again starts a new comparison.
   if(holder&&holder===editing?.holder&&!target.closest('.sl-search'))return
   const slide=stage.current?.querySelector('article')
   const base=slide?textRuns(slide).map(originalText).filter(t=>readable.test(t)):[]
   setEditing(holder&&{holder,was:holder.getAttribute('data-was')??undefined,at:v,base})
 }

 function change<K extends keyof Values>(key:K,value:Values[K]){set({...v,[key]:value});error('');ask(false)}
 function open(num:number,key=String(num)){select(num);setPart(key);setHover(null);pick(null);setEditing(null);error('');ask(false);list.current?.scrollTo(0,0)}
 function leave(){if(dirty)setDiscard(true);else close()}
 function setText(was:string,text:string,everywhere:boolean){
   const texts=structuredClone(v.texts)
   for(const page of [String(n),'all']){if(texts[page]){delete texts[page]![was];if(!Object.keys(texts[page]!).length)delete texts[page]}}
   if(text!==was)(texts[everywhere?'all':String(n)]??={})[was]=text
   change('texts',texts)
 }
 // The words under the pointer, smallest first.
 function at(e:React.MouseEvent){
   const slide=stage.current?.querySelector('article')
   if(!slide)return null
   let best:{was:string;box:DOMRect}|null=null
   for(const run of textRuns(slide)){
     const was=originalText(run)
     if(!/[\p{L}\p{N}×]/u.test(was))continue
     const range=document.createRange();range.setStartBefore(run.nodes[0]!);range.setEndAfter(run.nodes.at(-1)!)
     const box=range.getBoundingClientRect()
     if(!box.width||e.clientX<box.left-3||e.clientX>box.right+3||e.clientY<box.top-3||e.clientY>box.bottom+3)continue
     if(!best||box.width*box.height<best.box.width*best.box.height)best={was,box}
   }
   return best
 }

 const sales=(x:number)=>Number((x/92.31*100000).toPrecision(2))
 const amountFind=JSON.stringify([money(v.amount||0,v.currency),new Intl.NumberFormat('en-US',{style:'currency',currency:v.currency,notation:'compact',maximumFractionDigits:2}).format(v.amount||0)])
 const input=(label:string,value:number,put:(n:number)=>void,max:number,min=0,step=1,find?:string)=><label key={label} data-find={find}>{label}<input required type="number" min={min} max={max} step={step} value={Number.isNaN(value)?'':value} onChange={e=>put(e.target.valueAsNumber)}/></label>
 const number=(key:NumberKey,label:string,max:number,min=0,step=1,find?:string[])=>input(label,v[key],x=>change(key,x),max,min,step,find&&JSON.stringify(find))
 /** Rupee figures. The slide may show them in dollars. */
 const rupees=(key:MoneyKey,label:string)=>number(key,label+' (₹)',1e10,0,1)
 const year=(key:'thisYear'|'target'|'nextTarget'|'lastTarget',i:number)=>number(key,`Sales ${YEARS[i]} (₹ Lakh)`,100000,0.01,0.01,['$'+sales(v[key]||0)/1000+'K'])
 const field=(key:TextKey,label:string,max:number)=><label>{label}<input required maxLength={max} value={v[key]} onChange={e=>change(key,e.target.value)}/></label>
 const round=<Select label="Round" value={v.stage} options={['Pre-Seed','Seed'].map(x=>({value:x,label:x}))} find={JSON.stringify([v.stage+' Round',v.stage])} onChange={x=>changeRound({stage:x as Values['stage']})}/>
 const mix=(i:number)=><fieldset key={i}><legend>Buyers {YEARS[i]}</legend><div className="pe-pair">{['B2B','B2C','B2G'].map((label,j)=>input(label+' (%)',v.mix[i]![j]!,x=>change('mix',v.mix.map((row,k)=>k===i?row.map((y,m)=>m===j?x:y):row)),100))}</div></fieldset>
 const unitFields=(key:UnitKey)=>{
   const one=(part:keyof Values['units'][UnitKey],label:string)=>input(label,v.units[key][part],x=>change('units',{...v.units,[key]:{...v.units[key],[part]:x}}),1e6,0,0.01)
   return <><div className="pe-pair">{one('price','Selling Price (₹)')}{one('raw','Raw Material (₹)')}{one('mfg','Manufacturing (₹)')}{one('pack','Pack and Ship (₹)')}</div><p>Total cost, profit, margin and the bars follow these figures.</p></>
 }

 /** Turns the whole deck into the template of a grant. The figures stay. */
 function showPreset(){if(!preset){set({...v,preset:'raftaar'});open(101)}}
 function switchFunding(grant:boolean){
   if(!preset&&grant===v.grant)return
   const base:Values={...v,preset:'none'},saved=otherRound.current
   if(grant===v.grant)set(base)
   else{
     otherRound.current=roundOf(v)
     if(saved)set({...base,...saved,grant})
     else if(grant)set(withScheme({...base,grant},v.scheme))
     else set({...base,...roundOf(defaults),grant})
   }
   if(preset)open(14)
   error('');ask(false)
 }
 // What the amount and the scheme lead to. Private equity keeps its own split.
 const suggested=(x:Values):Partial<Values>=>{
   const rupees=toRupees(x.amount||0,x.currency)
   return x.grant?grantPlan(x.scheme,rupees,x.focus,x.stage):{milestone:milestoneFor(rupees)}
 }
 function withScheme(x:Values,id:string):Values{
   const s=schemeOf(id)
   const next:Values=s?{...x,scheme:id,currency:'INR',amount:s.max,stage:s.stage,grantSource:s.from}:{...x,scheme:CUSTOM,grantSource:schemeOf(x.scheme)?.from===x.grantSource?defaults.grantSource:x.grantSource}
   return {...next,...suggested(next)}
 }
 /** Changes the round and follows with new suggestions, except where the user has typed their own. */
 function changeRound(patch:Partial<Values>){
   const next={...v,...patch},before=suggested(v),after=suggested(next)
   for(const key of Object.keys(after) as (keyof Values)[])
     if(JSON.stringify(v[key])===JSON.stringify(before[key]))Object.assign(next,{[key]:after[key]})
   set(next);error('');ask(false)
 }
 const fundKey = v.grant ? 'grantFunds' : 'equityFunds'
 const rows = v[fundKey]
 const total = totalPercent(rows)
 const split = amounts(rows,v.amount)
 const updateFund = (i:number,patch:Partial<Fund>) =>
   change(fundKey,rows.map((row,j)=>i===j?{...row,...patch}:row))
 const chosen=schemeOf(v.scheme)
 const raise=<><div className="pe-pair">
  <Select label="Currency" value={v.currency} options={currencies.map(x=>({value:x,label:x}))} find={amountFind} onChange={x=>changeRound({currency:x as Values['currency']})}/>
  <label data-find={amountFind}>Amount to raise<input required type="number" min={1} max={9999999999} step={1} value={Number.isNaN(v.amount)?'':v.amount} onChange={e=>changeRound({amount:e.target.valueAsNumber})}/></label></div>
  {v.grant&&chosen&&toRupees(v.amount||0,v.currency)>chosen.max&&<p data-bad>This scheme gives {money(chosen.max,'INR')} at most.</p>}</>
 const grantPicker=<>
  <Select label="Choose a Grant" value={v.scheme} options={GRANTS} tabs={TABS} find={JSON.stringify([v.grantSource])} onChange={x=>{set(withScheme(v,x));error('');ask(false)}}/>
  {chosen?<dl className="ps-grant">
   <div><dt>Must Deliver</dt><dd>{chosen.must}</dd></div>
   <div><dt>Rules</dt><dd>{chosen.rules}</dd></div>
   {chosen.dilution!==undefined&&<div><dt>Shares Taken</dt><dd>{chosen.dilution?`About ${chosen.dilution}% of the company`:'None'}</dd></div>}
   {granted[chosen.id]&&<div data-warn><dt>You Already Got</dt><dd>{granted[chosen.id]}</dd></div>}
   {!chosen.official&&<div data-warn><dt>Check First</dt><dd>{chosen.ours?'The scheme prints no limit. The amount is our own planning figure.':'The amount comes from a grant directory or a news page.'}</dd></div>}
   <a href={chosen.url} target="_blank" rel="noreferrer">Read the Source<ArrowUpRight size={14} aria-hidden="true"/></a></dl>
  :<Select label="What the Grant Pays For" value={v.focus} options={Object.entries(FOCUS).map(([value,label])=>({value,label}))} onChange={x=>changeRound({focus:x as Focus})}/>}</>
 const funds=<>
  <fieldset className="pe-alloc">
    <legend>Use of Funds</legend>
    <div className="pe-alloc-tools">
      <strong aria-live="polite" data-valid={total===100}>Total {total}%</strong>
      <button type="button" onClick={()=>change(fundKey,suggested(v)[fundKey]??defaults[fundKey])}>Restore split</button>
    </div>
    {rows.map((row,i)=><div className="pe-alloc-row" key={i}>
      <input aria-label={'Allocation '+(i+1)} placeholder="Category name" required maxLength={32}
        value={row.label} onChange={e=>updateFund(i,{label:e.target.value})}/>
      <input type="number" aria-label={'Percentage '+(i+1)} min={0.01} step={0.01} max={100} required
        value={Number.isFinite(row.pct)?row.pct:''} onChange={e=>updateFund(i,{pct:e.target.valueAsNumber})}/>
      <span>%</span>
      <output>{Number.isFinite(v.amount)&&Number.isFinite(row.pct)?money(split[i]!,v.currency):'--'}</output>
      <button type="button" aria-label={'Remove allocation '+(i+1)} disabled={rows.length===1}
        onClick={()=>change(fundKey,rows.filter((_,j)=>j!==i))}><Trash2 size={15}/></button>
    </div>)}
    <button type="button" className="pe-add" disabled={rows.length>=MAX_PARTS}
      onClick={()=>change(fundKey,[...rows,{label:'',pct:total<100?Number((100-total).toFixed(2)):NaN}])}>
      <Plus size={15}/> Add allocation ({rows.length}/{MAX_PARTS})
    </button>
    {total!==100&&<p role="status">{Number(Math.abs(100-total).toFixed(2))}% {total<100?'remaining':'over budget'}</p>}
  </fieldset></>
 const won=GRANTORS.map((label,i)=>input(label+' (₹)',v.won[i]!,x=>change('won',v.won.map((y,j)=>i===j?x:y)),1e10))
 // The figures of each page. A page that is missing here has words only.
 const plan=<div className="pe-pair">{year('thisYear',0)}{year('target',1)}{year('nextTarget',2)}{year('lastTarget',3)}{(['fixed','fixedNext','fixedLast'] as const).map((key,i)=>number(key,`Fixed Cost ${YEARS[i+1]} (₹ Lakh)`,100000,0.01,0.01))}{number('margin','Left From Sales (%)',100,1,0.1,[v.margin+'%'])}</div>
 const kinds=<div className="pe-switch">{['Private Equity','Grants','Preset'].map((label,i)=><button type="button" key={label} aria-pressed={i===2?preset:!preset&&v.grant===!!i} onClick={()=>i===2?showPreset():switchFunding(!!i)}>{label}</button>)}</div>
 const numbers:Record<string,ReactNode>={
  1:<>{field('lead','Opening Words',26)}{field('tagline','Tagline',34)}{field('taglineBold','Tagline in Bold',30)}</>,
  5:<><h4>Wearables, Worldwide</h4><div className="pe-pair">{number('wearBase','2025 (USD Billion)',9999,0.001,0.001)}{number('wearNext','2033 (USD Billion)',9999,0.001,0.001)}</div>
  <h4>Non-Wearables, Worldwide</h4><div className="pe-pair">{number('bagBase','2025 (USD Billion)',9999,0.001,0.001)}{number('bagNext','2033 (USD Billion)',9999,0.001,0.001)}</div>
  <h4>India and Europe</h4>{number('sam','SAM (USD Billion)',9999,0.0001,0.0001)}<p>Totals and bars follow these figures.</p></>,
  6:<>{CARDS.map(([key,label])=><fieldset key={key}><legend>{label}</legend><div className="pe-pair">{['Lowest Price (₹)','Highest Price (₹)'].map((x,i)=>input(x,v.cards[key][i]!,y=>change('cards',{...v.cards,[key]:v.cards[key].map((z,j)=>i===j?y:z)}),1e6,1,0.01))}</div></fieldset>)}<p>Use the same figure twice for one price. Costs are on the Unit Economics pages above.</p></>,
  ...Object.fromEntries(PRODUCTS.flatMap((key,i)=>key?[['6.'+(i+1),unitFields(key)]]:[])),
  11:<><h4>Sales</h4><div className="pe-pair">{rupees('previous','Sales Last Year')}{rupees('ytd','Sales This Year So Far')}{year('thisYear',0)}{year('target',1)}</div>
  <h4>Our Orders</h4><div className="pe-pair">{rupees('orderRevenue','Order Revenue')}{rupees('orderCost','Order Cost')}{number('margin','Left From Sales (%)',100,1,0.1,[v.margin+'%'])}</div>
  <h4>Grants Won</h4><div className="pe-pair">{won}{rupees('scaling','Scaling Grant')}</div><p>Growth, profit and every total follow these figures.</p></>,
  12:<>{plan}<p>The break-even month, taxes and the pages behind the buttons follow this plan.</p>{v.mix.map((_,i)=>mix(i))}{!preset&&<><h4>The Round</h4>{raise}{round}</>}</>,
  5.1:<>{plan}</>,
  12.1:<>{plan}{mix(1)}{mix(2)}</>,12.2:<>{plan}{mix(1)}</>,12.3:<>{plan}{!preset&&raise}</>,12.4:<>{plan}{v.mix.map((_,i)=>mix(i))}</>,
  14:<>{kinds}
  {v.grant&&grantPicker}
  {raise}<div className="pe-pair">{round}{!v.grant&&number('equity','Equity (%)',100,0,0.01,[v.equity+'%'])}</div>
  <h4>Source and Goal</h4>
  {field(v.grant?'grantSource':'equitySource','Raising From',32)}
  {field('milestone','Milestone',68)}
  {funds}</>,
  14.1:<>{raise}{funds}</>,
 }
 const sofar=<div className="pe-pair">{rupees('previous','Sales Last Year')}{rupees('ytd','Sales This Year So Far')}</div>
 const own:Record<number,ReactNode>={106:<>{sofar}{year('thisYear',0)}</>,107:v.mix.map((_,i)=>mix(i)),108:<>{plan}{sofar}</>,110:<div className="pe-pair">{won}</div>}
 const panel=preset?<>{kinds}<Select label="Choose a Preset" value={v.preset} options={[{value:'raftaar',label:'RAFTAAR Seed',sub:'RKVY Agri Startups',end:'₹25 Lakh'}]} onChange={()=>{/* One preset so far. */}}/>
  <p>This deck follows the RAFTAAR template, with customers, field work and news added. Red words are details to fill in: click one on the slide and type. Private Equity or Grants brings the pitch deck back.</p>{own[n]}</>:numbers[part]
 return <dialog ref={ref} className="ps" onKeyDown={e=>{
   if(!(e.ctrlKey||e.metaKey)||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
   const back=e.key.toLowerCase()==='z'&&!e.shiftKey,again=e.key.toLowerCase()==='y'||(e.key.toLowerCase()==='z'&&e.shiftKey)
   if(back||again){e.preventDefault();if(back)undo();else redo()}
 }} onCancel={e=>{e.preventDefault();leave()}} aria-label="Edit slides">
 <div className="ps-stage" ref={stage}>
  {scale>0&&<div className="ps-slide" style={{width:1280*scale,height:720*scale}} onMouseLeave={()=>setHover(null)}
    onMouseMove={e=>{const hit=at(e),base=e.currentTarget.getBoundingClientRect();setHover(hit&&{left:hit.box.left-base.left-4,top:hit.box.top-base.top-3,width:hit.box.width+8,height:hit.box.height+6})}}
    onClick={e=>{const hit=at(e);if(hit){setTab('all');pick(null);requestAnimationFrame(()=>pick(hit.was))}}}>
   <div className="pd-inner" style={{transform:`scale(${scale})`}} inert>
    <Slide key={part} slide={slide} texts={shown.texts} view={view}/>
   </div>
   {marks.map((box,i)=><i key={i} className="ps-hover ps-mark" style={box}/>)}
   {hover&&<i className="ps-hover" style={hover}/>}
  </div>}
 </div>
 {/* Outside the form, so its styles never reach the slides. */}
 <Thumbs slides={pictured} texts={words} current={n} open={openSlide}/>
 <form className="pe pe-wide ps-form" noValidate onSubmit={e=>{
   e.preventDefault()
   if(e.currentTarget.querySelector(':invalid')&&wrong===undefined&&!e.currentTarget.reportValidity())return
   const message=save(v,minutes)
   if(message){error(message);return}
   ref.current?.close();go(index);close()
 }}>
  <header className="ps-bar">
   <div className="ps-name"><h2>Slide Editor</h2><span data-dirty={dirty}>{dirty?'Unsaved Changes':!session?'Original Slides':session.expires?'Saved Until '+new Date(session.expires).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'Saved Until Refresh'}</span></div>
   <div className="ps-tools">
    <button type="button" title="Undo" aria-label="Undo" disabled={!past.current.length} onClick={undo}><Undo2 size={17}/></button>
    <button type="button" title="Redo" aria-label="Redo" disabled={!future.current.length} onClick={redo}><Redo2 size={17}/></button>
    <button className="pe-reset" type="button" title="Bring back the original slides" onClick={()=>ask(true)}><RotateCcw size={15}/>Reset</button>
   </div>
   <div className="ps-actions">
    <span title="Only you see your edits, on this device. The original slides stay as they are.">Keep For</span>
    <div className="ps-keep"><Select hideLabel label="Save duration" value={custom?'custom':String(minutes)} options={[...durations.map(x=>({value:String(x),label:!x?'Until Refresh':x<60?x+' Min':x/60+' Hr'})),{value:'custom',label:'Custom Minutes'}]} onChange={x=>{customize(x==='custom');time(x==='custom'?20:Number(x))}}/></div>
    {custom&&<input aria-label="Minutes" required type="number" min="1" max="300" value={Number.isNaN(minutes)?'':minutes} onChange={e=>time(e.target.valueAsNumber)}/>}
    <button className="pe-save" disabled={!!wrong}>Save</button>
    <button type="button" className="pe-close" title="Close" aria-label="Close editor" onClick={leave}><X size={18}/></button>
   </div>
  </header>
  <div className="ps-pages">{pages.length>0&&[{key:String(n),label:'Main Slide'},...pages].map(p=><button type="button" key={p.key} aria-pressed={part===p.key} onClick={()=>open(n,p.key)}><small>{p.key}</small>{p.label}</button>)}</div>
  <div className="ps-status">
   <p role="status">{failed?<>The slide could not be updated. <button type="button" className="ps-retry" onClick={retry}>Try Again</button></>:pending?'Updating the slide':'Click any text on the slide to edit it'}</p>
   <button type="button" aria-label="Previous slide" disabled={index===0} onClick={()=>open(slides[index-1]!.num)}><ChevronLeft size={16}/></button>
   <span>Slide {index+1} of {slides.length}</span>
   <button type="button" aria-label="Next slide" disabled={index===slides.length-1} onClick={()=>open(slides[index+1]!.num)}><ChevronRight size={16}/></button>
   <span className="ps-zoom">{Math.round(scale*100)}%</span>
  </div>
  <div className="ps-side" ref={list} onFocus={e=>follow(e.target)} onBlur={()=>{clearTimeout(leaving.current);leaving.current=window.setTimeout(()=>setEditing(null),120)}}>
   <h3>{pages.find(p=>p.key===part)?.label??slide.label}</h3>
   <div className="ps-tabs">{([['all','All Data'],['specific','Specific']] as const).map(([key,label])=><button type="button" key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{label}</button>)}</div>
   {/* Only the page that is open on the left is listed. */}
   {panel??(tab==='specific'&&<p>This page has text only. Open All Data, or click any text on the slide.</p>)}
   {tab==='all'&&<div className="ps-words">{panel&&<h4>Every Text on This Page</h4>}
    {found.map(was=>{
      const text=changedText(v.texts,n,was),everywhere=v.texts['all']?.[was]!==undefined
      return <div key={was} data-was={was} data-changed={text!==undefined} data-picked={picked===was}>
       <textarea aria-label={'Text: '+was} rows={Math.min(5,Math.ceil(Math.max(1,(text??was).length)/38))} maxLength={400} value={text??was} placeholder="Hidden"
         onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}}}
         onChange={e=>setText(was,e.target.value.replace(/\n/g,' '),everywhere)}/>
       {text!==undefined&&<p><label className="pe-check"><input type="checkbox" checked={everywhere} onChange={e=>setText(was,text,e.target.checked)}/>On every slide</label><button type="button" onClick={()=>setText(was,was,false)}><RotateCcw size={13}/>Restore</button></p>}
       {text!==undefined&&tight.includes(was)&&<p data-bad>Too long for this space. Use fewer words.</p>}
       {/\d/.test(was)&&(text!==undefined||picked===was)&&panel&&<p>Changes this figure only. <button type="button" onClick={()=>{setTab('specific');pick(null)}}>Recalculate in Specific</button></p>}
      </div>
    })}
   </div>}
  </div>
  <p className="ps-error" role="alert">{err||wrong}</p>
 </form>
 {discard&&<Confirm title="Discard" bold="Changes?" text="Your changes are not saved yet." no="Keep Editing" yes="Discard" onNo={()=>setDiscard(false)} onYes={close}/>}
 {confirm&&<Confirm title="Reset" bold="All Slides?" text="Every change you made will be removed." no="Keep Changes" yes="Reset" onNo={()=>ask(false)} onYes={()=>{ref.current?.close();reset();close()}}/>}
 </dialog>
}
