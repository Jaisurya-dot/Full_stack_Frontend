import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const PerformanceChart = ({ data, title = 'Performance Trend' }) => {
    if (!data || data.length === 0) {
        return null;
    }

    const labels = data.map((item) => {
        if (item.month_year) {
            return item.month_year;
        } else if (item.date) {
            return new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        } else if (item.exam_title) {
            return item.exam_title.length > 15 ? item.exam_title.substring(0, 15) + '...' : item.exam_title;
        }
        return 'N/A';
    });

    const scores = data.map((item) => item.score || item.average_score || 0);

    // Premium Color System
    const isImproving = scores.length > 1 && scores[scores.length - 1] >= scores[0];
    const brandColor = 'rgb(34, 211, 238)'; // cyan-400 for neutral/brand
    const statusColor = isImproving ? 'rgba(52, 211, 153, 1)' : 'rgba(244, 63, 94, 1)';
    const statusBorder = isImproving ? 'rgba(52, 211, 153, 0.4)' : 'rgba(244, 63, 94, 0.4)';

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Efficiency',
                data: scores,
                borderColor: brandColor,
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, 'rgba(34, 211, 238, 0.2)');
                    gradient.addColorStop(1, 'rgba(34, 211, 238, 0)');
                    return gradient;
                },
                borderWidth: 4,
                fill: true,
                tension: 0.5,
                pointRadius: 0,
                pointHoverRadius: 8,
                pointBackgroundColor: brandColor,
                pointBorderColor: '#fff',
                pointBorderWidth: 3,
                hoverBackgroundColor: brandColor,
                hoverBorderColor: '#fff',
                hoverBorderWidth: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: 'index',
        },
        plugins: {
            legend: {
                display: false,
            },
            title: {
                display: false,
            },
            tooltip: {
                backgroundColor: 'rgba(10, 10, 10, 0.9)',
                titleColor: '#fff',
                bodyColor: '#A1A1AA',
                padding: 16,
                cornerRadius: 16,
                displayColors: false,
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                titleFont: {
                    size: 11,
                    weight: '900',
                    family: "'Inter', sans-serif",
                },
                bodyFont: {
                    size: 14,
                    weight: 'bold',
                    family: "'Inter', sans-serif",
                },
                callbacks: {
                    label: (context) => `RESULT: ${context.parsed.y}%`
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                grid: {
                    color: 'rgba(255, 255, 255, 0.03)',
                    drawBorder: false,
                },
                ticks: {
                    padding: 10,
                    font: {
                        size: 10,
                        weight: 'bold',
                    },
                    color: '#52525B',
                    callback: (value) => `${value}%`
                },
            },
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    padding: 10,
                    font: {
                        size: 9,
                        weight: 'black',
                    },
                    color: '#52525B',
                    maxRotation: 0,
                    autoSkip: true,
                    maxTicksLimit: 6
                },
            },
        },
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/50 ml-1">{title}</h3>
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isImproving ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-brand-accent shadow-[0_0_8px_rgba(244,63,94,0.5)]'} animate-pulse`}></div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-text-secondary">{isImproving ? 'Optimizing' : 'Analyzing'}</span>
                </div>
            </div>
            <div className="h-64 relative">
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
};

export default PerformanceChart;
