export default function Section({ title, actions }: { title: string; actions?: React.ReactNode }) {
  return (
    <div className="row" style={{ justifyContent:'space-between', alignItems:'center', marginBottom: 8 }}>
      <h2>{title}</h2>
      {actions && <div className="row" style={{ alignItems:'center' }}>{actions}</div>}
    </div>
  )
}
