import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const InventoryCharts = ({ inventory }) => {
  
  const processedItems = inventory.map(item => {
    let currentVal = 0;
    if (item.price && item.price !== "N/A") {
      currentVal = parseFloat(item.price.replace(/[^\d,.-]/g, '').replace(',', '.'));
    }
    return {
      name: item.marketHashName,
      value: currentVal,
      cost: item.purchasePrice || 0
    };
  });

  const topSkins = [...processedItems].sort((a, b) => b.value - a.value).slice(0, 5);

  const barData = {
    labels: topSkins.map(item => item.name.split(' | ')[1] || item.name), 
    datasets: [
      {
        label: 'Valor de Mercado (€)',
        data: topSkins.map(item => item.value),
        backgroundColor: 'rgba(53, 162, 235, 0.7)',
      },
    ],
  };

  const totalInvested = processedItems.reduce((sum, item) => sum + item.cost, 0);
  const totalValue = processedItems.reduce((sum, item) => sum + item.value, 0);
  const isProfitable = totalValue >= totalInvested;

  const doughnutData = {
    labels: ['Dinero Invertido', 'Valor Actual'],
    datasets: [
      {
        data: [totalInvested, totalValue],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          isProfitable ? 'rgba(75, 192, 192, 0.7)' : 'rgba(255, 206, 86, 0.7)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          isProfitable ? 'rgba(75, 192, 192, 1)' : 'rgba(255, 206, 86, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  if (inventory.length === 0) return null; 

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '1fr 1fr',
      gap: '20px', 
      marginBottom: '30px',
      background: 'white',
      padding: '20px',
      borderRadius: '10px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      
      {/* GRÁFICO DE BARRAS */}
      <div style={{ height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 style={{marginBottom: 10, fontSize: '1rem', color: '#666'}}>🏆 Top 5 Skins Más Valiosas</h3>
        <Bar options={{ maintainAspectRatio: false }} data={barData} />
      </div>

      {/* GRÁFICO DE DONUT */}
      <div style={{ height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 style={{marginBottom: 10, fontSize: '1rem', color: '#666'}}>💰 Balance de Cuenta</h3>
        <div style={{ width: '80%', height: '80%' }}>
            <Doughnut options={{ maintainAspectRatio: false }} data={doughnutData} />
        </div>
        <div style={{marginTop: 10, fontWeight: 'bold', color: isProfitable ? 'green' : 'red'}}>
            {isProfitable ? '📈 Estás ganando dinero' : '📉 Estás perdiendo dinero'}
        </div>
      </div>

    </div>
  );
};

export default InventoryCharts;