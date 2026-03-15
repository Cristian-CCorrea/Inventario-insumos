import React, { createContext, useContext, useState, useEffect } from 'react'

// ─── CONFIGURACIÓN GOOGLE SHEETS ───────────────────────────────────────────
// Reemplaza estos valores con los de tu Google Sheet
export const SHEETS_CONFIG = {
  SHEET_ID: import.meta.env.VITE_SHEET_ID || '',
  API_KEY: import.meta.env.VITE_SHEETS_API_KEY || '',
}

// ─── DATOS DE MUESTRA ──────────────────────────────────────────────────────
const SAMPLE_PRODUCTS = [
  { id:1, criticidad:'Alto', codigo:'P45677',         nombre:'Etiqueta térmico directo (PQ)', descripcion:'et 50x50mm TD VERDE CLARO 100PL', flujo:'Vans',      unidad:'Rollo',   conversion:'Rollo x 100 Etiq' },
  { id:2, criticidad:'Alto', codigo:'P45835',         nombre:'Etiqueta térmico directo (GD)', descripcion:'Etiqueta rollo de (100) 120mm rollo largo',         flujo:'Masterbox', unidad:'Rollo',   conversion:'Rollo x 100 Etiq' },
  { id:3, criticidad:'Alto', codigo:'STRPRETR04503003',nombre:'Stretch film blanco',           descripcion:'T18 x 20 MIC x 2kg OLPACK BLANCO',                 flujo:'Todos',     unidad:'Rollo',   conversion:'Rollo' },
  { id:4, criticidad:'Alto', codigo:'CSIACRTR00483007',nombre:'Cinta embalaje',                descripcion:'45 mc x 48 mm x 100 mts',                          flujo:'Todos',     unidad:'Rollo',   conversion:'Rollo x 100 MTS' },
  { id:5, criticidad:'Alto', codigo:'PR12837',         nombre:'Papel bulky',                   descripcion:'49 GR A-4',                                         flujo:'Todos',     unidad:'Unid',    conversion:'PQ x 500 hojas' },
  { id:6, criticidad:'Alto', codigo:'17758',           nombre:'Guías de remisión',             descripcion:'SERIE 002',                                         flujo:'General',   unidad:'Paquete', conversion:'PQ (c/ux249)' },
  { id:7, criticidad:'Alto', codigo:'CPK-F3',          nombre:'Cinta de agua linio (marrón)',  descripcion:'75mm x 100 mts',                                    flujo:'Masterbox', unidad:'Rollo',   conversion:'Rollo x 100 MTS' },
]

const SAMPLE_QUINCENAS = [
  { id:1, fecha:'2026-01-01', label:'Q1 Ene', inventario:{ 1:280, 2:490, 3:35,  4:245, 5:180, 6:30, 7:50 } },
  { id:2, fecha:'2026-01-16', label:'Q2 Ene', inventario:{ 1:244, 2:460, 3:28,  4:230, 5:160, 6:26, 7:42 } },
  { id:3, fecha:'2026-02-01', label:'Q1 Feb', inventario:{ 1:310, 2:500, 3:22,  4:270, 5:210, 6:40, 7:38 } },
  { id:4, fecha:'2026-02-16', label:'Q2 Feb', inventario:{ 1:265, 2:472, 3:18,  4:248, 5:175, 6:28, 7:35 } },
  { id:5, fecha:'2026-03-01', label:'Q1 Mar', inventario:{ 1:244, 2:457, 3:15,  4:220, 5:133, 6:23, 7:30 } },
]

const SAMPLE_INGRESOS = [
  { id:1, productoId:4, cantidad:50,  fecha:'2026-03-12', nota:'Proveedor ABC' },
  { id:2, productoId:5, cantidad:100, fecha:'2026-03-10', nota:'' },
  { id:3, productoId:3, cantidad:20,  fecha:'2026-03-05', nota:'Urgente' },
]

// ─── CONTEXT ───────────────────────────────────────────────────────────────
const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [products,  setProducts]  = useState(() => {
    try { const s = localStorage.getItem('inv_products');  return s ? JSON.parse(s) : SAMPLE_PRODUCTS } catch { return SAMPLE_PRODUCTS }
  })
  const [quincenas, setQuincenas] = useState(() => {
    try { const s = localStorage.getItem('inv_quincenas'); return s ? JSON.parse(s) : SAMPLE_QUINCENAS } catch { return SAMPLE_QUINCENAS }
  })
  const [ingresos,  setIngresos]  = useState(() => {
    try { const s = localStorage.getItem('inv_ingresos');  return s ? JSON.parse(s) : SAMPLE_INGRESOS } catch { return SAMPLE_INGRESOS }
  })

  useEffect(() => { localStorage.setItem('inv_products',  JSON.stringify(products))  }, [products])
  useEffect(() => { localStorage.setItem('inv_quincenas', JSON.stringify(quincenas)) }, [quincenas])
  useEffect(() => { localStorage.setItem('inv_ingresos',  JSON.stringify(ingresos))  }, [ingresos])

  // Stock actual = último inventario quincenal + ingresos posteriores
  function getStockActual(productoId) {
    if (quincenas.length === 0) return 0
    const ultima = [...quincenas].sort((a,b) => new Date(b.fecha) - new Date(a.fecha))[0]
    const base = ultima.inventario[productoId] ?? 0
    const ingresosPost = ingresos
      .filter(i => i.productoId === productoId && new Date(i.fecha) >= new Date(ultima.fecha))
      .reduce((sum, i) => sum + i.cantidad, 0)
    return base + ingresosPost
  }

  // Consumo promedio por quincena (basado en historial)
  function getConsumoPromedio(productoId) {
    if (quincenas.length < 2) return 0
    const sorted = [...quincenas].sort((a,b) => new Date(a.fecha) - new Date(b.fecha))
    const consumos = []
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i-1].inventario[productoId] ?? 0
      const curr = sorted[i].inventario[productoId] ?? 0
      // Ajustar por ingresos entre quincenas
      const ingEntreQ = ingresos
        .filter(ing => ing.productoId === productoId &&
          new Date(ing.fecha) >= new Date(sorted[i-1].fecha) &&
          new Date(ing.fecha) < new Date(sorted[i].fecha))
        .reduce((s,ing) => s + ing.cantidad, 0)
      const consumo = prev + ingEntreQ - curr
      if (consumo > 0) consumos.push(consumo)
    }
    if (consumos.length === 0) return 0
    return Math.round(consumos.reduce((a,b) => a+b,0) / consumos.length)
  }

  // Quincenas restantes antes de agotarse
  function getQuincenasRestantes(productoId) {
    const stock = getStockActual(productoId)
    const consumo = getConsumoPromedio(productoId)
    if (consumo === 0) return 99
    return parseFloat((stock / consumo).toFixed(1))
  }

  // Agregar quincena
  function agregarQuincena(label, fecha, inventario) {
    const nueva = { id: Date.now(), fecha, label, inventario }
    setQuincenas(prev => [...prev, nueva])
  }

  // Agregar ingreso
  function agregarIngreso(productoId, cantidad, fecha, nota) {
    const nuevo = { id: Date.now(), productoId: parseInt(productoId), cantidad: parseInt(cantidad), fecha, nota }
    setIngresos(prev => [...prev, nuevo])
  }

  // Agregar producto
  function agregarProducto(prod) {
    const nuevo = { ...prod, id: Date.now() }
    setProducts(prev => [...prev, nuevo])
  }

  // Eliminar producto
  function eliminarProducto(id) {
    setProducts(prev => prev.filter(p => p.id !== id))
  }

  // Export to JSON (backup)
  function exportarDatos() {
    const data = { products, quincenas, ingresos, exportado: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'inventario-backup.json'; a.click()
    URL.revokeObjectURL(url)
  }

  // Export inventario actual to CSV
  function exportarCSV() {
    const rows = [['Criticidad','Código','Nombre','Descripción','Flujo','Unidad','Conversión','Stock Actual','Consumo Prom/Q','Quincenas Restantes']]
    products.forEach(p => {
      rows.push([p.criticidad, p.codigo, p.nombre, p.descripcion, p.flujo, p.unidad, p.conversion,
        getStockActual(p.id), getConsumoPromedio(p.id), getQuincenasRestantes(p.id)])
    })
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `inventario-${new Date().toISOString().slice(0,10)}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppContext.Provider value={{
      products, quincenas, ingresos,
      getStockActual, getConsumoPromedio, getQuincenasRestantes,
      agregarQuincena, agregarIngreso, agregarProducto, eliminarProducto,
      exportarDatos, exportarCSV,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
