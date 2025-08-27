import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listProblems } from '../lib/api'
import type { Problem } from '../lib/types'

type Props = {
  placeholder?: string
  className?: string
}

export default function ProblemSearch({ placeholder = "مثلاً: 'ماشین لباسشویی آب تخلیه نمی‌کند' یا 'Samsung WW80J'…", className='' }: Props){
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<Problem[]>([])
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const boxRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // بستن با کلیک بیرون
  useEffect(() => {
    function onDoc(e: MouseEvent){
      if (!boxRef.current) return
      if (!boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  // دیباونس + فچ
  useEffect(() => {
    if (abortRef.current) abortRef.current.abort()
    if (q.trim().length < 2){ setItems([]); setOpen(false); return }
    setLoading(true)
    const ac = new AbortController(); abortRef.current = ac
    const t = setTimeout(async () => {
      try{
        const qs = new URLSearchParams({ search: q.trim(), ordering: '-id' }).toString()
        const res = await listProblems(`?${qs}`)
        const data: Problem[] = Array.isArray(res) ? res : (res.results ?? [])
        setItems(data.slice(0, 8))
        setOpen(true)
        setActive(0)
      } finally {
        setLoading(false)
      }
    }, 250)
    return () => { clearTimeout(t); ac.abort() }
  }, [q])

  function go(idx: number){
    const it = items[idx]
    if (!it) return
    setOpen(false)
    nav(`/wizard/${it.id}`)
  }

  function key(e: React.KeyboardEvent<HTMLInputElement>){
    if (!open) return
    if (e.key === 'ArrowDown'){ e.preventDefault(); setActive(a => Math.min(a + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp'){ e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter'){ e.preventDefault(); go(active) }
    else if (e.key === 'Escape'){ setOpen(false) }
  }

  const list = useMemo(() => items.map((p, i) => (
    <div key={p.id} className={`ac-item ${i===active?'active':''}`} onMouseEnter={()=>setActive(i)} onClick={()=>go(i)}>
      <div className="ac-left">
        <span className="ac-id">#{p.id}</span>
        <div style={{display:'grid'}}>
          <strong>{p.title}</strong>
          {p.appliance_model?.model_name && (
            <span className="ac-meta">مدل: {p.appliance_model.model_name}</span>
          )}
        </div>
      </div>
      <button className="btn sm pill">شروع</button>
    </div>
  )), [items, active])

  return (
    <div className={`autocomplete ${className}`} ref={boxRef}>
      <input
        className="input"
        placeholder={placeholder}
        value={q}
        onChange={e => setQ(e.target.value)}
        onFocus={() => items.length > 0 && setOpen(true)}
        onKeyDown={key}
      />
      {open && (
        <div className="ac-list">
          {loading ? (
            <div className="ac-item"><div className="skeleton" style={{width:'100%',height:18}}/></div>
          ) : items.length === 0 ? (
            <div className="ac-item"><span className="muted">موردی یافت نشد.</span></div>
          ) : list}
        </div>
      )}
    </div>
  )
}
