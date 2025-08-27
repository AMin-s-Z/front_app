export default function Empty({ title='موردی پیدا نشد', desc='لیست خالی است.', action }:{
  title?:string; desc?:string; action?:React.ReactNode
}) {
  return (
    <div className="empty">
      <div style={{ fontSize:'1.2rem', fontWeight:800, marginBottom:6 }}>{title}</div>
      <div className="muted" style={{ marginBottom:12 }}>{desc}</div>
      {action}
    </div>
  )
}
