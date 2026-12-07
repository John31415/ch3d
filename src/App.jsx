import { lazy } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import Home from './pages/Home'

// Route-level code splitting: three.js is only pulled in by Laboratory.
const Foundations = lazy(() => import('./pages/Foundations'))
const Algorithm = lazy(() => import('./pages/Algorithm'))
const Laboratory = lazy(() => import('./pages/Laboratory'))
const Analysis = lazy(() => import('./pages/Analysis'))
const Experiments = lazy(() => import('./pages/Experiments'))
const Bibliography = lazy(() => import('./pages/Bibliography'))

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="foundations" element={<Foundations />} />
          <Route path="algorithm" element={<Algorithm />} />
          <Route path="laboratory" element={<Laboratory />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="experiments" element={<Experiments />} />
          <Route path="bibliography" element={<Bibliography />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default App
