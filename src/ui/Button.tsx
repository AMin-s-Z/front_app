type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary'|'secondary'|'danger' }
export default function Button({ tone='primary', className='', ...props }: Props) {
  return <button {...props} className={`btn ${tone} ${className}`} />
}
