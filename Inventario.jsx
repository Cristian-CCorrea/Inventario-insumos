import { useState } from 'react'
import { useApp } from '../store'
import styles from './Inventario.module.css'

const FLUJOS = ['Todos', 'Vans', 'Masterbox', 'General']
const CRITICIDADES = ['Alto', 'Medio', 'Bajo']

export default function Inventario() {
  const { products, getStockActual, getQuincenasRestantes, agregarProducto, eliminarProducto } = useApp()
  const [filtroFlujo, setFiltroFlujo] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ criticidad:'Alto', codigo:'', nombre:'', descripcion:'', flujo:'', unidad:'', conversion:'' })

  const filtered = products.filter(p => {
    const matchFlujo = filtroFlujo === 'Todos' || p.flujo.toLowerCase() === filtroFlujo.toLowerCase()
    const matchBusq = !busqueda || p.nombre.toLowerCase().includes(busqueda.toLowerCase()) || p.codigo.toLowerCase().includes(busqueda.toLowerCase())
    return matchFlujo && matchBusq
  })

  function handleSubmit() {
    if (!form.codigo || !form.nombre) return
    agregarProducto(form)
    setForm({ criticidad:'Alto', codigo:'', nombre:'', descripcion:'', flujo:'', unidad:'', conversion:'' })
    setShowForm(false)
  }

  function getEstado(productoId) {
    const q = getQuincenasRestantes(productoId)
    if (q <= 1)  return { label:'Crítico', cls: styles.red }
    if (q <= 2)  return { label:'Alerta',  cls: styles.amber }
    return { label:'OK', cls: styles.green }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Inventario</h1>
          <p className={styles.sub}>{products.length} productos registrados</p>
        </div>
        <button className={styles.btnPrimary} onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancelar' : '+ Agregar producto'}
        </button>
      </div>

      {showForm && (
        <div className={styles.formCard}>
          <h3 className={styles.formTitle}>Nuevo producto</h3>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label>Criticidad</label>
              <select value={form.criticidad} onChange={e => setForm(f=>({...f, criticidad:e.target.value}))}>
                {CRITICIDADES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label>Código *</label>
              <input value={form.codigo} onChange={e => setForm(f=>({...f, codigo:e.target.value}))} placeholder="P12345" />
            </div>
            <div className={`${styles.field} ${styles.span2}`}>
              <label>Nombre *</label>
              <input value={form.nombre} onChange={e => setForm(f=>({...f, nombre:e.target.value}))} placeholder="Nombre del producto" />
            </div>
            <div className={`${styles.field} ${styles.span2}`}>
              <label>Descripción</label>
              <input value={form.descripcion} onChange={e => setForm(f=>({...f, descripcion:e.target.value}))} placeholder="Descripción detallada" />
            </div>
            <div className={styles.field}>
              <label>Flujo</label>
              <input value={form.flujo} onChange={e => setForm(f=>({...f, flujo:e.target.value}))} placeholder="Vans, Masterbox..." />
            </div>
            <div className={styles.field}>
              <label>Unidad de medida</label>
              <input value={form.unidad} onChange={e => setForm(f=>({...f, unidad:e.target.value}))} placeholder="Rollo, Unid, Paquete..." />
            </div>
            <div className={`${styles.field} ${styles.span2}`}>
              <label>Conversión</label>
              <input value={form.conversion} onChange={e => setForm(f=>({...f, conversion:e.target.value}))} placeholder="Rollo x 100 Etiq" />
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.btnPrimary} onClick={handleSubmit}>Guardar producto</button>
            <button className={styles.btnSecondary} onClick={() => setShowForm(false)}>Cancelar</button>
          </div>
        </div>
      )}

      <div className={styles.filters}>
        <input className={styles.search} value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre o código..." />
        <div className={styles.tabBar}>
          {['Todos', 'Vans', 'Masterbox', 'General'].map(f => (
            <button key={f} className={`${styles.tab} ${filtroFlujo === f ? styles.tabActive : ''}`} onClick={() => setFiltroFlujo(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div className={styles.table}>
        <div className={styles.tableHead}>
          <span>Crit.</span>
          <span>Código</span>
          <span>Nombre / Descripción</span>
          <span>Flujo</span>
          <span>Unidad</span>
          <span>Stock actual</span>
          <span>Estado</span>
          <span></span>
        </div>
        {filtered.map(p => {
          const stock = getStockActual(p.id)
          const estado = getEstado(p.id)
          const q = getQuincenasRestantes(p.id)
          return (
            <div key={p.id} className={styles.tableRow}>
              <span>
                <span className={`${styles.critBadge} ${styles['crit'+p.criticidad]}`}>{p.criticidad.charAt(0)}</span>
              </span>
              <span className={styles.mono}>{p.codigo}</span>
              <span>
                <span className={styles.prodName}>{p.nombre}</span>
                <span className={styles.prodDesc}>{p.descripcion}</span>
              </span>
              <span className={styles.chip}>{p.flujo}</span>
              <span>
                <span className={styles.prodName}>{p.unidad}</span>
                <span className={styles.prodDesc}>{p.conversion}</span>
              </span>
              <span>
                <span className={`${styles.stockVal} ${estado.cls}`}>{stock}</span>
                <span className={styles.prodDesc}>{q === 99 ? 'Sin historial' : `~${q}Q restantes`}</span>
              </span>
              <span><span className={`${styles.badge} ${estado.cls}`}>{estado.label}</span></span>
              <span>
                <button className={styles.btnDelete} onClick={() => { if(confirm('¿Eliminar este producto?')) eliminarProducto(p.id) }}>✕</button>
              </span>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className={styles.empty}>No se encontraron productos</div>
        )}
      </div>
    </div>
  )
}
