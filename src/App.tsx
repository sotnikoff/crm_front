import { Link, Route, Routes } from 'react-router'
import { createLocalStorageAdapter } from './transportations/adapters/localStorageAdapter.ts'
import { createTransportationRepository } from './transportations/repositories/transportationRepository.ts'
import { TransportationsPage } from './transportations/pages/TransportationsPage.tsx'
import { TransportationFormPage } from './transportations/pages/TransportationFormPage.tsx'

const repository = createTransportationRepository(createLocalStorageAdapter({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
}))

function App() {
  return (
    <>
      <nav><Link to="/">Главная</Link> | <Link to="/trips">Рейсы</Link></nav>
      <Routes>
        <Route path="/" element={<h1>Менеджер рейсов</h1>} />
        <Route path="/trips" element={<TransportationsPage repository={repository} />} />
        <Route path="/trips/new" element={<TransportationFormPage repository={repository} />} />
        <Route path="/trips/:id/edit" element={<TransportationFormPage repository={repository} />} />
      </Routes>
    </>
  )
}

export default App
