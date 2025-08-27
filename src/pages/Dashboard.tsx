import { useEffect, useState } from 'react'
import { getDashboard } from '../lib/api'
import type { DashboardStats } from '../lib/types'

export default function Dashboard(){
  const [data,setData] = useState<DashboardStats|null>(null)
  const [error,setError] = useState<string|null>(null)

  useEffect(()=>{ getDashboard().then(setData).catch(e=>setError(String(e))) }, [])

  return (
    <div className="container stack">
      <h2>داشبورد</h2>

      {error && <div className="card" style={{border:'1px solid #ff6363'}}>{error}</div>}

      {!data ? (
        <div className="card stack">
          <div className="skeleton" style={{height:60}}/>
          <div className="skeleton" style={{height:60}}/>
          <div className="skeleton" style={{height:60}}/>
        </div>
      ) : (
        <>
          <div className="metrics">
            <Metric title="تعداد مشکلات" value={data.stats.total_problems} />
            <Metric title="تعداد مدل‌ها" value={data.stats.total_models} />
            <Metric title="تعداد دسته‌ها" value={data.stats.total_categories} />
          </div>

          <div className="card">
            <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
              <h3>آخرین مشکلات</h3>
            </div>
            {data.recent_problems.length === 0 ? (
              <div className="empty"><div className="muted">فعلاً موردی نیست.</div></div>
            ) : (
              <div className="list">
                {data.recent_problems.map(p=>(
                  <div key={p.id} className="metric" style={{padding:'10px 12px'}}>
                    <div className="icon">#</div>
                    <div style={{display:'grid'}}>
                      <strong>#{p.id}</strong>
                      <span className="muted">{p.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function Metric({ title, value }:{title:string; value:number}){
  return (
    <div className="metric">
      <div className="icon">★</div>
      <div style={{display:'grid',gap:2}}>
        <div className="muted" style={{fontWeight:700}}>{title}</div>
        <div className="num">{value ?? 0}</div>
      </div>
    </div>
  )
}
