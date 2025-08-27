import { useEffect, useState } from 'react'
import { createCategory, deleteCategory, listCategories } from '../lib/api'
import type { Category } from '../lib/types'
import Skeleton from '../ui/Skeleton'
import Empty from '../ui/Empty'
import Table, { Column } from '../ui/Table'

export default function Categories() {
  const [rows, setRows] = useState<Category[]>([])
  const [name, setName] = useState('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchRows() {
    setLoading(true); setError(null)
    try {
      const qs = new URLSearchParams()
      if (q.trim()) qs.set('search', q.trim())
      const res = await listCategories(qs.toString() ? `?${qs}` : '')
      setRows(Array.isArray(res) ? res : (res.results ?? []))
    } catch (e:any) { setError(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { fetchRows() }, [q])

  async function add() {
    if (!name.trim()) return
    const created = await createCategory(name.trim())
    setRows(prev => [created, ...prev])
    setName('')
  }
  async function remove(id:number) {
    await deleteCategory(id)
    setRows(prev => prev.filter(x => x.id !== id))
  }

  const columns: Column<Category>[] = [
    { key:'id', header:'#', width:80 },
    { key:'name', header:'نام' },
    { key:'actions', header:'عملیات', width:120, align:'end',
      render:(r)=> <button className="btn danger" onClick={()=>remove(r.id)}>حذف</button> }
  ]

  return (
    <div className="container grid" style={{ gap:16 }}>
      <h2>دسته‌ها</h2>

      <div className="card row">
        <div style={{ flex:2 }}>
          <div className="label">جستجو</div>
          <input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="نام دسته…" />
        </div>
        <div style={{ flex:2 }}>
          <div className="label">نام دسته</div>
          <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="مثال: ماشین لباسشویی" />
        </div>
        <div style={{ alignSelf:'end' }}>
          <button className="btn primary" onClick={add}>افزودن</button>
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
        <Empty title="دسته‌ای یافت نشد" desc="از فرم بالا یک دسته جدید اضافه کن." />
      ) : (
        <Table rows={rows} columns={columns} height="62vh" />
      )}
    </div>
  )
}
