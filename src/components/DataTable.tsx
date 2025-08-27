import React from 'react'


type Col<T> = { key: keyof T; header: string; render?: (row: T) => React.ReactNode }


export default function DataTable<T extends { id: number }>({ rows, cols, footer }: { rows: T[]; cols: Col<T>[]; footer?: React.ReactNode }) {
return (
<div className="card">
<table>
<thead>
<tr>
{cols.map(c => <th key={String(c.key)}>{c.header}</th>)}
</tr>
</thead>
<tbody>
{rows.map(r => (
<tr key={r.id}>
{cols.map(c => <td key={String(c.key)}>{c.render ? c.render(r) : String(r[c.key])}</td>)}
</tr>
))}
{!rows.length && (
<tr><td colSpan={cols.length} className="muted">موردی وجود ندارد</td></tr>
)}
</tbody>
{footer && <tfoot><tr><td colSpan={cols.length}>{footer}</td></tr></tfoot>}
</table>
</div>
)}