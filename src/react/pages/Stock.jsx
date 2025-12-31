import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import StockChart from '../components/StockChart'

export default function Stock(){
  const { name } = useParams()
  const { state, buyStock, sellStock, addListener, removeListener } = useGame()
  const stock = state.stocks.find(s=>s.name===name)
  useEffect(()=>{
    const cb = ()=>{}
    addListener(cb)
    return ()=> removeListener(cb)
  },[])

  if(!stock) return <div>未找到该股票</div>

  function onBuy(){
    const qty = parseInt(prompt(`你想买入多少股 ${name}?`))
    if(isNaN(qty)||qty<=0) { alert('请输入有效数量'); return }
    const res = buyStock(name, qty)
    if(res && res.message) alert(res.message)
  }

  function onSell(){
    const qty = parseInt(prompt(`你想卖出多少股 ${name}?`))
    if(isNaN(qty)||qty<=0) { alert('请输入有效数量'); return }
    const res = sellStock(name, qty)
    if(res && res.message) alert(res.message)
  }

  const labels = Array.from({ length: stock.prices.length }, (_, i) => state.currentTime - stock.prices.length + 1 + i)

  return (
    <div>
      <h2>{name} 股票详情</h2>
      <div style={{ width: '100%', maxWidth: 900 }}>
        <StockChart stock={stock} labels={labels} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button onClick={onBuy}>买入</button>
        <button onClick={onSell} style={{ marginLeft: 8 }}>卖出</button>
      </div>
    </div>
  )
}
