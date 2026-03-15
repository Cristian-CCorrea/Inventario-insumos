import { useState } from 'react'
import { AppProvider, useApp } from './store'
import Dashboard from './pages/Dashboard'
import Inventario from './pages/Inventario'
import Quincena from './pages/Quincena'
import Ingresos from './pages/Ingresos'
import Graficos from './pages/Graficos'
import styles from './App.module.css'

const PAGES = [
  { id:'dashboard', label:'Dashboard',   icon:'▦' },
  { id:'inventario', label:'Inventario', icon:'≡' },
  { id:'quincena',  label:'Quincena',    icon:'⊞' },
  { id:'ingresos',  label:'Ingresos',    icon:'↑' },
  { id:'graficos',  label:'Gráficos',    icon:'∿' },
]

function Sidebar({ page, setPage }) {
  const { getQuincenasRestantes, products, exportarCSV } = useApp()
  const criticos = products.filter(p => getQuincenasRestantes(p.id) <= 1).length

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>⬡</span>
        <span className={styles.brandName}>Inventario</span>
      </div>
      <nav className={styles.nav}>
        {PAGES.map(p => (
          <button
            key={p.id}
            className={`${styles.navItem} ${page === p.id ? styles.navActive : ''}`}
            onClick={() => setPage(p.id)}
          >
            <span className={styles.navIcon}>{p.icon}</span>
            <span>{p.label}</span>
            {p.id === 'dashboard' && criticos > 0 && (
              <span className={styles.alertBadge}>{criticos}</span>
            )}
          </button>
        ))}
      </nav>
      <div className={styles.sidebarFooter}>
        <button className={styles.exportBtn} onClick={exportarCSV}>
          ↓ Exportar CSV
        </button>
      </div>
    </aside>
  )
}

function Inner() {
  const [page, setPage] = useState('dashboard')
  return (
    <div className={styles.app}>
      <Sidebar page={page} setPage={setPage} />
      <main className={styles.main}>
        {page === 'dashboard'  && <Dashboard />}
        {page === 'inventario' && <Inventario />}
        {page === 'quincena'   && <Quincena />}
        {page === 'ingresos'   && <Ingresos />}
        {page === 'graficos'   && <Graficos />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  )
}
