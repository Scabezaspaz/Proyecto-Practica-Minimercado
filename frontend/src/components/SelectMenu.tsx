import { type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { usePopover } from '../hooks/usePopover'
import Icon from './Icon'

// Una opción puede ser un texto simple ('Bancolombia') o un par valor/etiqueta
// ({ value: 'uuid', label: 'Granos' }), para usarlo con ids de la API.
export type SelectOption = string | { value: string; label: string; disabled?: boolean }

type Props = {
  id?: string
  value: string
  options: SelectOption[]
  placeholder?: string
  onChange: (value: string) => void
  ariaLabel?: string
  invalid?: boolean
  style?: CSSProperties
  className?: string
  disabled?: boolean
}

const norm = (o: SelectOption) => (typeof o === 'string' ? { value: o, label: o, disabled: false } : o)

// Desplegable propio con el estilo del sistema: reemplaza al <select> nativo,
// que cada navegador dibuja distinto y que puede abrirse hacia arriba.
export default function SelectMenu({
  id, value, options, placeholder = 'Selecciona…', onChange, ariaLabel, invalid, style, className = '', disabled,
}: Props) {
  const items = options.map(norm)
  const { open, setOpen, anchorRef, panelRef, style: panelStyle } = usePopover<HTMLUListElement>(Math.min(items.length * 37 + 10, 230))
  const actual = items.find((o) => o.value === value)


  return (
    <div className={`sdown ${open ? 'open' : ''} ${className}`} ref={anchorRef} style={style}>
      <button
        type="button"
        id={id}
        className={`input sdown-btn ${invalid ? 'is-invalid' : ''}`}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className={`sdown-text ${actual ? '' : 'sdown-ph'}`}>{actual ? actual.label : placeholder}</span>
        <Icon name="chevron-down" />
      </button>
      {open && !disabled && createPortal(
        <ul className="sdown-menu" role="listbox" ref={panelRef} style={panelStyle}>
          {items.map((opt) => (
            <li
              key={opt.value || '__vacio'}
              role="option"
              aria-selected={opt.value === value}
              aria-disabled={opt.disabled || undefined}
              className={`sdown-item ${opt.value === value ? 'sel' : ''} ${opt.disabled ? 'disabled' : ''}`}
              onClick={() => {
                if (opt.disabled) return
                onChange(opt.value)
                setOpen(false)
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  )
}
