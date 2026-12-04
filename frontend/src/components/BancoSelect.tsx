import { useState } from 'react'
import SelectMenu from './SelectMenu'
import { BANCOS, OTRO_BANCO } from '../lib/bancos'

type Props = {
  id?: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
}

// Selector de banco / medio de pago: lista de opciones comunes, «Efectivo»
// y «Otro», que abre un campo para escribir el nombre del banco.
export default function BancoSelect({ id, value, onChange, invalid }: Props) {
  // Un valor que no está en la lista (p. ej. al editar) se trata como «Otro».
  const [otro, setOtro] = useState(() => Boolean(value) && !BANCOS.includes(value))

  const opciones = [
    ...BANCOS.map((b) => ({ value: b, label: b })),
    { value: OTRO_BANCO, label: 'Otro (escribir el nombre)' },
  ]

  return (
    <div className="banco-select">
      <SelectMenu
        id={id}
        value={otro ? OTRO_BANCO : value}
        options={opciones}
        placeholder="Selecciona el banco o medio de pago"
        invalid={invalid && !otro}
        onChange={(v) => {
          if (v === OTRO_BANCO) {
            setOtro(true)
            onChange('')
          } else {
            setOtro(false)
            onChange(v)
          }
        }}
      />
      {otro && (
        <input
          className={`input ${invalid ? 'is-invalid' : ''}`}
          style={{ marginTop: 8 }}
          autoComplete="off"
          maxLength={80}
          autoFocus
          placeholder="Escribe el nombre del banco"
          aria-label="Nombre del banco"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  )
}
