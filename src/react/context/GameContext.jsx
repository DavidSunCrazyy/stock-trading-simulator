import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react'

const GameContext = createContext(null)

function simulatePriceChange(currentPrice){
  const volatility = 0.02
  const drift = 0.0005
  const randomShock = (Math.random() - 0.5) * 2 * volatility * currentPrice
  return Math.max(1, currentPrice * (1 + drift) + randomShock)
}

const maxDataPoints = 100

function initStocks(){
  const defs = [
    { name: 'AAPL', price: 150 },
    { name: 'GOOGL', price: 2800 },
    { name: 'AMZN', price: 3400 },
    { name: 'MSFT', price: 310 },
    { name: 'TSLA', price: 700 }
  ]
  return defs.map(d => {
    const prices = [d.price]
    for(let i=1;i<maxDataPoints;i++) prices.push(simulatePriceChange(prices[prices.length-1]))
    return { name: d.name, prices }
  })
}

function reducer(state, action){
  switch(action.type){
    case 'tick':
      const stocks = state.stocks.map(s => {
        const newPrice = simulatePriceChange(s.prices[s.prices.length-1])
        const next = s.prices.concat(newPrice)
        if(next.length > maxDataPoints) next.shift()
        return { ...s, prices: next }
      })
      return { ...state, stocks, currentTime: state.currentTime + 1 }
    case 'buy': {
      const { name, qty } = action.payload
      const stock = state.stocks.find(s=>s.name===name)
      if(!stock) return state
      const cost = stock.prices[stock.prices.length-1] * qty
      if(cost > state.player.balance) return { ...state, lastMessage: '资金不足' }
      const player = { ...state.player }
      player.balance -= cost
      player.portfolio = { ...player.portfolio, [name]: (player.portfolio[name]||0) + qty }
      return { ...state, player, lastMessage: `已购买 ${qty} 股 ${name}` }
    }
    case 'sell': {
      const { name, qty } = action.payload
      const player = { ...state.player }
      if(!player.portfolio[name] || player.portfolio[name] < qty) return { ...state, lastMessage: '持仓不足' }
      const stock = state.stocks.find(s=>s.name===name)
      if(!stock) return state
      player.portfolio = { ...player.portfolio, [name]: player.portfolio[name] - qty }
      const revenue = stock.prices[stock.prices.length-1] * qty
      player.balance += revenue
      return { ...state, player, lastMessage: `已卖出 ${qty} 股 ${name}` }
    }
    default: return state
  }
}

export function GameProvider({ children }){
  const [state, dispatch] = useReducer(reducer, {
    stocks: initStocks(),
    player: { balance: 10000, portfolio: {} },
    currentTime: maxDataPoints,
    lastMessage: ''
  })

  const listenersRef = useRef(new Set())

  useEffect(()=>{
    const id = setInterval(()=>{
      dispatch({ type: 'tick' })
      // notify listeners
      listenersRef.current.forEach(cb=>{ try{ cb() }catch(e){ console.error(e) } })
    }, 5000)
    return ()=> clearInterval(id)
  },[])

  const buyStock = (name, qty) => {
    // perform a pre-check so we can return a meaningful result to the caller
    const stock = state.stocks.find(s => s.name === name)
    if(!stock) return { success: false, message: '未找到该股票' }
    const price = stock.prices[stock.prices.length - 1]
    const cost = price * qty
    if(cost > state.player.balance) {
      return { success: false, message: '资金不足' }
    }
    dispatch({ type: 'buy', payload: { name, qty } })
    return { success: true, message: `已购买 ${qty} 股 ${name}` }
  }

  const sellStock = (name, qty) => {
    // pre-check player's holdings so caller can get immediate feedback
    const holding = state.player?.portfolio?.[name] || 0
    if(holding < qty) return { success: false, message: '持仓不足' }
    dispatch({ type: 'sell', payload: { name, qty } })
    return { success: true, message: `已卖出 ${qty} 股 ${name}` }
  }

  const addListener = (cb) => listenersRef.current.add(cb)
  const removeListener = (cb) => listenersRef.current.delete(cb)

  // expose a minimal GAME compatible object on window for backward compatibility
  useEffect(()=>{
    window.GAME = {
      maxDataPoints,
      get stocks(){ return state.stocks },
      player: state.player,
      get currentTime(){ return state.currentTime },
      addListener,
      removeListener,
      buyStock: (n,q) => buyStock(n,q),
      sellStock: (n,q) => sellStock(n,q)
    }
    window.stocks = window.GAME.stocks
    window.player = window.GAME.player
    return ()=>{
      try{ delete window.GAME }catch(e){}
    }
  }, [state.stocks, state.player, state.currentTime])

  return (
    <GameContext.Provider value={{ state, dispatch, buyStock, sellStock, addListener, removeListener }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame(){
  return useContext(GameContext)
}
