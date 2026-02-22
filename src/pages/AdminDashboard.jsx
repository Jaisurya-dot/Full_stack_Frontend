import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examRoomAPI, submissionAPI } from '../services/api';
import { Plus, Edit, Users, BarChart2, Calendar, Clock, FileText } from 'lucide-react';

const AdminDashboard = () => {
    const [exams, setExams] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [examsRes, statsRes] = await Promise.all([
                examRoomAPI.getAll(),
                submissionAPI.getOverallStats(),
            ]);

            setExams(examsRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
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
                            Management Portal
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-white">Administrator</h1>
                        <p className="text-text-secondary font-medium">Empowering education through smart insights.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link
                            to="/admin/analytics"
                            className="px-6 py-3.5 glass-card border-white/5 text-sm font-bold text-white hover:bg-white/5 transition-all flex items-center gap-2 rounded-2xl"
                        >
                            <BarChart2 size={18} className="text-brand-secondary" />
                            Full Analytics
                        </Link>
                        <Link
                            to="/admin/create-exam"
                            className="px-8 py-3.5 gradient-bg text-white text-sm font-black rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                            <Plus size={20} />
                            Launch New Exam
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in [animation-delay:100ms]">
                        {[
                            { label: 'Architecture', value: stats.total_exams, icon: <FileText />, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                            { label: 'Active Minds', value: stats.total_students, icon: <Users />, color: 'text-purple-400', bg: 'bg-purple-400/10' },
                            { label: 'Completed', value: stats.total_submissions, icon: <BarChart2 />, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                            { label: 'Avg Achievement', value: `${stats.average_score}%`, icon: <TrendingUp />, color: 'text-amber-400', bg: 'bg-amber-400/10' }
                        ].map((stat, i) => (
                            <div key={i} className="glass-card rounded-[2rem] p-8 border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
                                <div className={`absolute top-0 right-0 p-8 ${stat.color} opacity-10 group-hover:scale-110 transition-transform`}>
                                    {stat.icon}
                                </div>
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-text-secondary mb-2">{stat.label}</p>
                                <p className="text-4xl font-black text-white tracking-tighter">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Exams List Section */}
                <div className="space-y-6 animate-fade-in [animation-delay:200ms]">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-2xl font-black text-white tracking-tight">Active Repositories</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {exams.length > 0 ? (
                            exams.map((exam) => (
                                <div key={exam.id} className="glass-card rounded-3xl p-8 border-white/5 hover:bg-white/[0.02] transition-all group border-l-4 border-l-transparent hover:border-l-brand-primary">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap items-center gap-4">
                                                <h3 className="text-xl font-bold text-white group-hover:text-brand-primary transition-colors">{exam.title}</h3>
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${exam.is_published
                                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                    : 'bg-white/5 text-text-secondary border border-white/10'
                                                    }`}>
                                                    {exam.is_published ? 'Operational' : 'Staged'}
                                                </span>
                                            </div>
                                            <p className="text-text-secondary text-sm line-clamp-2 max-w-2xl font-medium tracking-wide">
                                                {exam.description || 'No additional description provided for this assessment module.'}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-8 pt-2">
                                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                                    <Clock size={16} className="text-brand-secondary" />
                                                    <span>{exam.duration_minutes} Minutes</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                                    <BookOpen size={16} className="text-brand-primary" />
                                                    <span>{exam.questions?.length || 0} Modules</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                                    <Calendar size={16} className="text-amber-400" />
                                                    <span>{new Date(exam.start_time).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <Link
                                                to={`/admin/exam/${exam.id}`}
                                                className="flex-1 lg:flex-none px-6 py-3.5 glass-card border-white/10 text-xs font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2 rounded-2xl"
                                            >
                                                <Edit size={16} />
                                                Edit
                                            </Link>
                                            <Link
                                                to={`/admin/submissions/${exam.id}`}
                                                className="flex-1 lg:flex-none px-6 py-3.5 bg-white text-bg-dark text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all rounded-2xl flex items-center justify-center gap-2"
                                            >
                                                <Users size={16} />
                                                Review
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="glass-card rounded-[3rem] p-20 text-center border-white/5 space-y-6">
                                <div className="w-20 h-20 bg-white/5 rounded-3xl mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FileText size={40} className="text-text-secondary" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xl font-bold text-white">Repository Empty</p>
                                    <p className="text-text-secondary text-sm max-w-sm mx-auto font-medium">
                                        You haven't initialized any diagnostic assessments yet. Start by creating a new exam module.
                                    </p>
                                </div>
                                <Link
                                    to="/admin/create-exam"
                                    className="inline-flex items-center gap-2 px-8 py-4 gradient-bg text-white font-black rounded-2xl hover:scale-105 transition-all"
                                >
                                    <Plus size={20} />
                                    Launch First Module
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
