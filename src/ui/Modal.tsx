import { ReactNode } from 'react'
export default function Modal({ open, onClose, children }: { open:boolean; onClose:()=>void; children:ReactNode }) {
  if(!open) return null
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="container" style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  )
}
