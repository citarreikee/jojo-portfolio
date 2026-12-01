import { useEffect, useRef, useState, type CSSProperties } from 'react'
import MistrePreview from './MistrePreview'
import VisibleManusPreview from './VisibleManusPreview'
import EntroFlowPreview from './EntroFlowPreview'
import AgentNetworkPreview from './AgentNetworkPreview'
import ContextOSPreview from './ContextOSPreview'
import AGuildPreview from './AGuildPreview'
import './WorksCarousel.css'

export const works = [
 {id:'recordercat',title:'RecorderCat',subtitle:'iPhone & Apple Watch · Product film',src:'/assets/review/recorder-poster.webp',kind:'film',caption:'Live transcription, a recording companion, and a watch interaction built around three states.',video:'recorder-demo.mp4'},
 {id:'zoi',title:'Zoi',subtitle:'Personal context · TestFlight beta',src:'/assets/review/zoi-cover.webp',kind:'film',caption:'From recording to people, experiences and projects. A product walkthrough across ten iterations.',video:'zoi-story.mp4'},
 {id:'connectme',title:'ConnectMe',subtitle:'Relationship maps · Interactive demo',src:'/assets/review/connectme-cover.webp',kind:'demo',caption:'Explore the graph, select a person, or search. The live product also includes YC and MiraclePlus S24 canvases.'},
 {id:'entroflow',title:'EntroFlow / Robomix',subtitle:'Physical AI · Interactive demo',src:'/assets/review/entroflow-cover.webp',kind:'demo',caption:'Run the office scene. This is an interactive demonstration, separate from the real-device integration checks below.'},
 {id:'manus',title:'Visible Manus',subtitle:'Agent workflows · Interactive demo',src:'/assets/review/manus-cover.webp',kind:'demo',caption:'Give the demo a brief and follow planning, tasks and output as the workflow unfolds.'},
 {id:'contextos',title:'ContextOS',subtitle:'Memory Keeper · Interactive preview',src:'/assets/review/contextos-cover.webp',kind:'demo',caption:'Explore the newer Memory Keeper interface: Today, notes, paths, people and calendar. English sample content; no backend connection.'},
 {id:'network',title:'AgentNetwork-Red',subtitle:'Agent swarm · Interactive demo',src:'/assets/review/network-cover.webp',kind:'demo',caption:'Explore the swarm display. An interface experiment in observing many agents at once.'},
 {id:'guild',title:'AGuild',subtitle:'Open quests · Interactive preview',src:'/assets/review/guild-cover.webp',kind:'demo',caption:'Inspect the quest-board interaction. Public task postings and contributor responses form the underlying project.'},
]
export function WorkMedia({id,active=true}:{id:string;active?:boolean}){
 const p=works.find(p=>p.id===id)!;const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(!active)video.current?.pause()},[active]);
 if(p.kind==='film')return <video ref={video} key={id} controls playsInline preload={active?'metadata':'none'} poster={p.src} src={'/assets/review/'+p.video} aria-label={p.title+' product film'}/>;
 return <div className="work-live-demo">{id==='connectme'?<MistrePreview active={active}/>:id==='entroflow'?<EntroFlowPreview active={active}/>:id==='manus'?<VisibleManusPreview active={active}/>:id==='contextos'?<ContextOSPreview active={active}/>:id==='network'?<AgentNetworkPreview active={active}/>:<AGuildPreview active={active}/>}</div>
}
const galleryWorks=works.filter(p=>p.id!=='guild');
export default function WorksCarousel(){
 const root=useRef<HTMLElement>(null), sticky=useRef<HTMLDivElement>(null), rail=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState(-1)
 useEffect(()=>{
  let raf=0
  const update=()=>{
   raf=0
   const section=root.current,frame=sticky.current,track=rail.current
   if(!section||!frame||!track)return
   const rect=section.getBoundingClientRect(),mobile=window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches
   if(mobile){
    const cards=[...track.children] as HTMLElement[]
    const nearest=cards.map((card,i)=>({i,d:Math.abs(card.getBoundingClientRect().top-window.innerHeight*.15)})).sort((a,b)=>a.d-b.d)[0]
    setActive(rect.bottom>0&&rect.top<window.innerHeight?nearest.i:-1)
    track.style.transform=''
    return
   }
   const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,section.offsetHeight-frame.offsetHeight)))
   const first=track.firstElementChild as HTMLElement,last=track.lastElementChild as HTMLElement
   const distance=last.offsetLeft-first.offsetLeft
   track.style.transform=`translate3d(${-progress*distance}px,0,0)`
   setActive(rect.bottom>0&&rect.top<window.innerHeight?Math.round(progress*(galleryWorks.length-1)):-1)
  }
  const request=()=>{if(!raf)raf=requestAnimationFrame(update)}
  const ro=new ResizeObserver(request);ro.observe(root.current!);ro.observe(sticky.current!)
  window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request)
  const positionProject=()=>{
   const index=galleryWorks.findIndex(p=>'#'+p.id===location.hash)
   if(index<0||!root.current||!sticky.current)return
   const section=root.current,frame=sticky.current
   requestAnimationFrame(()=>{
    if(window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches){
     document.getElementById(galleryWorks[index].id)?.scrollIntoView({behavior:'instant'})
    }else{
     // Project anchors map to vertical progress, not the rail's overflow scroll.
     frame.scrollLeft=0
     window.scrollTo({top:window.scrollY+section.getBoundingClientRect().top+index/(galleryWorks.length-1)*(section.offsetHeight-frame.offsetHeight),behavior:'instant'})
    }
    request()
   })
  }
  window.addEventListener('hashchange',positionProject)
  positionProject();update()
  return()=>{cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('scroll',request);window.removeEventListener('resize',request);window.removeEventListener('hashchange',positionProject)}
 },[])
 return <section ref={root} id="jobs" className="works-section works-section--rail" style={{'--work-count':galleryWorks.length} as CSSProperties}>
  <div ref={sticky} className="works-rail-sticky">
   <div className="revision-label"><span>02 — Works</span><span>Jojo</span></div>
   <div ref={rail} className="works-rail">
    {galleryWorks.map((p,i)=><article key={p.id} id={p.id} className={`work-frame${active===i?' is-current':''}`}>
     <div className="work-frame-media">{active===i?<WorkMedia id={p.id}/>:<img src={p.src} alt={p.title} loading="lazy"/>}</div>
     <header><h2>{p.title}</h2><span>{p.subtitle}</span></header>
    </article>)}
   </div>
  </div>
 </section>
}
