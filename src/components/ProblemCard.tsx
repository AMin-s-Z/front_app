import { useNavigate } from 'react-router-dom'
import type { Problem } from '../lib/types'

export default function ProblemCard({ p }: { p: Problem }){
  const nav = useNavigate()
  return (
    <div className="prob-card">
      <div className="title">{p.title}</div>
      <div className="meta">
        <span className="badge">#{p.id}</span>
        {p.appliance_model?.brand?.name && <span className="badge">برند: {p.appliance_model.brand.name}</span>}
        {p.appliance_model?.model_name && <span className="badge">مدل: {p.appliance_model.model_name}</span>}
        {p.appliance_model?.category?.name && <span className="badge">دسته: {p.appliance_model.category.name}</span>}
      </div>
      <div style={{display:'flex', gap:8, justifyContent:'end'}}>
        <button className="btn pill" onClick={()=>nav(`/wizard/${p.id}`)}>شروع ویزارد</button>
      </div>
    </div>
  )
}
