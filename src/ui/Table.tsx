import React from 'react'
export type Column<T> = {
  key: keyof T | string
  header: string
  width?: number | string
  align?: 'start'|'center'|'end'
  render?: (row:T, index:number)=>React.ReactNode
}
export default function Table<T>({ rows, columns, height='62vh' }:{ rows:T[]; columns:Column<T>[]; height?:number|string }) {
  return (
    <div className="card" style={{ padding:0 }}>
      <div className="table-wrap" style={{ maxHeight: height }}>
        <table className="table">
          <thead>
            <tr>
              {columns.map((c,i)=>(
                <th key={String(c.key)+i} style={{ textAlign:c.align??'start', width:c.width }}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx)=>(
              <tr key={rIdx}>
                {columns.map((c, cIdx)=>{
                  const content = c.render ? c.render(row, rIdx) : (row as any)[c.key as any]
                  return <td key={String(c.key)+cIdx} style={{ textAlign:c.align??'start' }}>{content}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
