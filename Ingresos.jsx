import { useState } from 'react'
import { useApp } from '../store'
import styles from './Ingresos.module.css'

export default function Ingresos() {
  const { products, ingresos, agregarIngreso, getStockActual } = useApp()

  const hoy = new Date().toISOString().slice(0,10)
  const [form, setForm] = useState({ productoId:'', cantidad:'', fecha:hoy, nota:'' })
  const [saved, setSaved] = useState(false)

  const sorted = [...ingresos].sort((a,b) => new Date(b.fecha)-new Date(a.fecha))
  const productoSelec = products.find(p => p.id === parseInt(form.productoId))

  function handleSubmit() {
    if (!form.productoId || !form.cantidad || parseInt(form.cantidad) <= 0) return
    agregarIngreso(form.productoId, form.cantidad, form.fecha, form.nota)
    setForm({ productoId:'', cantidad:'', fecha:hoy, nota:'' })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Ingresos</h1>
          <p className={styles.sub}>Registra entradas de mercadería al inventario</p>
        </div>
      </div>

      <div className={styles.formCard}>
        <h3 className={styles.formTitle}>Nuevo ingreso</h3>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label>Producto *</label>
            <select value={form.productoId} onChange={e => setForm(f=>({...f, productoId:e.target.value}))}>
              <option value="">Seleccionar producto...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} — {p.codigo}</option>
              ))}
            </select>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Cantidad *</label>
              <input type="number" min="1" value={form.cantidad} onChange={e => setForm(f=>({...f, cantidad:e.target.value}))} placeholder="0" style={{width:100}} />
            </div>
            {productoSelec && (
              <div className={styles.undLabel}>
                <span>{productoSelec.unidad}</span>
                <span className={styles.conv}>{productoSelec.conversion}</span>
              </div>
            )}
          </div>
          <div className={styles.field}>
            <label>Fecha *</label>
            <input type="date" value={form.fecha} onChange={e => setForm(f=>({...f, fecha:e.target.value}))} />
          </div>
          <div className={`${styles.field} ${styles.span2}`}>
            <label>Nota (opcional)</label>
            <input value={form.nota} onChange={e => setForm(f=>({...f, nota:e.target.value}))} placeholder="Proveedor, referencia, observación..." />
          </div>
        </div>

        {productoSelec && (
          <div className={styles.preview}>
            <span>Stock actual de <strong>{productoSelec.nombre}</strong>: </span>
            <span className={styles.previewStock}>{getStockActual(productoSelec.id)} {productoSelec.unidad}s</span>
            {form.cantidad && parseInt(form.cantidad) > 0 && (
              <span className={styles.previewArrow}> → <strong className={styles.green}>{getStockActual(productoSelec.id) + parseInt(form.cantidad)} {productoSelec.unidad}s</strong></span>
            )}
          </div>
        )}

        <div className={styles.formActions}>
          {saved && <span className={styles.savedMsg}>✓ Ingreso registrado</span>}
          <button className={styles.btnPrimary} onClick={handleSubmit}>Registrar ingreso</button>
        </div>
      </div>

      <div className={styles.historial}>
        <h2 className={styles.sectionTitle}>Historial de ingresos</h2>
        {sorted.length === 0 ? (
          <div className={styles.empty}>No hay ingresos registrados aún</div>
        ) : (
          <div className={styles.table}>
            <div className={styles.tableHead}>
              <span>Fecha</span>
              <span>Producto</span>
              <span>Cantidad</span>
              <span>Nota</span>
            </div>
            {sorted.map(ing => {
              const prod = products.find(p => p.id === ing.productoId)
              return (
                <div key={ing.id} className={styles.tableRow}>
                  <span className={styles.fecha}>{new Date(ing.fecha).toLocaleDateString('es', {day:'2-digit',month:'short',year:'numeric'})}</span>
                  <span>
                    {prod ? (
                      <>
                        <span className={styles.prodName}>{prod.nombre}</span>
                        <span className={styles.prodCodigo}>{prod.codigo}</span>
                      </>
                    ) : <span className={styles.prodCodigo}>Producto eliminado</span>}
                  </span>
                  <span className={styles.cantidad}>
                    <span className={styles.green}>+{ing.cantidad}</span>
                    <span className={styles.unidad}>{prod?.unidad}</span>
                  </span>
                  <span className={styles.nota}>{ing.nota || '—'}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
