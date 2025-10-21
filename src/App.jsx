import React from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import CatchCreate from './pages/CatchCreate'
import VoyageDetail from './pages/VoyageDetail'
import Checkout from './pages/Checkout'

function Header() {
  const location = useLocation()
  return (
    <header className="app-header">
      <nav className="nav">
        <Link className={`nav-link${location.pathname === '/' ? ' active' : ''}`} to="/">首页</Link>
        <Link className={`nav-link${location.pathname.startsWith('/catch') ? ' active' : ''}`} to="/catch/create">创建渔获</Link>
        <Link className={`nav-link${location.pathname.startsWith('/voyage') ? ' active' : ''}`} to="/voyages/1">航线详情</Link>
        <Link className={`nav-link${location.pathname.startsWith('/checkout') ? ' active' : ''}`} to="/checkout">结算</Link>
      </nav>
    </header>
  )
}

function Home() {
  return (
    <div className="page">
      <h1>Voyages Demo</h1>
      <p>演示集成高德地图（AMap）与结算/支付占位页。</p>
      <ul>
        <li><Link to="/catch/create">创建渔获（选择位置）</Link></li>
        <li><Link to="/voyages/1">航线详情（码头地图）</Link></li>
        <li><Link to="/checkout">结算占位页</Link></li>
      </ul>
    </div>
  )
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catch/create" element={<CatchCreate />} />
          <Route path="/voyages/:id" element={<VoyageDetail />} />
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
      </main>
    </div>
  )
}
