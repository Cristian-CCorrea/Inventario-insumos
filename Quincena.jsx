import { useState } from 'react'
import { useApp } from '../store'
import styles from './Quincena.module.css'

export default function Quincena() {
  const { products, quincenas, agregarQuincena, getStockActual } = useApp()

  const hoy = new Date().toISOString().slice(0,10)
  const mitad = new Date().getDate() <= 15 ? 1 : 2
  const mes = new Date().toLocaleString('es', { month:'short' })
  const defaultLabel = `Q${mitad} ${mes.charAt(0).toUpperCase()+mes.slice(1)}`

  const [label, setLabel] = useState(defaultLabel)
  const [fecha, setFecha] = useState(hoy)
  const [counts, setCounts] = useState({})
  const [saved, setSaved] = useState(false)

  const ultimaQ = quincenas.length > 0
    ? [...quincenas].sort((a,b) => new Date(b.fecha)-new Date(a.fecha))[0]
    : null

  function handleCount(id, val) {
    setCounts(prev => ({ ...prev, [id]: val }))
  }

  function handleGuardar() {
    const inventario = {}
    products.forEach(p => {
      const val = counts[p.id]
      inventario[p.id] = val !== undefined && val !== '' ? parseInt(val) : getStockActual(p.id)
    })
    agregarQuincena(label, fecha, inventario)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    setCounts({})
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Registro quincenal</h1>
          <p className={styles.sub}>Solo ingresa el stock que contaste. Los campos vacíos mantienen el valor anterior.</p>
        </div>
      </div>

      <div className={styles.configCard}>
        <div className={styles.configRow}>
          <div className={styles.field}>
            <label>Etiqueta de la quincena</label>
            <input value={label} onChange={e => setLabel(e.target.value)} placeholder="Q1 Mar" style={{width:140}} />
          </div>
          <div className={styles.field}>
            <label>Fecha del conteo</label>
            <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} style={{width:160}} />
          </div>
          <div className={styles.hint}>
            {ultimaQ && <span>Último registro: <strong>{ultimaQ.label}</strong> — {new Date(ultimaQ.fecha).toLocaleDateString('es')}</span>}
          </div>
        </div>
      </div>

      <div className={styles.table}>
        <div className={styles.tableHead}>
          <span>Código</span>
          <span>Producto</span>
          <span>Unidad</span>
          <span>Stock anterior</span>
          <span>Stock contado hoy</span>
          <span>Diferencia</span>
        </div>

        {products.map(p => {
          const anterior = ultimaQ ? (ultimaQ.inventario[p.id] ?? '—') : '—'
          const contado = counts[p.id]
          const diff = contado !== undefined && contado !== '' && anterior !== '—'
            ? parseInt(contado) - parseInt(anterior)
            : null

          return (
            <div key={p.id} className={styles.tableRow}>
              <span className={styles.mono}>{p.codigo}</span>
              <span>
                <span className={styles.prodName}>{p.nombre}</span>
                <span className={styles.prodDesc}>{p.flujo}</span>
              </span>
              <span className={styles.chip}>{p.unidad}</span>
              <span className={styles.monoVal}>{anterior}</span>
              <span>
                <input
                  type="number"
                  min="0"
                  placeholder={anterior !== '—' ? String(anterior) : '0'}
                  value={counts[p.id] ?? ''}
                  onChange={e => handleCount(p.id, e.target.value)}
                  className={styles.countInput}
                />
              </span>
              <span>
                {diff !== null ? (
                  <span className={diff < 0 ? styles.diffNeg : diff > 0 ? styles.diffPos : styles.diffZero}>
                    {diff > 0 ? '+' : ''}{diff}
                  </span>
                ) : <span className={styles.diffZero}>—</span>}
              </span>
            </div>
          )
        })}
      </div>

      <div className={styles.footer}>
        {saved && <span className={styles.savedMsg}>✓ Quincena guardada correctamente</span>}
        <button className={styles.btnPrimary} onClick={handleGuardar}>
          Guardar conteo de {label}
        </button>
      </div>

      {quincenas.length > 0 && (
        <div className={styles.historial}>
          <h2 className={styles.sectionTitle}>Historial de quincenas</h2>
          <div className={styles.qList}>
            {[...quincenas].sort((a,b) => new Date(b.fecha)-new Date(a.fecha)).map(q => (
              <div key={q.id} className={styles.qItem}>
                <span className={styles.qLabel}>{q.label}</span>
                <span className={styles.qFecha}>{new Date(q.fecha).toLocaleDateString('es', {day:'2-digit',month:'short',year:'numeric'})}</span>
                <span className={styles.qCount}>{Object.keys(q.inventario).length} productos</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
