import { useEffect, useState } from 'react'
import axios from 'axios'

export default function SupervisorReview(){
  const [apps, setApps] = useState([])
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(80)
  const [comments, setComments] = useState('')

  useEffect(()=>{
    const token = localStorage.getItem('sims_token')
    axios.get((process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000') + '/api/applications', { headers: { Authorization: `Bearer ${token}` }})
      .then(r=> setApps(r.data.data || []))
      .catch(()=> setApps([]))
  },[])

  async function submitEvaluation(){
    if (!selected) return alert('select application')
    const token = localStorage.getItem('sims_token')
    try{
      await axios.post((process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000') + '/api/evaluations', {
        application_id: selected.id,
        score, comments
      }, { headers: { Authorization: `Bearer ${token}` }})
      alert('Evaluation submitted')
    }catch(err){
      alert('Submit failed')
    }
  }

  return (
    <div style={{padding:20}}>
      <h1>Supervisor — Review Applications</h1>
      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <h3>Applications</h3>
          <ul>
            {apps.map(a=> (
              <li key={a.id} style={{cursor:'pointer'}} onClick={()=> setSelected(a)}>
                {a.id} — {a.internship_id} — {a.status}
              </li>
            ))}
          </ul>
        </div>
        <div style={{flex:1}}>
          <h3>Evaluation</h3>
          {selected ? (
            <div>
              <p>Application ID: {selected.id}</p>
              <div>Score: <input type="number" value={score} onChange={e=>setScore(Number(e.target.value))} /></div>
              <div><textarea value={comments} onChange={e=>setComments(e.target.value)} placeholder="comments" /></div>
              <button onClick={submitEvaluation}>Submit Evaluation</button>
            </div>
          ) : <p>Select an application to evaluate</p>}
        </div>
      </div>
    </div>
  )
}
