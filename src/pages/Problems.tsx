// src/pages/Problems.tsx
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listBrands, listCategories, listProblems } from '../lib/api'
import { useAuth } from '../lib/auth'

type Brand = { id:number; name:string }
type Category = { id:number; name:string }
type Problem = {
  id:number
  title:string
  appliance_model?: {
    id:number
    model_name:string
    brand?: { id:number; name:string }
    category?: { id:number; name:string }
  }
}

export default function Problems(){
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<Problem[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [cats, setCats] = useState<Category[]>([])

  const [q, setQ] = useState('')
  const [brand, setBrand] = useState<number|''>('')
  const [cat, setCat] = useState<number|''>('')
  const [ordering, setOrdering] = useState('-id')

  useEffect(() => {
    listBrands('?ordering=name').then(d => setBrands(Array.isArray(d) ? d : (d.results ?? [])))
    listCategories('?ordering=name').then(d => setCats(Array.isArray(d) ? d : (d.results ?? [])))
  }, [])

  async function fetchProblems(){
    setLoading(true)
    try{
      const params = new URLSearchParams()
      if (q.trim()) params.set('search', q.trim())
      if (brand) params.set('appliance_model__brand__id', String(brand))
      if (cat) params.set('appliance_model__category__id', String(cat))
      if (ordering) params.set('ordering', ordering)

      const res = await listProblems(`?${params.toString()}`)
      setItems(Array.isArray(res) ? res : (res.results ?? []))
    } finally { setLoading(false) }
  }
  useEffect(() => { fetchProblems() }, [q, brand, cat, ordering])

  const countInfo = useMemo(() => ({
    brands: brands.length,
    cats: cats.length,
    probs: items.length
  }), [brands, cats, items])

  return (
    <div className="container stack">
      {/* عنوان و شمارنده‌ها */}
      <div className="row" style={{alignItems:'baseline', justifyContent:'space-between', gap:10}}>
        <h2 style={{display:'flex', alignItems:'center', gap:8}}>
          <span style={{fontSize:22}}>🛠️</span>
          همهٔ مشکلات
        </h2>
        <div className="row" style={{gap:8}}>
          <span className="badge">برندها: {countInfo.brands}</span>
          <span className="badge">دسته‌ها: {countInfo.cats}</span>
          <span className="badge">نتایج: {countInfo.probs}</span>
        </div>
      </div>

      {/* فیلترها */}
      <div className="card stack" style={{overflow:'hidden'}}>
        <div
          style={{
            height:6,
            background:'linear-gradient(90deg,var(--primary) 0%, color-mix(in oklab,var(--primary) 60%, transparent) 60%, transparent 100%)',
            opacity:.9, borderRadius:'12px 12px 0 0', margin:-16, marginBottom:12
          }}
        />
        <div className="row" style={{gap:10, flexWrap:'wrap'}}>
          <div style={{flex:2, minWidth:240}}>
            <div className="label">جستجو</div>
            <div className="input-wrap">
              <span className="input-ico">🔎</span>
              <input
                className="input input-with-ico"
                placeholder="عنوان مشکل یا مدل…"
                value={q}
                onChange={e=>setQ(e.target.value)}
              />
            </div>
          </div>
          <div style={{flex:1, minWidth:180}}>
            <div className="label">برند</div>
            <select className="input" value={brand} onChange={e=>setBrand(e.target.value ? Number(e.target.value) : '')}>
              <option value="">همه برندها</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div style={{flex:1, minWidth:180}}>
            <div className="label">دسته</div>
            <select className="input" value={cat} onChange={e=>setCat(e.target.value ? Number(e.target.value) : '')}>
              <option value="">همه دسته‌ها</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{flex:1, minWidth:200}}>
            <div className="label">مرتب‌سازی</div>
            <select className="input" value={ordering} onChange={e=>setOrdering(e.target.value)}>
              <option value="-id">جدیدترین</option>
              <option value="id">قدیمی‌تر</option>
              <option value="title">عنوان (الف→ی)</option>
              <option value="-title">عنوان (ی→الف)</option>
            </select>
          </div>
        </div>
      </div>

      {/* نتایج */}
      {loading ? (
        <div className="stack">
          <div className="skeleton" style={{height:120}}/>
          <div className="skeleton" style={{height:120}}/>
          <div className="skeleton" style={{height:120}}/>
        </div>
      ) : items.length === 0 ? (
        <div className="empty"><div className="muted">هیچ نتیجه‌ای مطابق فیلترها یافت نشد.</div></div>
      ) : (
        <div className="prob-grid">
          {items.map(p => (
            <ProblemItemCard key={p.id} p={p} isAdmin={!!user?.isAdmin} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------- UI Card ---------------- */

function ProblemItemCard({ p, isAdmin }: { p: Problem; isAdmin: boolean }) {
  const brand = p.appliance_model?.brand?.name || ''
  const model = p.appliance_model?.model_name || ''
  const cat   = p.appliance_model?.category?.name || ''

  return (
    <div
      className="card"
      style={{
        padding:14,
        borderRadius:16,
        display:'grid',
        gap:10,
        position:'relative',
        overflow:'hidden'
      }}
    >
      {/* Ribbon/ID */}
      <div
        aria-hidden
        style={{
          position:'absolute',
          top:12,
          insetInlineStart:12,
          fontWeight:900,
          fontSize:12,
          padding:'2px 8px',
          borderRadius:999,
          background:'color-mix(in oklab, var(--primary) 16%, transparent)',
          border:'1px solid color-mix(in oklab, var(--primary) 36%, transparent)'
        }}
      >
        #{p.id}
      </div>

      {/* Header with icon */}
      <div className="row" style={{gap:12, alignItems:'center', paddingInlineStart:0}}>
        <div
          style={{
            width:44, height:44, borderRadius:12, display:'grid', placeItems:'center',
            background:'var(--muted)', border:'1px solid var(--border)', boxShadow:'var(--shadow)'
          }}
          aria-hidden
          title={cat || 'مشکل'}
        >
          {/* آیکن کوچک دستگاه/دسته */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="4" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.6"/>
            <path d="M8 18v1a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </div>
        <div style={{flex:1, minWidth:0}}>
          <div className="title" style={{fontSize:'1.05rem', fontWeight:900, lineHeight:1.3}}>
            {p.title}
          </div>
          <div className="muted" style={{fontSize:12, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>
            {brand && <><strong>برند:</strong> {brand} • </>}
            {model && <><strong>مدل:</strong> {model} • </>}
            {cat   && <><strong>دسته:</strong> {cat}</>}
          </div>
        </div>
      </div>

      {/* Chips */}
      <div className="row" style={{gap:8, flexWrap:'wrap'}}>
        {brand && <span className="badge">برند: {brand}</span>}
        {model && <span className="badge">مدل: {model}</span>}
        {cat   && <span className="badge">دسته: {cat}</span>}
      </div>

      {/* CTA */}
      <div className="row" style={{gap:8, justifyContent:'flex-end'}}>
        <Link className="btn pill btn-primary" to={`/wizard/${p.id}`} aria-label={`شروع ویزارد مشکل ${p.title}`}>
          شروع ویزارد
        </Link>
        {isAdmin && (
          <Link
            className="btn pill btn-outline"
            to={`/admin/problems/${p.id}/flow`}
            aria-label={`ویرایش فلوچارت مشکل ${p.title}`}
            title="ویرایش فلوچارت"
          >
            ✏️ ویرایش فلوچارت
          </Link>
        )}
      </div>

      {/* Accent bar */}
      <div
        aria-hidden
        style={{
          position:'absolute',
          insetInline:0, bottom:0, height:3,
          background:'linear-gradient(90deg, var(--primary), transparent)'
        }}
      />
    </div>
  )
}
