import {useEffect,useState} from 'react'
import {profile,projects,skills,resume} from './data'

const KEY='dsa-log'
const day=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return day(d)}
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return []}}
const box='bg-card border border-line rounded-xl p-5'
const TOPICS=['Arrays','Strings','Linked lists','Stacks and queues','Trees','Graphs','Dynamic programming','Other']
const LEVELS=['Easy','Medium','Hard']

function Heatmap({log}){
  const count={};log.forEach(p=>count[p.date]=(count[p.date]||0)+1)
  const pad=6-new Date().getDay()
  const days=Array.from({length:112-pad},(_,i)=>ago(111-pad-i))
  return <div className="grid grid-rows-7 grid-flow-col gap-1 w-fit max-w-full overflow-x-auto" role="img" aria-label={`Problems solved over 16 weeks: ${days.reduce((s,d)=>s+(count[d]||0),0)}`}>
    {days.map(d=><i key={d} title={`${d}: ${count[d]||0} solved`} className="w-3 h-3 sm:w-4 sm:h-4 rounded-sm" style={{background:count[d]?'var(--accent)':'var(--line)',opacity:count[d]?Math.min(1,.4+count[d]*.2):1}}/>)}
  </div>
}

function Tracker({log,save}){
  const blank={name:'',topic:TOPICS[0],level:LEVELS[0],date:ago(0)}
  const [f,setF]=useState(blank)
  const set=k=>e=>setF({...f,[k]:e.target.value})
  const add=e=>{e.preventDefault();if(!f.name.trim()||!f.date)return;save([{...f,id:Date.now()},...log]);setF({...blank,date:f.date})}
  return <section id="tracker"><h2>DSA tracker</h2>
    <form onSubmit={add} className="grid sm:grid-cols-5 gap-2 mb-4">
      <input aria-label="Problem name" placeholder="Problem name" value={f.name} onChange={set('name')} required/>
      <select aria-label="Topic" value={f.topic} onChange={set('topic')}>{TOPICS.map(t=><option key={t}>{t}</option>)}</select>
      <select aria-label="Difficulty" value={f.level} onChange={set('level')}>{LEVELS.map(t=><option key={t}>{t}</option>)}</select>
      <input aria-label="Date solved" type="date" max={ago(0)} value={f.date} onChange={set('date')} required/>
      <button className="bg-accent text-bg rounded-md px-3 py-2 font-semibold">Add problem</button>
    </form>
    <div className="grid sm:grid-cols-2 gap-4">
      <div className={box}>{TOPICS.map(t=>{const n=log.filter(p=>p.topic===t).length;return <div key={t} className="mb-2 text-sm">
        <div className="flex justify-between"><span>{t}</span><span>{n}</span></div>
        <div className="h-1.5 bg-line rounded"><div className="h-full bg-accent rounded" style={{width:`${log.length?n/log.length*100:0}%`}}/></div></div>})}</div>
      <ul className={box+' max-h-80 overflow-auto'}>{!log.length&&<li className="text-mute">Add your first solved problem to start a streak.</li>}
        {log.map(p=><li key={p.id} className="flex justify-between gap-3 py-2 border-b border-line">
          <span>{p.name}<small className="block text-mute">{p.level}, {p.topic}, {p.date}</small></span>
          <button className="text-sm text-mute underline" onClick={()=>save(log.filter(x=>x.id!==p.id))}>Remove</button></li>)}</ul>
    </div></section>
}

function GitHub(){
  const [state,setState]=useState({msg:'Loading activity…',items:[]})
  useEffect(()=>{if(!profile.github)return
    fetch(`https://api.github.com/users/${profile.github}/repos?sort=pushed&per_page=5`).then(r=>{if(!r.ok)throw 0;return r.json()})
    .then(items=>setState({msg:items.length?'':'No public repositories yet.',items}))
    .catch(()=>setState({msg:'GitHub activity couldn’t load here. Check the username, or view it on the deployed site.',items:[]}))},[])
  return <section id="activity"><h2>Coding activity</h2><div className={box}>
    {!profile.github?<p className="text-mute">Add your GitHub username in data.js to list recently updated repositories.</p>:<>
      <p className="text-mute">{state.msg}</p>
      {state.items.map(r=><a key={r.id} href={r.html_url} target="_blank" rel="noreferrer" className="flex justify-between gap-3 py-2"><span className="underline">{r.name}</span><span className="text-mute text-sm">{day(new Date(r.pushed_at))}</span></a>)}</>}
  </div></section>
}

export default function App(){
  const [log,setLog]=useState(load)
  const save=v=>{setLog(v);try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}
  const dates=new Set(log.map(p=>p.date))
  let streak=0;for(let i=dates.has(ago(0))?0:1;dates.has(ago(i));i++)streak++
  return <div className="max-w-4xl mx-auto px-5">
    <nav className="flex flex-wrap gap-5 py-5 text-sm">{['projects','skills','tracker','activity','resume'].map(s=><a key={s} href={'#'+s} className="capitalize hover:text-accent">{s}</a>)}</nav>
    <header className="py-10 grid md:grid-cols-2 gap-8 items-center">
      <div><h1 className="text-5xl sm:text-6xl font-extrabold leading-none">{profile.name}</h1>
        <p className="text-xl mt-3">{profile.role}</p><p className="text-mute mt-2">{profile.about}</p>
        <a className="inline-block mt-4 underline text-accent" href={'mailto:'+profile.email}>{profile.email}</a></div>
      <div className={box}><Heatmap log={log}/><p className="mt-4"><b>{log.length}</b> solved, <b>{streak}</b>-day streak</p></div>
    </header>
    <main className="space-y-16 pb-16">
      <section id="projects"><h2>Projects</h2><div className="divide-y divide-line">{projects.map(p=><article key={p.name} className="py-4 grid sm:grid-cols-3 gap-2">
        <h3 className="font-bold text-lg">{p.link?<a className="underline" href={p.link} target="_blank" rel="noreferrer">{p.name}</a>:p.name}</h3>
        <p className="sm:col-span-2">{p.text}<span className="block text-sm text-mute">{p.stack}</span></p></article>)}</div></section>
      <section id="skills"><h2>Skills</h2><dl className={box}>{Object.entries(skills).map(([k,v])=><div key={k} className="grid sm:grid-cols-3 py-2"><dt className="font-semibold">{k}</dt><dd className="sm:col-span-2">{v}</dd></div>)}</dl></section>
      <Tracker log={log} save={save}/>
      <GitHub/>
      <section id="resume"><h2>Resume</h2>{resume.map(r=><div key={r.title} className="mb-5 border-l-4 border-accent pl-4"><h3 className="font-bold">{r.title}</h3><p className="text-sm text-mute">{r.place}, {r.when}</p><p>{r.text}</p></div>)}</section>
    </main>
  </div>
}
