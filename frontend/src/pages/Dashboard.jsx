import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Activity, Users, FileText, TrendingUp, Calendar } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentPredictions, setRecentPredictions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, recentRes] = await Promise.all([
                    axios.get('/dashboard/stats'),
                    axios.get('/dashboard/recent?limit=5')
                ]);
                setStats(statsRes.data);
                setRecentPredictions(recentRes.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh-64px)]">
                <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    const barData = {
        labels: ['Normal', 'Psoriasis', 'Ringworm', 'Acne'],
        datasets: [
            {
                label: 'Cases Detected',
                data: [stats?.normal || 0, stats?.psoriasis || 0, stats?.ringworm || 0, stats?.acne || 0],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.7)',
                    'rgba(239, 68, 68, 0.7)',
                    'rgba(249, 115, 22, 0.7)',
                    'rgba(59, 130, 246, 0.7)',
                ],
                borderColor: [
                    'rgb(34, 197, 94)',
                    'rgb(239, 68, 68)',
                    'rgb(249, 115, 22)',
                    'rgb(59, 130, 246)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const doughnutData = {
        labels: ['Normal', 'Abnormal'],
        datasets: [
            {
                data: [stats?.normal || 0, (stats?.total || 0) - (stats?.normal || 0)],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
                borderWidth: 0,
            },
        ],
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-900 mb-8">Dashboard Overview</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Scans" value={stats?.total || 0} icon={<Activity className="text-blue-600" />} color="bg-blue-50" />
                <StatCard title="Healthy Cases" value={stats?.normal || 0} icon={<FileText className="text-green-600" />} color="bg-green-50" />
                <StatCard title="Issues Found" value={(stats?.total || 0) - (stats?.normal || 0)} icon={<TrendingUp className="text-red-600" />} color="bg-red-50" />
                <StatCard title="Patients" value={stats?.patients_count || 0} icon={<Users className="text-purple-600" />} color="bg-purple-50" />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="card">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Conditions Distribution</h3>
                    <div className="h-64">
                        <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                    </div>
                </div>
                <div className="card">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Health Ratio</h3>
                    <div className="h-64 flex justify-center">
                        <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card overflow-hidden">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-slate-500" />
                    Recent Scans
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Prediction</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Confidence</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {recentPredictions.map((pred, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        {new Date(pred.timestamp).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                                        {pred.prediction}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                        {pred.confidence.toFixed(1)}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${pred.prediction === 'NORMAL_SKIN'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                            }`}>
                                            {pred.prediction === 'NORMAL_SKIN' ? 'Normal' : 'Concern'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {recentPredictions.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-6 py-4 text-center text-slate-500 text-sm">
                                        No recent scans found. Start by analyzing an image!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <div className="card flex items-center p-6">
        <div className={`p-3 rounded-full ${color} mr-4`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
    </div>
);

export default Dashboard;
