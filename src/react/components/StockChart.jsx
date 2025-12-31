import React from 'react'
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

export default function StockChart({ stock, labels }){
  const data = {
    labels,
    datasets: [
      { label: stock.name, data: stock.prices, borderColor: '#3b82f6', fill: false }
    ]
  }
  const options = { responsive: true }
  return <Line data={data} options={options} />
}
