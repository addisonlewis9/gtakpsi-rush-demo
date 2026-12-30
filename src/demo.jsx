import {useState,useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import Fuse from 'fuse.js'
import {filterDashboardRushees,shuffleArray} from './features/dashboard/list'
import './index.css'

const nights=['Open house','Case night','Social']
const key='rush-preview-v2'
const people=['Avery Chen','Milo Davis','Sam Rivera','Noor Patel','Kai Park','Lena West','Eli Reed','Zoe James'].map((name,i)=>{
 const initials=name.split(' ').map(s=>s[0]).join('')
 const color=['#22515a','#64384c','#304877','#875032'][i%4]
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220"><rect width="360" height="220" fill="${color}"/><g fill="none" stroke="white" stroke-opacity=".17">${Array.from({length:24},(_,j)=>`<circle cx="${i%2?280:80}" cy="110" r="${j*9}"/>`).join('')}</g><text x="180" y="132" text-anchor="middle" fill="white" font-size="66" font-family="Georgia">${initials}</text></svg>`
 return {name,id:i,gtid:String(100000001+i),email:name.toLowerCase().replace(' ','.')+'@example.com',major:['Computer Science','Economics','Industrial Engineering','Business'][i%4],class:i%3?'Sophomore':'Freshman',image_url:'data:image/svg+xml,'+encodeURIComponent(svg),events:nights.slice(0,1+i%3),note:''}
})
import {HashRouter,Routes,Route,useNavigate,useParams,Link} from 'react-router-dom'
import Home from './pages/Home'
import LoginView from './features/auth/LoginView'
import BasicInfoFields from './features/registration/BasicInfoFields'
import DashboardView from './features/dashboard/DashboardView'
import Profile from './features/rushee/zoom/RusheeProfileHeader'
import {BrotherVotingContext} from './features/voting/brother/BrotherVotingContext'
import Preview from './features/voting/brother/RusheePreviewCard'
import Panel from './features/voting/brother/VotingPanel'
import Column from './features/sorting/ViewerSortingColumn'
import {STATUSES} from './features/sorting/board'
import Nav from './DemoNav'
const btn='rounded-xl bg-black text-white px-5 py-3'
function Login(){
 const email=useRef(),password=useRef(),go=useNavigate()
 useLayoutEffect(()=>{
  email.current.value='member@example.com'
  password.current.value='demo-only'
  email.current.readOnly=password.current.readOnly=true
 },[])
 return <LoginView email={email} password={password} handleLogin={()=>go('/dashboard')} handleKeyPress={e=>{if(e.key==='Enter')go('/dashboard')}}/>
}
function Registration({add}){
 const form=useRef()
 useLayoutEffect(()=>{
 const inputs=form.current.querySelectorAll('input')
 const values=['Sky','Bennett','sky@example.com','On campus','555-0100','100000009']
 inputs.forEach((el,i)=>{el.value=values[i];el.readOnly=true})
 form.current.querySelectorAll('select').forEach(el=>el.selectedIndex=1)
 },[])
 return <main className="max-w-3xl mx-auto px-4 py-8"><Link to="/">← Home</Link><h1 className="text-3xl my-5">Register for Rush</h1>
 <p className="mb-4">Sample registration · Change the dropdowns and add Sky to the demo dashboard.</p>
 <div className="card-apple p-6 space-y-4" ref={form}><BasicInfoFields/><button className={btn} onClick={()=>{
 const value=id=>form.current.querySelector('#grid-'+id)?.value
 add({major:value('major'),class:value('year'),pronouns:value('pronouns')})
 }}>Add sample applicant</button></div></main>
}
function Dashboard({rows}){
 const [query,search]=useState(''),[selectedMajor,setSelectedMajor]=useState('All'),[selectedClass,setSelectedClass]=useState('All'),[selectedSort,setSelectedSort]=useState('none')
 const [order,setOrder]=useState(rows.map(r=>r.id))
 const go=useNavigate()
 const eligible=order.map(id=>rows.find(r=>r.id===id)).filter(r=>(selectedMajor==='All'||r.major===selectedMajor)&&(selectedClass==='All'||r.class===selectedClass))
 const shown=filterDashboardRushees(eligible,{query,selectedMajor,selectedClass,selectedSort},new Fuse(eligible,{keys:['name','email','major','gtid'],threshold:.3}))
 return <><DashboardView status={{}} availability={{}} filters={{query,handleSearch:e=>search(e.target.value),rushees:rows,selectedMajor,setSelectedMajor,selectedClass,setSelectedClass,selectedSort,setSelectedSort,onShuffle:()=>{setSelectedSort('none');setOrder(shuffleArray(order))}}} cards={{rushees:shown,showRatings:true,onOpen:r=>go('/profile/'+r.id)}}/>
 {!shown.length&&<p className="fixed bottom-20 text-center w-full">No matches. Try another name or filter.</p>}</>
}
function Detail({rows,save}){
 const r=rows[Number(useParams().id)],go=useNavigate()
 if(!r)return <Link to="/dashboard">Dashboard</Link>
 return <><Nav/><main className="pt-24 p-4 pb-20 max-w-4xl mx-auto"><button className="mb-4" onClick={()=>go(-1)}>← Back</button>
 <Profile rushee={r} isBidCommitteeMode={()=>false}/>
 <form className="card-apple p-6 space-y-5" onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget)
 save(r.id,{note:f.get('note'),events:f.getAll('event'),score:Number(f.get('score')),status:f.get('status')});go(-1)
 }}>
 <fieldset><legend className="mb-2 font-semibold">Attendance</legend>{nights.map(n=><label className="mr-4 inline-block" key={n}><input name="event" type="checkbox" value={n} defaultChecked={r.events.includes(n)}/> {n}</label>)}</fieldset>
 <label className="block">Comments<textarea className="input-apple" name="note" defaultValue={r.note} maxLength={500} placeholder="Fictional notes only"/></label>
 <label className="block">Rating<select className="input-apple" name="score" defaultValue={r.score||0}><option value="0">Not rated</option>{[1,2,3,4,5].map(i=><option key={i} value={i}>{i} / 5</option>)}</select></label>
 <label className="block">Sorting group<select className="input-apple" name="status" defaultValue={r.status}>{STATUSES.map(s=><option value={s.key} key={s.key}>{s.label}</option>)}</select></label>
 <button className={btn}>Save changes</button></form></main></>
}
function Voting({rows,save}){
 const [i,set]=useState(0),r=rows[i]
 return <><Nav/><main className="pt-24 p-5 pb-20 max-w-4xl mx-auto"><h1 className="text-3xl mb-5">Voting · {i+1} / {rows.length}</h1>
 <div className="grid md:grid-cols-2 gap-5"><BrotherVotingContext.Provider value={{rushee:r}}><Preview/></BrotherVotingContext.Provider>
 <Panel title="Sample ballot"><p>{r.note||'No comments yet.'}</p>
 <p className="my-5">Would you invite this applicant back?</p>
 {['Yes','No','Abstain'].map(v=><button key={v} aria-pressed={r.vote===v} className={r.vote===v?btn:'px-4 py-3'} onClick={()=>save(r.id,{vote:v})}>{v}</button>)}
 {r.vote&&<p role="status" className="mt-5">Your vote: {r.vote}. Simulated totals: {3+i%4+Number(r.vote==='Yes')} yes, {2+Number(r.vote==='No')} no, {1+Number(r.vote==='Abstain')} abstaining.</p>}</Panel></div>
 <div className="flex justify-between my-6"><button disabled={!i} onClick={()=>set(i-1)}>Previous</button>{i<rows.length-1?<button className={btn} onClick={()=>set(i+1)}>Next applicant</button>:<Link to="/sorting">View sorting board →</Link>}</div></main></>
}
function Demo(){
 const [edits,update]=useState(()=>JSON.parse(localStorage.getItem(key)||'{}')),go=useNavigate()
 function save(id,patch){const next={...edits,[id]:{...edits[id],...patch}};localStorage.setItem(key,JSON.stringify(next));update(next)}
 const pool=edits[8]?[{...people[0],id:8,gtid:'100000009',name:'Sky Bennett',email:'sky@example.com',image_url:people[0].image_url.replace('AC','SB'),events:[]},...people]:people
 const rows=pool.map(person=>{
 const r={status:STATUSES[person.id%4].key,...person,...edits[person.id]}
 const [first_name,last_name]=r.name.split(' ')
 return {...r,first_name,last_name,fullName:r.name,rushNumber:r.id+1,attendance:r.events.map(name=>({name})),ratings:r.score?[{name:'Overall',value:r.score}]:[],interactions_by_night:nights.map((name,i)=>({name,night_index:i+1,interactions:r.events.includes(name)?1:0}))}
 })
 const columns=Object.fromEntries(STATUSES.map(s=>[s.key,rows.filter(r=>r.status===s.key)]))
 return <><Routes>
 <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/>
 <Route path="/register" element={<Registration add={v=>{save(8,v);go('/dashboard')}}/>}/>
 <Route path="/dashboard" element={<Dashboard rows={rows}/>}/>
 <Route path="/profile/:id" element={<Detail rows={rows} save={save}/>}/>
 <Route path="/voting" element={<Voting rows={rows} save={save}/>}/>
 <Route path="/sorting" element={<><Nav/><main className="pt-24 p-5"><h1 className="text-3xl">Sorting</h1><p className="my-4">Select an applicant to change their sorting group.</p><div className="flex gap-3 flex-wrap pb-20">{STATUSES.map(col=><Column key={col.key} col={col} columns={columns} showRusheeNames onOpen={r=>go('/profile/'+r.id)}/>)}</div></main></>}/>
 <Route path="*" element={<Link to="/">Return home</Link>}/></Routes>
 <div className="fixed bottom-0 w-full bg-white text-center text-xs p-2 border-t z-50">GT AKPsi team project · Fictional demo · Changes stay in this browser</div></>
}
createRoot(document.getElementById('root')).render(<HashRouter><Demo/></HashRouter>)
