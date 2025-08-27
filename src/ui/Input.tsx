type Props = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; id?: string }
export default function Input({ label, hint, id, ...rest }: Props) {
  return (
    <div className="field" style={{ minWidth: 0 }}>
      {label && <label className="label" htmlFor={id}>{label}</label>}
      <input id={id} className="input" {...rest} />
      {hint && <div className="muted" style={{ fontSize: '.9rem' }}>{hint}</div>}
    </div>
  )
}
