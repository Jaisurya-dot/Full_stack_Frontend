import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { submissionAPI } from '../services/api';
import PerformanceChart from '../components/charts/PerformanceChart';
import { TrendingUp, TrendingDown, Award, FileText, Target, Calendar } from 'lucide-react';

const StudentProgress = () => {
    const { user } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await submissionAPI.getStudentAnalytics(user.id);
            setAnalytics(res.data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-mesh flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-mesh py-12 px-6">
            <div className="max-w-7xl mx-auto space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 glass-card border-brand-primary/20 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-primary">
                            Analytical Hub
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-white">Performance Insights</h1>
                        <p className="text-text-secondary font-medium tracking-wide">Deep dive into your proficiency across all modules.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in [animation-delay:100ms]">
                    {[
                        { label: 'Modules Processed', value: analytics.total_exams, icon: <FileText />, color: 'text-indigo-400' },
                        { label: 'Aggregate Efficiency', value: `${analytics.average_score}%`, icon: <Target />, color: 'text-brand-secondary' },
                        { label: 'Peak Achievement', value: `${analytics.highest_score}%`, icon: <Award />, color: 'text-emerald-400' },
                        {
                            label: 'Vector Trend',
                            value: analytics.trend,
                            icon: analytics.trend === 'IMPROVING' ? <TrendingUp /> : <TrendingDown />,
                            color: analytics.trend === 'IMPROVING' ? 'text-emerald-400' : 'text-brand-accent'
                        }
                    ].map((stat, i) => (
                        <div key={i} className="glass-card rounded-[2rem] p-8 border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
                            <div className={`absolute top-0 right-0 p-8 ${stat.color} opacity-10 group-hover:scale-110 transition-transform`}>
                                {stat.icon}
                            </div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-text-secondary mb-2">{stat.label}</p>
                            <p className={`text-4xl font-black tracking-tighter capitalize ${i === 3 ? stat.color : 'text-white'}`}>{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in [animation-delay:200ms]">
                    {analytics.monthly_growth && analytics.monthly_growth.length > 0 && (
                        <div className="glass-card rounded-[2.5rem] p-8 border-white/5 hover:border-white/10 transition-all">
                            <PerformanceChart
                                data={analytics.monthly_growth}
                                title="Temporal Growth Map"
                            />
                        </div>
                    )}

                    {analytics.exam_performance && analytics.exam_performance.length > 0 && (
                        <div className="glass-card rounded-[2.5rem] p-8 border-white/5 hover:border-white/10 transition-all">
                            <PerformanceChart
                                data={analytics.exam_performance}
                                title="Module Distribution"
                            />
                        </div>
                    )}
                </div>

                {/* Recent Exams Modern Table */}
                <div className="space-y-6 animate-fade-in [animation-delay:300ms]">
                    <h2 className="text-2xl font-black text-white tracking-tight ml-2 border-l-4 border-brand-primary pl-4">Historical Registry</h2>
                    <div className="glass-card rounded-[2.5rem] border-white/5 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-text-secondary border-b border-white/5">
                                        <th className="px-8 py-6">Identity</th>
                                        <th className="px-8 py-6">Timestamp</th>
                                        <th className="px-8 py-6">Efficiency</th>
                                        <th className="px-8 py-6 text-right">Status Flag</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {analytics.recent_exams && analytics.recent_exams.map((exam) => (
                                        <tr key={exam.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-8 py-6">
                                                <p className="font-bold text-white group-hover:text-brand-primary transition-colors">{exam.exam_title}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3 text-xs font-medium text-text-secondary">
                                                    <Calendar size={14} className="text-brand-secondary" />
                                                    {new Date(exam.date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="text-2xl font-black text-white tracking-tighter">{exam.score}%</span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${exam.score >= 80 ? 'bg-emerald-500/10 text-emerald-400' :
                                                        exam.score >= 60 ? 'bg-indigo-500/10 text-indigo-400' :
                                                            exam.score >= 40 ? 'bg-brand-secondary/10 text-brand-secondary' :
                                                                'bg-brand-accent/10 text-brand-accent'
                                                    }`}>
                                                    {exam.score >= 80 ? 'Optimal' :
                                                        exam.score >= 60 ? 'Proficient' :
                                                            exam.score >= 40 ? 'Standard' : 'Sub-Optimal'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProgress;
