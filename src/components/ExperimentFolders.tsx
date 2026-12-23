import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import useMobile from '../hooks/useMobile'
// @ts-ignore Exact React Bits JS-CSS registry source.
import Folder from './Folder'
// @ts-ignore Exact React Bits JS-CSS registry source.
import FolderFloat from './FolderFloat'
import {WorkMedia} from './WorksCarousel'
import {CompanyLab,WearableLab,EvidenceNote,extraNotes} from './EvidenceSections'
import {ReasoningNote} from './ReviewRevision'
import './ExperimentFolders.css'
const projects=[
 {title:'Lux in Don’t Starve',subtitle:'Playable mod · Gameplay capture',image:'/assets/review/lux-poster.webp',id:'lux'},
 {title:'AGuild',subtitle:'Open quests · Interactive board',image:'/assets/review/guild-board-cover.webp',id:'guild'},
 {title:'Company Context',subtitle:'Native macOS app',image:'/assets/review/company-native.webp',id:'company'},
 {title:'Wearable AI',subtitle:'Devices · Hardware study',image:'/assets/review/wearable-pair.webp',id:'wearable'},
]
const notes=[
 {title:'Less reasoning, faster letters. But were they better?',id:'reasoning'},
 ...extraNotes.map(n=>({title:n.title,id:n.id})),
]
function ProjectPage({id}:{id:string}){
 if(id==='guild')return <article className="evidence-lab"><header><h2>AGuild</h2><span>Open quests · Interactive preview</span></header><div className="lab-live"><WorkMedia id="guild"/></div><p className="evidence-caveat">Interactive quest-board preview. Public task postings and contributor responses form the underlying project.</p></article>
 if(id==='company')return <CompanyLab/>
 if(id==='wearable')return <WearableLab/>
 return <article className="evidence-lab"><header><h2>Lux in Don’t Starve</h2><span>Playable mod · Gameplay capture</span></header><video className="lab-video" controls playsInline preload="metadata" poster="/assets/review/lux-poster.webp" src="/assets/review/lux-gameplay.mp4"/><p className="evidence-caveat">Abilities, equipment and visual effects in the game. 01:19 · Original capture.</p><p className="lab-credit">Unofficial fan project. Game and character rights belong to their respective owners.</p></article>
}
export default function ExperimentFolders(){
 const mobile = useMobile()
 const [selection,setSelection]=useState<{type:'project'|'note';id:string}|null>(null)
 const [projectsOpen,setProjectsOpen]=useState(false)
 const [notesOpen,setNotesOpen]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const opener=useRef<HTMLElement|null>(null)
 const close=()=>{
  setSelection(null)
  if(notes.some(note=>'#'+note.id===location.hash))history.replaceState(history.state,'',location.pathname+location.search+'#experiments')
 }
 const open=(type:'project'|'note',id:string)=>{
  if(!dialog.current?.open)opener.current=document.activeElement as HTMLElement
  setSelection({type,id})
 }
 const isOpen=selection!==null
 useEffect(()=>{
  const onHash=()=>{
   const id=location.hash.slice(1)
   if(notes.some(note=>note.id===id))open('note',id)
  }
  onHash()
  window.addEventListener('hashchange',onHash)
  return()=>window.removeEventListener('hashchange',onHash)
 },[])
 useEffect(()=>{dialog.current?.querySelector('.experiment-dialog-page')?.scrollTo(0,0)},[selection])
 useEffect(()=>{
  if(!isOpen)return
  const overflow=document.body.style.overflow
  dialog.current?.showModal();document.body.style.overflow='hidden'
  return()=>{document.body.style.overflow=overflow;opener.current?.focus({preventScroll:true})}
 },[isOpen])
 return <section id="experiments" className="revision-section experiment-folders">
  <span id="labs" className="folder-anchor"/><span id="notes" className="folder-anchor"/>
  <div className="revision-label"><span>03 — Experiments & Notes</span><span>Jojo</span></div>
  {mobile ? <div className="mobile-experiments">
   <details open><summary><span>Projects</span><small>{projects.length}</small><i className="mobile-accordion-icon" aria-hidden="true"/></summary><div className="mobile-project-list">{projects.map(project=><button type="button" key={project.id} onClick={()=>open('project',project.id)} aria-haspopup="dialog"><img src={project.image} alt="" loading="lazy"/><span><strong>{project.title}</strong><small>{project.subtitle}</small></span><b aria-hidden="true">↗</b></button>)}</div></details>
   <details><summary><span>Notes</span><small>{notes.length}</small><i className="mobile-accordion-icon" aria-hidden="true"/></summary><div className="mobile-note-list">{notes.map((note,index)=><button type="button" key={note.id} onClick={()=>open('note',note.id)} aria-haspopup="dialog"><small>{String(index+1).padStart(2,'0')}</small><span>{note.title}</span><b aria-hidden="true">↗</b></button>)}</div></details>
  </div> : <div className="experiment-folder-pair">
   <div className={`experiment-folder-cell project-folder-cell${projectsOpen?' is-open':''}`}><Folder onOpenChange={setProjectsOpen} label="Projects" color="#52525b" paperColor="#efeee9" theme="dark" zoomOnClick={false} items={projects.map(p=>({title:p.title,content:<div className="folder-project-sheet"><img src={p.image} alt=""/><strong>{p.title}</strong></div>}))} onItemClick={(_item:unknown,index:number)=>open('project',projects[index].id)}/></div>
  <div className={`experiment-folder-cell note-folder-cell${notesOpen?' is-open':''}`}><FolderFloat onOpenChange={setNotesOpen} label="Notes" sublabel={`${notes.length} notes`} items={notes.map(n=>n.title)} trigger="click" closeOnSelect={false} physics drift={0.5} onSelect={(_value:unknown,index:number)=>open('note',notes[index].id)} folderColor="#3f3f46" frontColor="#52525b" paperColor="#f5f5f5" itemColor="#f5f5f5" itemTextColor="#18181b" labelColor="#f5f5f5" width={200} height={148} radius={14} spread={180} lift={26} tilt={8} flapAngle={34} restAngle={16} openDuration={520} stagger={45} bounce={0.3}/></div>
  </div>}
  {selection&&createPortal(<dialog ref={dialog} className="experiment-dialog" aria-label={selection.type==='project'?projects.find(p=>p.id===selection.id)?.title:notes.find(n=>n.id===selection.id)?.title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><div className="experiment-dialog-toolbar">{selection.type==='note'&&<a className="note-permalink" href={`/notes/${selection.id}/`}>Read as a page ↗</a>}<button type="button" autoFocus className="experiment-dialog-close" onClick={close} aria-label="Close detail">Close</button></div><div className="experiment-dialog-page">{selection.type==='project'?<ProjectPage id={selection.id}/>:selection.id==='reasoning'?<ReasoningNote/>:<EvidenceNote id={selection.id}/>}</div></dialog>,document.body)}
 </section>
}
