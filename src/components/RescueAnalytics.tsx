import React, { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartData,
  ChartOptions,
  Plugin
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const RescueAnalytics: React.FC = () => {
  // Chart 1: Bar Chart Data
  const barData: ChartData<'bar'> = {
    labels: ['January', 'February', 'March', 'April', 'May', 'June'],
    datasets: [
      {
        label: 'Rescued Dogs',
        data: [4, 7, 3, 9, 6, 11],
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return '#00e676';
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, 'rgba(0, 230, 118, 0.2)');
          gradient.addColorStop(1, '#00e676');
          return gradient;
        },
        borderRadius: 8,
        borderWidth: 0,
        hoverBackgroundColor: '#00e676',
      },
    ],
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Monthly Rescued Dogs',
        color: '#ffffff',
        font: {
          size: 18,
          weight: 'bold',
          family: 'Inter, sans-serif',
        },
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: '#1a1a1a',
        titleColor: '#ffffff',
        bodyColor: '#00e676',
        borderColor: '#00e676',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#ffffff',
          font: { family: 'Inter, sans-serif' },
        },
      },
      y: {
        grid: {
          color: 'rgba(0, 230, 118, 0.2)',
        },
        ticks: {
          color: '#ffffff',
          font: { family: 'Inter, sans-serif' },
        },
      },
    },
    animation: {
      duration: 2000,
      easing: 'easeOutQuart',
    },
  };

  // Chart 2: Doughnut Chart Data
  const doughnutData: ChartData<'doughnut'> = {
    labels: ['Labrador', 'German Shepherd', 'Stray Mix', 'Beagle', 'Golden Retriever'],
    datasets: [
      {
        data: [12, 8, 19, 5, 6],
        backgroundColor: ['#00e676', '#2979ff', '#ffc107', '#ff5252', '#ab47bc'],
        borderColor: '#1a1a1a',
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#ffffff',
          padding: 20,
          font: {
            family: 'Inter, sans-serif',
            size: 12,
          },
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      title: {
        display: true,
        text: 'Rescued Dogs by Breed',
        color: '#ffffff',
        font: {
          size: 18,
          weight: 'bold',
          family: 'Inter, sans-serif',
        },
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: '#1a1a1a',
        titleColor: '#ffffff',
        bodyColor: '#b0b0b0',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((acc: number, val: any) => acc + val, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 2000,
      easing: 'easeOutQuart',
    },
  };

  // Plugin for center text in doughnut
  const centerTextPlugin: Plugin<'doughnut'> = {
    id: 'centerText',
    beforeDraw: (chart) => {
      const { ctx, chartArea: { top, bottom, left, right } } = chart;
      ctx.save();
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      
      // Draw "50"
      ctx.font = 'bold 32px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('50', centerX, centerY - 10);
      
      // Draw "Total"
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.fillStyle = '#b0b0b0';
      ctx.fillText('TOTAL', centerX, centerY + 20);
      ctx.restore();
    },
  };

  return (
    <div className="py-8 px-0">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-4xl font-black tracking-tighter text-white">
          Rescued Dog <span className="text-[#00e676]">Analytics</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Bar Chart Card */}
          <div className="bg-[#1a1a1a] p-8 rounded-[16px] border border-white/5 shadow-2xl h-[450px] flex flex-col">
            <div className="flex-1 relative">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>

          {/* Doughnut Chart Card */}
          <div className="bg-[#1a1a1a] p-8 rounded-[16px] border border-white/5 shadow-2xl h-[450px] flex flex-col">
            <div className="flex-1 relative">
              <Doughnut 
                data={doughnutData} 
                options={doughnutOptions} 
                plugins={[centerTextPlugin]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RescueAnalytics;
