import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examRoomAPI, submissionAPI } from '../services/api';
import ExamTimer from '../components/ExamTimer';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';

const TakeExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [answers, setAnswers] = useState({});
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);

    useEffect(() => {
        startExam();
    }, [examId]);

    const startExam = async () => {
        try {
            const examRes = await examRoomAPI.getById(examId);
            const subRes = await submissionAPI.start(examId);

            setExam(examRes.data);
            setSubmission(subRes.data);

            const initialAnswers = {};
            subRes.data.answers?.forEach(ans => {
                initialAnswers[ans.question_id] = ans.selected_option_id;
            });
            setAnswers(initialAnswers);

            setLoading(false);
        } catch (error) {
            console.error('Error starting exam:', error);
            alert(`Error starting exam: ${error.response?.data?.detail || error.message}`);
            navigate('/dashboard');
        }
    };

    const handleAnswerChange = async (questionId, optionId) => {
        const newAnswers = { ...answers, [questionId]: optionId };
        setAnswers(newAnswers);

        setSaving(true);
        try {
            await submissionAPI.saveAnswers(submission.id, {
                question_id: questionId,
                selected_option_id: optionId
            });
            setLastSaved(new Date());
        } catch (error) {
            console.error('Error saving answer:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async (autoSubmit = false) => {
        const unanswered = exam.questions.filter(q => !answers[q.id]);

        if (!autoSubmit && unanswered.length > 0) {
            const confirm = window.confirm(
                `You have ${unanswered.length} unanswered questions. Submit anyway?`
            );
            if (!confirm) return;
        }

        if (!autoSubmit) {
            const confirmSubmit = window.confirm('Are you sure you want to submit? You cannot change answers after submission.');
            if (!confirmSubmit) return;
        }

        try {
            await submissionAPI.submit(submission.id);
            navigate(`/results?submission=${submission.id}`);
        } catch (error) {
            console.error('Error submitting exam:', error);
            alert('Error submitting exam. Please try again.');
        }
    };

    const handleTimeExpired = () => {
        handleSubmit(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-mesh flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    const progress = (Object.keys(answers).length / exam.questions.length) * 100;

    return (
        <div className="min-h-screen bg-mesh py-12 px-6">
            <ExamTimer durationMinutes={exam.duration_minutes} onTimeExpired={handleTimeExpired} />

            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header Information */}
                <div className="glass-card rounded-[2.5rem] p-8 lg:p-12 border-white/5 animate-fade-in overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-12 text-brand-primary/5 -rotate-12 translate-x-12 -translate-y-12">
                        <Target size={240} strokeWidth={1} />
                    </div>

                    <div className="relative z-10 space-y-8">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="space-y-2">
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-primary border border-brand-primary/20">
                                    Final Assessment
                                </div>
                                <h1 className="text-4xl font-black tracking-tight text-white">{exam.title}</h1>
                                <p className="text-text-secondary font-medium tracking-wide max-w-2xl">{exam.description || 'Secure Environment initialized. Complete all required modules.'}</p>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">Max Score</p>
                                    <p className="text-3xl font-black text-white tracking-tighter">{exam.total_marks}</p>
                                </div>
                            </div>
                        </div>

                        {/* Visual Progress Integrated */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black uppercase tracking-widest text-text-secondary">
                                    Completion: <span className="text-white">{Object.keys(answers).length}</span> / {exam.questions.length}
                                </span>
                                <span className={`text-[10px] font-black uppercase tracking-widest transition-all ${saving ? 'text-brand-primary animate-pulse' : 'text-emerald-500'}`}>
                                    {saving ? 'Syncing...' : lastSaved ? `Last Sync ${lastSaved.toLocaleTimeString()}` : 'System Ready'}
                                </span>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full gradient-bg transition-all duration-700 ease-out glow-shadow"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Navigation Sidebar */}
                    <div className="lg:col-span-3 space-y-6 lg:sticky lg:top-32">
                        <div className="glass-card rounded-[2rem] p-6 border-white/5 space-y-6">
                            <h3 className="text-sm font-black uppercase tracking-widest text-white/80 ml-1">Navigator</h3>
                            <div className="grid grid-cols-5 gap-3">
                                {exam.questions.map((q, idx) => (
                                    <button
                                        key={q.id}
                                        onClick={() => setCurrentQuestion(idx)}
                                        className={`h-12 rounded-xl text-xs font-black transition-all ${currentQuestion === idx
                                            ? 'bg-white text-bg-dark shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                                            : answers[q.id]
                                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                : 'bg-white/5 text-text-secondary border border-white/10 hover:bg-white/10 hover:text-white'
                                            }`}
                                    >
                                        {idx + 1}
                                    </button>
                                ))}
                            </div>
                            <div className="pt-4 border-t border-white/5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Logged</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-white/20"></div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Awaiting</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Question Interface */}
                    <div className="lg:col-span-9 space-y-8">
                        <div className="glass-card rounded-[3rem] p-10 lg:p-16 border-white/5 relative overflow-hidden group min-h-[500px] flex flex-col justify-between">
                            {exam.questions[currentQuestion] && (
                                <>
                                    <div className="space-y-12">
                                        <div className="flex items-start justify-between gap-6 border-b border-white/5 pb-8">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-black uppercase tracking-widest text-brand-primary">Sequence {currentQuestion + 1}</span>
                                                    <div className="h-px w-8 bg-brand-primary/30"></div>
                                                </div>
                                                <h2 className="text-2xl font-bold text-white leading-relaxed">
                                                    {exam.questions[currentQuestion].question_text}
                                                </h2>
                                            </div>
                                            <div className="px-4 py-2 glass-card border-brand-secondary/20 rounded-xl">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-brand-secondary">
                                                    {exam.questions[currentQuestion].marks} Pts
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4">
                                            {exam.questions[currentQuestion].options.map((option) => (
                                                <button
                                                    key={option.id}
                                                    onClick={() => handleAnswerChange(exam.questions[currentQuestion].id, option.id)}
                                                    className={`group w-full flex items-center p-6 border transition-all rounded-[1.5rem] text-left relative overflow-hidden ${answers[exam.questions[currentQuestion].id] === option.id
                                                        ? 'bg-white border-white text-bg-dark'
                                                        : 'bg-white/[0.02] border-white/5 text-text-secondary hover:bg-white/[0.04] hover:border-white/10 hover:text-white'
                                                        }`}
                                                >
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-6 font-black text-xs transition-all ${answers[exam.questions[currentQuestion].id] === option.id ? 'bg-bg-dark text-white' : 'bg-white/5 group-hover:bg-white/10'}`}>
                                                        {String.fromCharCode(65 + exam.questions[currentQuestion].options.indexOf(option))}
                                                    </div>
                                                    <span className="text-md font-bold flex-1">{option.option_text}</span>
                                                    {answers[exam.questions[currentQuestion].id] === option.id && (
                                                        <CheckCircle2 size={24} className="text-bg-dark" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Footer Navigation */}
                                    <div className="flex items-center justify-between pt-12 mt-12 border-t border-white/5">
                                        <button
                                            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                                            disabled={currentQuestion === 0}
                                            className="px-8 py-4 bg-white/5 text-xs font-black uppercase tracking-widest text-text-secondary hover:text-white hover:bg-white/10 transition-all rounded-2xl disabled:opacity-0"
                                        >
                                            Previous
                                        </button>

                                        <div className="flex items-center gap-4">
                                            {currentQuestion === exam.questions.length - 1 ? (
                                                <button
                                                    onClick={() => handleSubmit(false)}
                                                    className="px-10 py-4 gradient-bg text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                                                >
                                                    Final Submission
                                                    <ArrowRight size={18} />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => setCurrentQuestion(Math.min(exam.questions.length - 1, currentQuestion + 1))}
                                                    className="px-10 py-4 bg-white text-bg-dark text-xs font-black uppercase tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 shadow-2xl"
                                                >
                                                    Next Module
                                                    <ArrowRight size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Summary Warning */}
                        {exam.questions.filter(q => !answers[q.id]).length > 0 && (
                            <div className="glass-card rounded-2xl p-6 border-brand-accent/20 bg-brand-accent/5 flex items-center justify-between animate-fade-in">
                                <div className="flex items-center gap-4">
                                    <AlertCircle size={24} className="text-brand-accent animate-pulse" />
                                    <div>
                                        <p className="text-white font-bold text-sm">Critical Warning</p>
                                        <p className="text-brand-accent/70 text-xs font-medium uppercase tracking-widest">
                                            {exam.questions.filter(q => !answers[q.id]).length} modules require input before finalization
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TakeExam;
