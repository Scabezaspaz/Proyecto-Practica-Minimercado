import { useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { usePopover } from '../hooks/usePopover'
import Icon from './Icon'
import { hoyISO } from '../lib/format'

type Props = {
  id?: string
  value: string // AAAA-MM-DD o ''
  onChange: (value: string) => void
  min?: string
  max?: string
  placeholder?: string
  ariaLabel?: string
  invalid?: boolean
  clearable?: boolean
  style?: CSSProperties
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'] // semana de lunes a domingo

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`

function parse(v: string) {
  const [y, m, d] = v.split('-').map(Number)
  return y && m && d ? { y, m: m - 1, d } : null
}

// "2026-12-04" -> "04/12/2026"
function fmtCorta(v: string) {
  const p = parse(v)
  return p ? `${pad(p.d)}/${pad(p.m + 1)}/${p.y}` : ''
}

// Calendario propio con el estilo del sistema (reemplaza al <input type="date">,
// cuyo calendario depende del navegador y no se puede personalizar).
export default function DatePicker({
  id, value, onChange, min, max, placeholder = 'dd/mm/aaaa', ariaLabel, invalid, clearable = true, style,
}: Props) {
  const { open, setOpen, anchorRef, panelRef, style: panelStyle } = usePopover(370, 288)
  const hoy = hoyISO()
  const base = parse(value) ?? parse(hoy)!
  const [vista, setVista] = useState({ y: base.y, m: base.m })


  function abrir() {
    const p = parse(value) ?? parse(hoy)!
    setVista({ y: p.y, m: p.m })
    setOpen((v) => !v)
  }

  function mover(delta: number) {
    setVista(({ y, m }) => {
      const t = m + delta
      return { y: y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 }
    })
  }

  // Celdas del mes: días del mes anterior/siguiente para completar las semanas.
  const celdas = useMemo(() => {
    const primero = new Date(vista.y, vista.m, 1)
    const offset = (primero.getDay() + 6) % 7 // lunes = 0
    const inicio = new Date(vista.y, vista.m, 1 - offset)
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i)
      return { valor: iso(d.getFullYear(), d.getMonth(), d.getDate()), dia: d.getDate(), fuera: d.getMonth() !== vista.m }
    })
  }, [vista])

  const fueraDeRango = (v: string) => Boolean((min && v < min) || (max && v > max))

  function elegir(v: string) {
    if (fueraDeRango(v)) return
    onChange(v)
    setOpen(false)
  }

  return (
    <div className={`dpick ${open ? 'open' : ''}`} ref={anchorRef} style={style}>
      <button
        type="button"
        id={id}
        className={`input dpick-btn ${invalid ? 'is-invalid' : ''}`}
        onClick={abrir}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className={value ? '' : 'dpick-ph'}>{value ? fmtCorta(value) : placeholder}</span>
        <Icon name="calendar" />
      </button>

      {open && createPortal(
        <div className="dpick-pop" role="dialog" aria-label="Seleccionar fecha" ref={panelRef} style={panelStyle}>
          <div className="dpick-head">
            <button type="button" className="dpick-nav prev" aria-label="Mes anterior" onClick={() => mover(-1)}>
              <Icon name="chevron-down" />
            </button>
            <span className="dpick-title">{MESES[vista.m]} {vista.y}</span>
            <button type="button" className="dpick-nav next" aria-label="Mes siguiente" onClick={() => mover(1)}>
              <Icon name="chevron-down" />
            </button>
          </div>

          <div className="dpick-grid">
            {DIAS.map((d) => <span key={d} className="dpick-dow">{d}</span>)}
            {celdas.map((c) => {
              const cls = ['dpick-day']
              if (c.fuera) cls.push('fuera')
              if (c.valor === hoy) cls.push('hoy')
              if (c.valor === value) cls.push('sel')
              const off = fueraDeRango(c.valor)
              return (
                <button
                  type="button"
                  key={c.valor}
                  className={cls.join(' ')}
                  disabled={off}
                  aria-pressed={c.valor === value}
                  onClick={() => elegir(c.valor)}
                >
                  {c.dia}
                </button>
              )
            })}
          </div>

          <div className="dpick-foot">
            {clearable ? (
              <button type="button" className="dpick-link" onClick={() => { onChange(''); setOpen(false) }}>Borrar</button>
            ) : <span />}
            <button type="button" className="dpick-link" disabled={fueraDeRango(hoy)} onClick={() => elegir(hoy)}>Hoy</button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
