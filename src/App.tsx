import React from 'react'
import DashboardSeaConditions from './pages/DashboardSeaConditions'
import CatchForm from './pages/CatchForm'

export default function App() {
  return (
    <div style={{ padding: 16, fontFamily: 'sans-serif' }}>
      <h1>AMap Integration Demo</h1>
      <section>
        <h2>Dashboard – Sea conditions</h2>
        <DashboardSeaConditions />
      </section>
      <hr />
      <section>
        <h2>Catch form – Location picker</h2>
        <CatchForm />
      </section>
    </div>
  )
}
