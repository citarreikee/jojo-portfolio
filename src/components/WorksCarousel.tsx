import { useEffect, useRef, useState } from 'react'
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
 {id:'guild',title:'AGuild',subtitle:'Open quests · Interactive preview',src:'/assets/review/guild-cover.webp',kind:'demo',caption:'Inspect the quest-board interaction. Public task postings and contributor responses form the underlying project.'},
]
export function WorkMedia({id,active=true}:{id:string;active?:boolean}){
 const p=works.find(p=>p.id===id)!;const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(!active)video.current?.pause()},[active]);
 if(p.kind==='film')return <video ref={video} key={id} controls playsInline preload={active?'metadata':'none'} poster={p.src} src={'/assets/review/'+p.video} aria-label={p.title+' product film'}/>;
 return <div className="work-live-demo">{id==='connectme'?<MistrePreview active={active}/>:id==='entroflow'?<EntroFlowPreview active={active}/>:id==='manus'?<VisibleManusPreview active={active}/>:id==='network'?<AgentNetworkPreview active={active}/>:<AGuildPreview active={active}/>}</div>
}
const galleryWorks=works.filter(p=>p.id!=='guild');
function WorkCard({project}:{project:typeof works[number]}) {
 const card=useRef<HTMLElement>(null)
 const [visible,setVisible]=useState(false)
 const [loaded,setLoaded]=useState(false)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{
   setVisible(entry.isIntersecting)
   if(entry.isIntersecting)setLoaded(true)
  },{rootMargin:'120px 0px'})
  if(card.current)observer.observe(card.current)
  return()=>observer.disconnect()
 },[])
 return <article ref={card} id={project.id} className="work-grid-card">
  <div className="work-grid-media">{loaded?<WorkMedia id={project.id} active={visible}/>:<img src={project.src} alt={project.title} loading="lazy"/>}</div>
  <header className="work-grid-caption"><h3>{project.title}</h3><span>{project.subtitle}</span>{project.href && <a className="work-project-link" href={project.href} target="_blank" rel="noopener noreferrer">{project.linkLabel} <span aria-hidden="true">↗</span></a>}</header>
 </article>
}
export default function WorksCarousel(){
 return <section id="jobs" className="works-section works-section--grid">
  <div className="revision-label"><span>02 — Works</span><span>Jojo</span></div>
  <h2 className="works-grid-title">Works<span>({galleryWorks.length})</span></h2>
  <div className="works-grid">{galleryWorks.map(project=><WorkCard key={project.id} project={project}/>)}</div>
 </section>
}
