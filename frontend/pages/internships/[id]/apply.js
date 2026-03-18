import { useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'

export default function Apply(){
  const router = useRouter()
  const { id } = router.query
  const [file, setFile] = useState(null)
  const [cover, setCover] = useState('')

  async function handle(e){
    e.preventDefault()
    const token = localStorage.getItem('sims_token')
    try{
      const form = new FormData()
      form.append('internship_id', id)
      if (file) form.append('resume', file)
      form.append('cover_letter', cover)

      await axios.post((process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000') + '/api/applications', form, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      })
      alert('Application submitted')
      router.push('/dashboard')
    }catch(err){
      alert('Submit failed')
    }
  }

  return (
    <div style={{padding:20}}>
      <h1>Apply for Internship {id}</h1>
      <form onSubmit={handle}>
        <div>
          <input type="file" accept=".pdf,.doc,.docx" onChange={e=> setFile(e.target.files[0])} />
        </div>
        <div><textarea placeholder="cover letter" value={cover} onChange={e=>setCover(e.target.value)} /></div>
        <button type="submit">Submit Application</button>
      </form>
    </div>
  )
}
