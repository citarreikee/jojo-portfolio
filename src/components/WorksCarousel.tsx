import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import useMobile from '../hooks/useMobile'
import MistrePreview from './MistrePreview'
import VisibleManusPreview from './VisibleManusPreview'
import EntroFlowPreview from './EntroFlowPreview'
import AgentNetworkPreview from './AgentNetworkPreview'
import AGuildPreview from './AGuildPreview'
import './WorksCarousel.css'

export const works = [
 {id:'recordercat',title:'RecorderCat',subtitle:'iPhone & Apple Watch · Product film',src:'/assets/review/recorder-poster.webp',kind:'film',href:'https://apps.apple.com/app/id6833359167',linkLabel:'Download on the App Store',caption:'Live transcription, a recording companion, and a watch interaction built around three states.',video:'recorder-demo.mp4'},
 {id:'zoi',title:'Zoi',subtitle:'Personal context · TestFlight beta',src:'/assets/review/zoi-cover.webp',kind:'film',href:'https://testflight.apple.com/join/XqJ7E5Yc',linkLabel:'Join the TestFlight beta',caption:'From recording to people, experiences and projects. A product walkthrough across ten iterations.',video:'zoi-story.mp4'},
 {id:'connectme',title:'ConnectMe',subtitle:'Relationship maps · Interactive demo',src:'/assets/review/connectme-cover.webp',kind:'demo',href:'https://entroconnect.me',linkLabel:'Visit ConnectMe',caption:'Explore the graph, select a person, or search. The live product also includes YC and MiraclePlus S24 canvases.'},
 {id:'entroflow',title:'EntroFlow',subtitle:'Physical AI · Interactive demo',src:'/assets/review/entroflow-cover.webp',kind:'demo',href:'https://entroflow.ai',linkLabel:'Visit EntroFlow',caption:'An interface connecting AI to physical devices. The interactive Robomix office scene is one application of EntroFlow.'},
 {id:'manus',title:'Visible Manus',subtitle:'Agent workflows · Interactive demo',src:'/assets/review/manus-cover.webp',kind:'demo',href:'https://github.com/citarreikee/visible_manus',linkLabel:'View on GitHub',caption:'Give the demo a brief and follow planning, tasks and output as the workflow unfolds.'},
 {id:'network',title:'AgentNetwork-Red',subtitle:'Agent swarm · Interactive demo',src:'/assets/review/network-cover.webp',kind:'demo',caption:'Explore the swarm display. An interface experiment in observing many agents at once.'},
 {id:'guild',title:'AGuild',subtitle:'Open quests · Interactive preview',src:'/assets/review/guild-board-cover.webp',kind:'demo',caption:'Inspect the quest-board interaction. Public task postings and contributor responses form the underlying project.'},
]
export function WorkMedia({id,active=true,autoRun=true,autoPlay=false}:{id:string;active?:boolean;autoRun?:boolean;autoPlay?:boolean}){
 const p=works.find(p=>p.id===id)!;const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(!active)video.current?.pause()},[active]);
 useEffect(()=>{if(autoPlay&&video.current){video.current.play().catch(()=>{})}},[autoPlay]);
 if(p.kind==='film')return <video ref={video} key={id} controls playsInline autoPlay={autoPlay} preload={active||autoPlay?'metadata':'none'} poster={p.src} src={'/assets/review/'+p.video} aria-label={p.title+' product film'}/>;
 return <div className="work-live-demo">{id==='connectme'?<MistrePreview active={active}/>:id==='entroflow'?<EntroFlowPreview active={active}/>:id==='manus'?<VisibleManusPreview active={active} autoRun={autoRun}/>:id==='network'?<AgentNetworkPreview active={active}/>:<AGuildPreview active={active}/>}</div>
}
const galleryWorks=works.filter(p=>p.id!=='guild');
function DemoDialog({project, onClose}:{project:typeof works[number]; onClose:()=>void}) {
 const dialog = useRef<HTMLDialogElement>(null)
 useEffect(() => {
  const focus = document.activeElement as HTMLElement | null
  const overflow = document.body.style.overflow
  dialog.current?.showModal()
  document.body.style.overflow = 'hidden'
  return () => {document.body.style.overflow = overflow; focus?.focus({preventScroll:true})}
 }, [])
 return createPortal(<dialog ref={dialog} className="work-demo-dialog" aria-label={`${project.title} interactive demo`} onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}>
  <header className="work-demo-toolbar"><h2>{project.title}</h2><button type="button" autoFocus onClick={onClose} aria-label="Close interactive demo">Close</button></header>
  <div className="work-demo-body"><WorkMedia id={project.id} autoRun={false}/></div>
 </dialog>, document.body)
}
function WorkCard({project, mobile}:{project:typeof works[number]; mobile:boolean}) {
 const card=useRef<HTMLElement>(null)
 const [visible,setVisible]=useState(false)
 const [loaded,setLoaded]=useState(false)
 const [expanded,setExpanded]=useState(false)
 const [playing,setPlaying]=useState(false)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{
   setVisible(entry.isIntersecting)
   if(entry.isIntersecting)setLoaded(true)
  },{rootMargin:'120px 0px'})
  if(card.current)observer.observe(card.current)
  return()=>observer.disconnect()
 },[])
 return <article ref={card} id={project.id} className={`work-grid-card work-grid-card--${project.kind}`}>
  <div className="work-grid-media">
   {(mobile || expanded) && project.kind==='demo'
    ? <button type="button" className="work-demo-launch" aria-label={`Open ${project.title} interactive demo`} aria-haspopup="dialog" onClick={()=>setExpanded(true)}><img src={project.src} alt="" loading="lazy"/><span>Live demo <span aria-hidden="true">↗</span></span></button>
    : mobile && project.kind==='film' && !playing
    ? <button type="button" className="work-film-launch" aria-label={`Play ${project.title} product film`} onClick={()=>setPlaying(true)}><img src={project.src} alt="" loading="lazy"/><span className="work-film-play" aria-hidden="true"><svg width="16" height="18" viewBox="0 0 16 18" fill="none"><path d="M2 1.8L14.5 9L2 16.2V1.8Z" fill="currentColor"/></svg></span></button>
    : loaded||playing ? <WorkMedia id={project.id} active={visible} autoPlay={mobile && playing}/> : <img src={project.src} alt={project.title} loading="lazy"/>}
  </div>
  <header className="work-grid-caption">
   <h3>{project.title}</h3>
   <span>{project.subtitle}</span>
   {project.href && <a className="work-project-link" href={project.href} target="_blank" rel="noopener noreferrer">{project.linkLabel} <span aria-hidden="true">↗</span></a>}
  </header>
  {expanded && <DemoDialog project={project} onClose={()=>setExpanded(false)}/>}
 </article>
}
export default function WorksCarousel(){
 const mobile=useMobile()
 return <section id="jobs" className="works-section works-section--grid">
  <div className="revision-label"><span>02 — Works</span><span>Jojo</span></div>
  <h2 className="works-grid-title">Works<span>({galleryWorks.length})</span></h2>
  <div className="works-grid">{galleryWorks.map(project=><WorkCard key={project.id} project={project} mobile={mobile}/>)}</div>
 </section>
}
