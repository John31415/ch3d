import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'

import Home from './pages/Home'
import Foundations from './pages/Foundations'
import Algorithm from './pages/Algorithm'
import Laboratory from './pages/Laboratory'
import Analysis from './pages/Analysis'
import Experiments from './pages/Experiments'
import Bibliography from './pages/Bibliography'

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
