import { useEffect, useState } from 'react'
export function useToast() {
  const [items, set] = useState<{ id:number; text:string }[]>([])
  function push(text:string){ set(s=>[...s, { id: Date.now()+Math.random(), text }]) }
  function remove(id:number){ set(s=>s.filter(x=>x.id!==id)) }
  function View(){ return (
    <div className="toast-wrap">
      {items.map(i=> <div key={i.id} className="toast" onClick={()=>remove(i.id)}>{i.text}</div>)}
    </div>
  ) }
  return { push, View }
}
