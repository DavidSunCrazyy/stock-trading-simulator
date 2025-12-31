import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { GameProvider } from './context/GameContext'
import Home from './pages/Home'
import Stock from './pages/Stock'

export default function App(){
  return (
    <GameProvider>
      <div style={{ padding: 20 }}>
        <header style={{ marginBottom: 20 }}>
          <h1>股票交易模拟器</h1>
          <nav>
            <Link to="/">首页</Link>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/stock/:name" element={<Stock/>} />
        </Routes>
      </div>
    </GameProvider>
  )
}
