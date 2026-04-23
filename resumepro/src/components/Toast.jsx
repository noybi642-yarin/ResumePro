// src/components/Toast.jsx
import { useState, useCallback } from 'react'

let _addToast = null

export function useToast() {
  const show = useCallback((msg) => { if (_addToast) _addToast(msg) }, [])
  return show
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  _addToast = (msg) => {
    const id = Date.now()
    setToasts((t) => [...t, { id, msg }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2500)
  }

  if (!toasts.length) return null
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>{t.msg}</div>
      ))}
    </div>
  )
}
