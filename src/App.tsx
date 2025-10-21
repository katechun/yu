import { Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import VoyagesList from './pages/VoyagesList'
import VoyageDetail from './pages/VoyageDetail'
import Checkout from './pages/Checkout'

export default function App(){
  return (
    <div>
      <header>
        <nav aria-label="Primary">
          <NavLink to="/" style={{marginRight: 12}}>Sea</NavLink>
          <NavLink to="/voyages">Voyages</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/voyages" element={<VoyagesList/>} />
          <Route path="/voyages/:id" element={<VoyageDetail/>} />
          <Route path="/checkout" element={<Checkout/>} />
        </Routes>
      </main>
    </div>
  )
}
