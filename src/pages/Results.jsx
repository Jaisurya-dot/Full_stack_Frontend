import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { submissionAPI } from '../services/api';
import { CheckCircle2, XCircle, Award, TrendingUp } from 'lucide-react';

const Results = () => {
    const [searchParams] = useSearchParams();
    const submissionId = searchParams.get('submission');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResult();
    }, [submissionId]);

    const fetchResult = async () => {
        try {
            const res = await submissionAPI.getResult(submissionId);
            setResult(res.data);
        } catch (error) {
            console.error('Error fetching results:', error);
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

    if (!result) {
        return (
            <div className="min-h-screen bg-mesh flex items-center justify-center">
                <div className="glass-card rounded-[3rem] p-24 text-center border-white/5 space-y-6">
                    <XCircle size={60} className="mx-auto text-brand-accent/50 mb-4" />
                    <p className="text-white font-black text-xl">Archive Entry Missing</p>
                    <Link to="/dashboard" className="px-8 py-4 gradient-bg text-white font-black rounded-2xl hover:scale-105 transition-all inline-block">
                        Return to Portal
                    </Link>
                </div>
            </div>
        );
    }

    const correctCount = result.answers.filter(a => a.is_correct).length;
    const incorrectCount = result.answers.length - correctCount;
    const percentage = ((result.total_score / result.total_possible_score) * 100).toFixed(1);

    return (
        <div className="min-h-screen bg-mesh py-12 px-6">
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
                {/* Score Summary Block */}
                <div className="glass-card rounded-[3rem] p-12 lg:p-16 border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 text-brand-primary/10 -rotate-12 translate-x-12 -translate-y-12">
                        <Award size={300} strokeWidth={1} />
                    </div>

                    <div className="relative z-10 text-center space-y-8">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-primary border border-white/10">
                                Global Assessment Result
                            </div>
                            <h1 className="text-5xl font-black text-white tracking-tighter">{result.exam_room_title}</h1>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-center gap-12 py-8">
                            <div className="space-y-1">
                                <p className="text-7xl font-black text-white tracking-tighter gradient-text">{percentage}%</p>
                                <p className="text-xs font-black uppercase tracking-widest text-text-secondary">Efficiency Rating</p>
                            </div>
                            <div className="hidden md:block h-24 w-px bg-white/10"></div>
                            <div className="space-y-1">
                                <p className="text-4xl font-black text-white tracking-tighter">{result.total_score} / {result.total_possible_score}</p>
                                <p className="text-xs font-black uppercase tracking-widest text-text-secondary">Total Accumulation</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-8">
                            <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                                <CheckCircle2 size={24} className="text-emerald-400" />
                                <span className="text-sm font-black text-white">{correctCount} <span className="text-emerald-400/50">Modules Verified</span></span>
                            </div>
                            <div className="flex items-center gap-3 px-6 py-3 bg-brand-accent/10 rounded-2xl border border-brand-accent/20">
                                <XCircle size={24} className="text-brand-accent" />
                                <span className="text-sm font-black text-white">{incorrectCount} <span className="text-brand-accent/50">Modules Compromised</span></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <Link
                        to="/dashboard"
                        className="flex-1 px-8 py-5 glass-card border-white/5 text-xs font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all text-center rounded-2xl shadow-xl"
                    >
                        Return to Hub
                    </Link>
                    <Link
                        to="/student/progress"
                        className="flex-1 flex items-center justify-center gap-3 px-8 py-5 gradient-bg text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        <TrendingUp size={20} />
                        View Performance Arc
                    </Link>
                </div>

                {/* Detailed Analysis */}
                <div className="space-y-6">
                    <h2 className="text-xl font-black text-white tracking-tight ml-2 border-l-4 border-brand-primary pl-4">Diagnostic Breakdown</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {result.answers.map((answer, idx) => (
                            <div key={idx} className="glass-card rounded-[2rem] p-8 border-white/5 hover:bg-white/[0.02] transition-all group overflow-hidden relative">
                                <div className="flex flex-col md:flex-row items-start gap-8">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-2xl ${answer.is_correct
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        : 'bg-brand-accent/20 text-brand-accent border border-brand-accent/30'
                                        }`}>
                                        {answer.is_correct ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
                                    </div>

                                    <div className="flex-1 space-y-6 w-full">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <span className="text-xs font-black uppercase tracking-widest text-white/40">Sequence {idx + 1}</span>
                                                <div className="h-px w-8 bg-white/10"></div>
                                            </div>
                                            <div className="px-4 py-1.5 glass-card border-white/10 rounded-full">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Value: {answer.marks} Pts</span>
                                            </div>
                                        </div>

                                        <p className="text-xl font-bold text-white leading-relaxed">{answer.question_text}</p>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className={`p-6 rounded-[1.5rem] border transition-all ${answer.is_correct
                                                ? 'bg-emerald-500/5 border-emerald-500/20'
                                                : 'bg-brand-accent/5 border-brand-accent/20'
                                                }`}>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-3">User Input</p>
                                                <p className="text-md font-bold text-white mb-1">{answer.selected_option || 'No Input Detected'}</p>
                                                <p className={`text-[10px] font-black uppercase tracking-widest mt-2 ${answer.is_correct ? 'text-emerald-400' : 'text-brand-accent'}`}>
                                                    {answer.is_correct ? '✓ Match Confirmed' : '✗ Logic Discrepancy'}
                                                </p>
                                            </div>

                                            {!answer.is_correct && (
                                                <div className="p-6 rounded-[1.5rem] bg-emerald-500/5 border border-emerald-500/20">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-3">System Key</p>
                                                    <p className="text-md font-bold text-white mb-1">{answer.correct_option}</p>
                                                    <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-emerald-400">✓ Optimization Path</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Timestamp */}
                <div className="py-12 text-center">
                    <div className="inline-flex items-center gap-3 px-6 py-2 glass-card border-white/5 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary">
                            Log Synchronized {new Date(result.submitted_at).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Results;
