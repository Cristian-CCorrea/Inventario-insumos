import { useState } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from 'recharts'
import { useApp } from '../store'
import styles from './Graficos.module.css'

const TOOLTIP_STYLE = {
  background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 8, fontSize: 12, color: '#f0f0f0'
}

export default function Graficos() {
  const { products, quincenas, getStockActual, getConsumoPromedio, getQuincenasRestantes } = useApp()
  const [selectedId, setSelectedId] = useState(products[0]?.id ?? null)

  const producto = products.find(p => p.id === selectedId)
  const sorted = [...quincenas].sort((a,b) => new Date(a.fecha)-new Date(b.fecha))

  // Datos de consumo por quincena
  const consumoData = []
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i-1].inventario[selectedId] ?? 0
    const curr = sorted[i].inventario[selectedId] ?? 0
    const consumo = Math.max(0, prev - curr)
    consumoData.push({ quincena: sorted[i].label, consumo })
  }

  // Proyección stock
  const stockReal = sorted.map(q => ({ quincena: q.label, stock: q.inventario[selectedId] ?? 0 }))
  const avgConsumo = getConsumoPromedio(selectedId)
  const stockActual = getStockActual(selectedId)
  const proyLabels = ['Q2 Mar', 'Q1 Abr', 'Q2 Abr', 'Q1 May']

  const proyData = []
  let s = stockActual
  proyLabels.forEach(label => {
    s = Math.max(0, s - avgConsumo)
    proyData.push({ quincena: label, proyeccion: s })
  })

  const combinado = [
    ...stockReal.slice(-3).map(d => ({ quincena: d.quincena, real: d.stock })),
    { quincena: proyData[0]?.quincena, real: stockActual, proyeccion: stockActual },
    ...proyData.map(d => ({ quincena: d.quincena, proyeccion: d.proyeccion }))
  ]

  const q = getQuincenasRestantes(selectedId)
  const estado = q <= 1 ? 'red' : q <= 2 ? 'amber' : 'green'
  const estadoTxt = q <= 1 ? 'Crítico' : q <= 2 ? 'Alerta' : 'Saludable'

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Gráficos</h1>
          <p className={styles.sub}>Consumo histórico y proyección por producto</p>
        </div>
        <select
          className={styles.prodSelect}
          value={selectedId ?? ''}
          onChange={e => setSelectedId(parseInt(e.target.value))}
        >
          {products.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>

      {producto && (
        <>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Stock actual</span>
              <span className={`${styles.metricValue} ${styles[estado]}`}>{stockActual} <small>{producto.unidad}s</small></span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Consumo prom. / quincena</span>
              <span className={styles.metricValue}>{avgConsumo} <small>{producto.unidad}s</small></span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Quincenas restantes</span>
              <span className={`${styles.metricValue} ${styles[estado]}`}>{q === 99 ? '—' : `${q}Q`}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Estado</span>
              <span className={`${styles.metricValue} ${styles[estado]}`}>{estadoTxt}</span>
            </div>
          </div>

          <div className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Consumo por quincena</h3>
            {consumoData.length < 1 ? (
              <div className={styles.noData}>Necesitas al menos 2 quincenas registradas para ver el consumo</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={consumoData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="quincena" tick={{fontSize:11, fill:'#666'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize:11, fill:'#666'}} axisLine={false} tickLine={false} width={30} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill:'rgba(255,255,255,0.03)'}} />
                  <Bar dataKey="consumo" name={`Consumo (${producto.unidad}s)`} fill="#00c97d" radius={[4,4,0,0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className={styles.chartCard}>
            <div className={styles.chartTitleRow}>
              <h3 className={styles.chartTitle}>Stock real vs proyección</h3>
              <div className={styles.legend}>
                <span><span className={styles.legendDot} style={{background:'#00c97d'}}></span>Real</span>
                <span><span className={styles.legendDot} style={{background:'#4d9eff',opacity:0.7}}></span>Proyección</span>
              </div>
            </div>
            {stockReal.length < 1 ? (
              <div className={styles.noData}>Necesitas al menos una quincena registrada</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={combinado}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="quincena" tick={{fontSize:11, fill:'#666'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize:11, fill:'#666'}} axisLine={false} tickLine={false} width={35} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line dataKey="real" name={`Stock real (${producto.unidad}s)`} stroke="#00c97d" strokeWidth={2} dot={{r:4, fill:'#00c97d'}} connectNulls={false} />
                  <Line dataKey="proyeccion" name={`Proyección (${producto.unidad}s)`} stroke="#4d9eff" strokeWidth={2} strokeDasharray="5 4" dot={{r:3, fill:'#4d9eff', strokeWidth:0}} connectNulls={false} />
                  {avgConsumo > 0 && <ReferenceLine y={avgConsumo} stroke="#f0a500" strokeDasharray="4 3" strokeWidth={1} label={{value:'consumo prom', fill:'#666', fontSize:10, position:'insideTopRight'}} />}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </div>
  )
}
