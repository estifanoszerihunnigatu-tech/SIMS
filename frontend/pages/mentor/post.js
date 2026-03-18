import { useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'

export default function Post(){
  const [title,setTitle]=useState('')
  const [desc,setDesc]=useState('')
  const [company,setCompany]=useState('')
  const router = useRouter()

  async function handle(e){
    e.preventDefault()
    const token = localStorage.getItem('sims_token')
    try{
      await axios.post((process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000') + '/api/internships', {
        title, description: desc, company_name: company
      }, { headers: { Authorization: `Bearer ${token}` }})
      alert('Posted')
      router.push('/')
    }catch(err){
      alert('Post failed')
    }
  }

  return (
    <div style={{padding:20}}>
      <h1>Post Internship</h1>
      <form onSubmit={handle}>
        <div><input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} /></div>
        <div><input placeholder="company" value={company} onChange={e=>setCompany(e.target.value)} /></div>
        <div><textarea placeholder="description" value={desc} onChange={e=>setDesc(e.target.value)} /></div>
        <button type="submit">Post</button>
      </form>
    </div>
  )
}
