import React from 'react'
import { Link } from 'react-router-dom'
import { useGame } from '../context/GameContext'

export default function Home(){
  const { state } = useGame()
  const stocks = state.stocks

  const balance = state.player?.balance ?? 0
  const portfolio = state.player?.portfolio ?? {}
  const holdingEntries = Object.entries(portfolio).filter(([,qty])=>qty>0)

  return (
    <div>
      <h2>当前资金与持仓</h2>
      <div style={{ marginBottom: 12 }}>
        <strong>可用资金：</strong> ${balance.toFixed(2)}
      </div>

      <div style={{ marginBottom: 20 }}>
        <strong>持有股票：</strong>
        {holdingEntries.length === 0 ? (
          <div>当前没有持仓</div>
        ) : (
          <ul>
            {holdingEntries.map(([name, qty]) => (
              <li key={name}>{name}: {qty} 股</li>
            ))}
          </ul>
        )}
      </div>

      <h2>股票列表</h2>
      <div id="stocks">
        {stocks.map(s => (
          <div key={s.name} style={{ marginBottom: 12 }}>
            <strong>{s.name}</strong>: ${s.prices[s.prices.length-1].toFixed(2)} {' '}
            <Link to={`/stock/${s.name}`}>进入交易页面</Link>
          </div>
        ))}
      </div>
    </div>
  )
}
