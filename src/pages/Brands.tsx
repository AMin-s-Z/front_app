import { useEffect, useState } from 'react'
import { createBrand, deleteBrand, listBrands } from '../lib/api'
import type { Brand } from '../lib/types'
import Table, { Column } from '../ui/Table'
import Skeleton from '../ui/Skeleton'
import Empty from '../ui/Empty'
import Section from '../components/Section'

export default function Brands() {
  const [rows,setRows]=useState<Brand[]>([])
  const [name,setName]=useState(''); const [q,setQ]=useState('')
  const [loading,setLoading]=useState(false); const [error,setError]=useState<string|null>(null)

  async function fetchRows(){
    setLoading(true); setError(null)
    try{
      const qs = new URLSearchParams(); if(q.trim()) qs.set('search', q.trim())
      const res = await listBrands(qs.toString()?`?${qs}`:'')
      setRows(Array.isArray(res)?res:(res.results??[]))
    }catch(e:any){ setError(e.message) } finally{ setLoading(false) }
  }
  useEffect(()=>{ fetchRows() },[q])

  async function add(){ if(!name.trim())return; const created=await createBrand(name.trim()); setRows(s=>[created,...s]); setName('') }
  async function remove(id:number){ await deleteBrand(id); setRows(s=>s.filter(x=>x.id!==id)) }

  const columns: Column<Brand>[] = [
    { key:'id', header:'#', width:70 },
    { key:'name', header:'نام' },
    { key:'actions', header:'عملیات', width:130, align:'end',
      render:(r)=> <button className="btn danger" onClick={()=>remove(r.id)}>حذف</button> },
  ]

  return (
    <div className="container stack gap-16">
      <Section title="برندها" actions={
        <div className="row">
          <input className="input" placeholder="جستجو…" value={q} onChange={e=>setQ(e.target.value)} style={{ width:260 }} />
        </div>
      }/>

      <div className="card">
        <div className="row">
          <div style={{ flex:2 }}>
            <div className="label">نام برند</div>
            <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="مثال: Samsung" />
          </div>
          <button className="btn primary" onClick={add}>افزودن</button>
        </div>
      </div>

      {error && <div className="card" style={{ border:'1px solid var(--danger)' }}>{error}</div>}

      {loading ? (
        <div className="card" style={{ padding:16 }}>
          <Skeleton height={22}/><div style={{height:8}}/>
          <Skeleton height={22}/><div style={{height:8}}/>
          <Skeleton height={22}/>
        </div>
      ) : rows.length===0 ? (
        <Empty title="برندی ثبت نشده" desc="از فرم بالا یک برند اضافه کن." />
      ) : (
        <Table rows={rows} columns={columns} />
      )}
    </div>
  )
}
