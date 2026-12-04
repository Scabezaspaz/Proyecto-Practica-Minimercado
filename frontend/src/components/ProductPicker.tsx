import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePopover } from '../hooks/usePopover'
import Icon from './Icon'
import type { Producto } from '../api/types'

type Props = {
  productos: Producto[]
  value: string
  onChange: (id: string) => void
  disabled?: boolean
}

// Selector de producto con búsqueda por coincidencias (combobox).
// Filtra la lista mientras el cliente escribe; el menú se dibuja sobre la página.
export default function ProductPicker({ productos, value, onChange, disabled }: Props) {
  const [query, setQuery] = useState('')
  const { open, setOpen, anchorRef, panelRef, style: panelStyle } = usePopover(270)

  const seleccionado = productos.find((p) => p.id === value)

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return productos
    return productos.filter((p) => p.nombre.toLowerCase().includes(q))
  }, [productos, query])


  return (
    <div className={`sdown ${open ? 'open' : ''}`} ref={anchorRef}>
      <button
        type="button"
        className="input sdown-btn"
        disabled={disabled}
        onClick={() => {
          setOpen((v) => !v)
          setQuery('')
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={`sdown-text ${seleccionado ? '' : 'sdown-ph'}`}>
          {seleccionado
            ? `${seleccionado.nombre} — ${Number(seleccionado.stock_actual)} ${seleccionado.unidad_medida}`
            : 'Selecciona un producto…'}
        </span>
        <Icon name="chevron-down" />
      </button>

      {open && !disabled && createPortal(
        <div className="sdown-menu" ref={panelRef} style={{ ...panelStyle, maxHeight: 260 }}>
          <div className="sdown-search">
            <Icon name="search" />
            <input
              autoFocus
              type="text"
              placeholder="Buscar producto…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <ul role="listbox" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {filtrados.length === 0 ? (
              <li className="sdown-item" style={{ color: 'var(--muted)', cursor: 'default' }}>
                Sin coincidencias
              </li>
            ) : (
              filtrados.map((p) => (
                <li
                  key={p.id}
                  role="option"
                  aria-selected={p.id === value}
                  className={`sdown-item ${p.id === value ? 'sel' : ''}`}
                  onClick={() => {
                    onChange(p.id)
                    setOpen(false)
                    setQuery('')
                  }}
                >
                  {p.nombre}{' '}
                  <span style={{ color: 'var(--muted)' }}>
                    — {Number(p.stock_actual)} {p.unidad_medida}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>,
        document.body,
      )}
    </div>
  )
}
