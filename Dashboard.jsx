import { useApp } from '../store'
import styles from './Dashboard.module.css'

function StatusBadge({ q }) {
  if (q <= 1)  return <span className={`${styles.badge} ${styles.red}`}>Crítico</span>
  if (q <= 2)  return <span className={`${styles.badge} ${styles.amber}`}>Alerta</span>
  return <span className={`${styles.badge} ${styles.green}`}>OK</span>
}

export default function Dashboard() {
  const { products, getStockActual, getConsumoPromedio, getQuincenasRestantes } = useApp()

  const criticos = products.filter(p => getQuincenasRestantes(p.id) <= 1)
  const alertas  = products.filter(p => { const q = getQuincenasRestantes(p.id); return q > 1 && q <= 2 })
  const ok       = products.filter(p => getQuincenasRestantes(p.id) > 2)

  const sorted = [...products].sort((a,b) => getQuincenasRestantes(a.id) - getQuincenasRestantes(b.id))

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.sub}>Resumen del inventario actual</p>
        </div>
      </div>

      <div className={styles.metrics}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Total productos</span>
          <span className={styles.metricValue}>{products.length}</span>
        </div>
        <div className={`${styles.metric} ${styles.metricRed}`}>
          <span className={styles.metricLabel}>Críticos</span>
          <span className={`${styles.metricValue} ${styles.red}`}>{criticos.length}</span>
        </div>
        <div className={`${styles.metric} ${styles.metricAmber}`}>
          <span className={styles.metricLabel}>En alerta</span>
          <span className={`${styles.metricValue} ${styles.amber}`}>{alertas.length}</span>
        </div>
        <div className={`${styles.metric} ${styles.metricGreen}`}>
          <span className={styles.metricLabel}>Saludables</span>
          <span className={`${styles.metricValue} ${styles.green}`}>{ok.length}</span>
        </div>
      </div>

      {criticos.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.dot} style={{background:'var(--red)'}}></span>
            Productos críticos — requieren atención inmediata
          </h2>
          <div className={styles.alertList}>
            {criticos.map(p => {
              const stock = getStockActual(p.id)
              const consumo = getConsumoPromedio(p.id)
              const q = getQuincenasRestantes(p.id)
              return (
                <div key={p.id} className={`${styles.alertItem} ${styles.alertRed}`}>
                  <div className={styles.alertMain}>
                    <span className={styles.alertName}>{p.nombre}</span>
                    <span className={styles.alertCodigo}>{p.codigo}</span>
                  </div>
                  <div className={styles.alertStats}>
                    <span>Stock: <strong>{stock} {p.unidad}s</strong></span>
                    <span>Consumo: <strong>~{consumo}/Q</strong></span>
                    <span className={styles.red}>Se acaba en <strong>{q} quincena{q !== 1 ? 's' : ''}</strong></span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {alertas.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.dot} style={{background:'var(--amber)'}}></span>
            En alerta — stock bajo
          </h2>
          <div className={styles.alertList}>
            {alertas.map(p => {
              const stock = getStockActual(p.id)
              const consumo = getConsumoPromedio(p.id)
              const q = getQuincenasRestantes(p.id)
              return (
                <div key={p.id} className={`${styles.alertItem} ${styles.alertAmber}`}>
                  <div className={styles.alertMain}>
                    <span className={styles.alertName}>{p.nombre}</span>
                    <span className={styles.alertCodigo}>{p.codigo}</span>
                  </div>
                  <div className={styles.alertStats}>
                    <span>Stock: <strong>{stock} {p.unidad}s</strong></span>
                    <span>Consumo: <strong>~{consumo}/Q</strong></span>
                    <span className={styles.amber}>Se acaba en <strong>{q} quincenas</strong></span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Todos los productos — por prioridad</h2>
        <div className={styles.table}>
          <div className={styles.tableHead}>
            <span>Producto</span>
            <span>Stock actual</span>
            <span>Consumo prom/Q</span>
            <span>Quincenas restantes</span>
            <span>Estado</span>
          </div>
          {sorted.map(p => {
            const stock = getStockActual(p.id)
            const consumo = getConsumoPromedio(p.id)
            const q = getQuincenasRestantes(p.id)
            return (
              <div key={p.id} className={styles.tableRow}>
                <span>
                  <span className={styles.prodName}>{p.nombre}</span>
                  <span className={styles.prodCodigo}>{p.codigo} · {p.flujo}</span>
                </span>
                <span className={styles.mono}>{stock} <small>{p.unidad}</small></span>
                <span className={styles.mono}>{consumo} <small>{p.unidad}/Q</small></span>
                <span className={styles.mono}>{q === 99 ? '—' : `${q}Q`}</span>
                <span><StatusBadge q={q} /></span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
