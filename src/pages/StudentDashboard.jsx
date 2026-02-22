import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { examRoomAPI, submissionAPI } from '../services/api';
import PerformanceChart from '../components/charts/PerformanceChart';
import { Calendar, Clock, FileText, TrendingUp, Award, Target, ArrowRight } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [monthlyGrowth, setMonthlyGrowth] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('available');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [examsRes, submissionsRes, growthRes] = await Promise.all([
                examRoomAPI.getAll(true),
                submissionAPI.getMyHistory(),
                submissionAPI.getMonthlyGrowth(user.id),
            ]);

            setExams(examsRes.data);
            setSubmissions(submissionsRes.data);
            setMonthlyGrowth(growthRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getAvailableExams = () => {
        const now = new Date();
        return exams.filter(exam => {
            const start = new Date(exam.start_time);
            const end = new Date(exam.end_time);
            const alreadyTaken = submissions.some(sub => sub.exam_room_id === exam.id && (sub.status === 'SUBMITTED' || sub.status === 'AUTO_SUBMITTED'));
            return start <= now && now <= end && !alreadyTaken;
        });
    };

    const getStats = () => {
        const completed = submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED');
        const scores = completed.map(s => (s.total_score / s.total_marks * 100) || 0);
        const avgScore = scores.length > 0 ? scores.reduce((sum, s) => sum + s, 0) / scores.length : 0;
        const highest = scores.length > 0 ? Math.max(...scores) : 0;

        return { completed: completed.length, avgScore: Math.round(avgScore), highest: Math.round(highest) };
    };

    const stats = getStats();
    const availableExams = getAvailableExams();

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
                            Student Workspace
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-white">Hello, {user.username}</h1>
                        <p className="text-text-secondary font-medium tracking-wide">Track your growth and achieve excellence.</p>
                    </div>
                    <Link
                        to="/student/progress"
                        className="px-8 py-3.5 gradient-bg text-white text-sm font-black rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <TrendingUp size={20} />
                        Insights Center
                    </Link>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in [animation-delay:100ms]">
                    {[
                        { label: 'Modules Finished', value: stats.completed, icon: <FileText />, color: 'text-indigo-400' },
                        { label: 'Avg Achievement', value: `${stats.avgScore}%`, icon: <Target />, color: 'text-purple-400' },
                        { label: 'Peak Performance', value: `${stats.highest}%`, icon: <Award />, color: 'text-emerald-400' }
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

                {/* Analytical Visual */}
                {monthlyGrowth.length > 0 && (
                    <div className="animate-fade-in [animation-delay:200ms]">
                        <div className="glass-card rounded-[2.5rem] p-8 lg:p-12 border-white/10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-12 text-brand-primary/5 -rotate-12 translate-x-12 -translate-y-12">
                                <TrendingUp size={300} strokeWidth={1} />
                            </div>
                            <PerformanceChart data={monthlyGrowth} title="Velocity & Growth Metrics" />
                        </div>
                    </div>
                )}

                {/* Tabbed Navigation */}
                <div className="space-y-8 animate-fade-in [animation-delay:300ms]">
                    <div className="flex flex-wrap gap-4 p-1.5 bg-white/5 rounded-2xl border border-white/10 w-fit">
                        <button
                            onClick={() => setActiveTab('available')}
                            className={`px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'available' ? 'bg-white text-bg-dark shadow-xl' : 'text-text-secondary hover:text-white'}`}
                        >
                            Open Portals ({availableExams.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-white text-bg-dark shadow-xl' : 'text-text-secondary hover:text-white'}`}
                        >
                            Archive ({submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED').length})
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {activeTab === 'available' ? (
                            availableExams.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {availableExams.map((exam) => (
                                        <div key={exam.id} className="glass-card rounded-[2rem] p-8 border-white/5 hover:bg-white/[0.03] transition-all group overflow-hidden relative">
                                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-primary/10 blur-[80px] rounded-full"></div>
                                            <div className="space-y-6">
                                                <div className="space-y-4">
                                                    <h3 className="text-2xl font-black text-white group-hover:text-brand-primary transition-colors">{exam.title}</h3>
                                                    <p className="text-text-secondary font-medium text-sm line-clamp-2 leading-relaxed">{exam.description || 'System-assigned diagnostic module for proficiency evaluation.'}</p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-6">
                                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-text-secondary">
                                                        <Clock size={16} className="text-brand-secondary" />
                                                        <span>{exam.duration_minutes} M</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-text-secondary">
                                                        <Award size={16} className="text-emerald-400" />
                                                        <span>{exam.total_marks} Marks</span>
                                                    </div>
                                                </div>
                                                <Link
                                                    to={`/exam/${exam.id}`}
                                                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white text-bg-dark text-sm font-black rounded-2xl hover:bg-gray-200 transition-all group/btn"
                                                >
                                                    Access Module
                                                    <ArrowRight size={20} className="group-hover/btn:translate-x-2 transition-transform" />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="glass-card rounded-[3rem] p-24 text-center border-white/5 space-y-6">
                                    <div className="w-20 h-20 bg-white/5 rounded-3xl mx-auto flex items-center justify-center">
                                        <FileText size={40} className="text-white/20" />
                                    </div>
                                    <p className="text-text-secondary font-bold uppercase tracking-widest text-sm">No Active Portals</p>
                                </div>
                            )
                        ) : (
                            <div className="space-y-4">
                                {submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED').length > 0 ? (
                                    submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED').map((sub) => (
                                        <div key={sub.id} className="glass-card p-6 rounded-3xl border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white/[0.02] transition-all">
                                            <div className="space-y-2">
                                                <h4 className="text-lg font-black text-white group-hover:text-brand-primary transition-colors">{sub.exam_room_title}</h4>
                                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-text-secondary">
                                                    <Calendar size={14} />
                                                    <span>{new Date(sub.submitted_at).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-center md:text-right">
                                                    <p className="text-3xl font-black text-white tracking-tighter">
                                                        {Math.round((sub.total_score / sub.total_marks) * 100)}%
                                                    </p>
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Achievement</p>
                                                </div>
                                                <Link
                                                    to={`/results?submission=${sub.id}`}
                                                    className="px-6 py-3.5 glass-card border-white/10 text-xs font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all rounded-2xl"
                                                >
                                                    Review
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="glass-card rounded-[3rem] p-24 text-center border-white/5 space-y-6">
                                        <div className="w-20 h-20 bg-white/5 rounded-3xl mx-auto flex items-center justify-center">
                                            <FileText size={40} className="text-white/20" />
                                        </div>
                                        <p className="text-text-secondary font-bold uppercase tracking-widest text-sm">Archive Empty</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
