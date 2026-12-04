import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

// Posiciona un panel flotante (calendario, menú desplegable) debajo de su botón,
// dibujado sobre toda la página para que ninguna tarjeta ni modal lo recorte.
// Si no cabe abajo, se abre hacia arriba. Cierra al hacer clic fuera o con Escape.
export function usePopover<T extends HTMLElement = HTMLDivElement>(alto: number, ancho?: number) {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<T>(null)
  const [style, setStyle] = useState<CSSProperties>({})

  const ubicar = useCallback(() => {
    const el = anchorRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const w = ancho ?? r.width
    const espacioAbajo = window.innerHeight - r.bottom
    const arriba = espacioAbajo < alto + 12 && r.top > espacioAbajo
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8))
    setStyle({
      position: 'fixed',
      left,
      width: w,
      zIndex: 1000,
      right: 'auto',
      ...(arriba
        ? { bottom: window.innerHeight - r.top + 6, top: 'auto' }
        : { top: r.bottom + 6, bottom: 'auto' }),
    })
  }, [alto, ancho])

  useLayoutEffect(() => {
    if (open) ubicar()
  }, [open, ubicar])

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      const t = e.target as Node
      if (!anchorRef.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', ubicar)
    window.addEventListener('scroll', ubicar, true)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', ubicar)
      window.removeEventListener('scroll', ubicar, true)
    }
  }, [open, ubicar])

  return { open, setOpen, anchorRef, panelRef, style }
}
