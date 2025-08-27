import { useEffect, useState } from 'react'
import { createModel, deleteModel, listBrands, listCategories, listModels } from '../lib/api'
import type { ApplianceModel, Brand, Category } from '../lib/types'
import Skeleton from '../ui/Skeleton'
import Empty from '../ui/Empty'
import Table, { Column } from '../ui/Table'

export default function Models() {
  const [rows, setRows] = useState<ApplianceModel[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [cats, setCats] = useState<Category[]>([])
  const [brand, setBrand] = useState<number | ''>('')
  const [category, setCategory] = useState<number | ''>('')
  const [modelName, setModelName] = useState('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchRows() {
    setLoading(true); setError(null)
    try {
      const qs = new URLSearchParams()
      if (brand) qs.set('brand__id', String(brand))
      if (category) qs.set('category__id', String(category))
      if (q.trim()) qs.set('search', q.trim())
      const res = await listModels(qs.toString() ? `?${qs}` : '')
      setRows(Array.isArray(res) ? res : (res.results ?? []))
    } catch (e:any) { setError(e.message) } finally { setLoading(false) }
  }

  useEffect(() => { listBrands().then(d=>setBrands(Array.isArray(d)?d:(d.results??[]))) }, [])
  useEffect(() => { listCategories().then(d=>setCats(Array.isArray(d)?d:(d.results??[]))) }, [])
  useEffect(() => { fetchRows() }, [brand, category, q])

  async function add() {
    if (!modelName.trim() || !brand || !category) return
    const created = await createModel({ model_name: modelName.trim(), brand: Number(brand), category: Number(category) })
    setRows(prev => [created, ...prev])
    setModelName('')
  }
  async function remove(id:number) {
    await deleteModel(id)
    setRows(prev => prev.filter(x => x.id !== id))
  }

  const columns: Column<ApplianceModel>[] = [
    { key:'id', header:'#', width:70 },
    { key:'model_name', header:'نام مدل' },
    { key:'brand_name', header:'برند' },
    { key:'category_name', header:'دسته' },
    { key:'actions', header:'عملیات', width:120, align:'end',
      render:(r)=> <button className="btn danger" onClick={()=>remove(r.id)}>حذف</button> }
  ]

  return (
    <div className="container grid" style={{ gap:16 }}>
      <h2>مدل‌ها</h2>

      <div className="card grid" style={{ gap:12 }}>
        <div className="row">
          <div style={{ flex:1 }}>
            <div className="label">برند</div>
            <select value={brand} onChange={e=>setBrand(e.target.value ? Number(e.target.value) : '')}>
              <option value="">همه برندها</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div style={{ flex:1 }}>
            <div className="label">دسته</div>
            <select value={category} onChange={e=>setCategory(e.target.value ? Number(e.target.value) : '')}>
              <option value="">همه دسته‌ها</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="row">
          <div style={{ flex:2 }}>
            <div className="label">نام مدل</div>
            <input className="input" value={modelName} onChange={e=>setModelName(e.target.value)} placeholder="مثال: WW80J5555FX" />
          </div>
          <div style={{ alignSelf:'end' }}>
            <button className="btn primary" onClick={add}>افزودن</button>
          </div>
        </div>
        <div className="row">
          <div style={{ flex:1 }}>
            <div className="label">جستجو</div>
            <input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="نام مدل/برند/دسته…" />
          </div>
        </div>
      </div>

      {error && <div className="card" style={{ border:'1px solid var(--danger)' }}>{error}</div>}

      {loading ? (
        <div className="card" style={{ padding:16 }}>
          <Skeleton height={22} /><div style={{height:8}}/>
          <Skeleton height={22} /><div style={{height:8}}/>
          <Skeleton height={22} />
        </div>
      ) : rows.length === 0 ? (
        <Empty title="مدلی ثبت نشده" desc="با فرم بالا یک مدل جدید اضافه کن." />
      ) : (
        <Table rows={rows} columns={columns} height="62vh" />
      )}
    </div>
  )
}
