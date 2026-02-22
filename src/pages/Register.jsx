import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, UserPlus, AlertCircle } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        const result = await register(formData.username, formData.email, formData.password, formData.role);

        if (result.success) {
            navigate(formData.role === 'ADMIN' ? '/admin' : '/dashboard');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="min-h-[calc(100vh-80px)] bg-mesh flex items-center justify-center px-6 py-20">
            <div className="w-full max-w-xl animate-fade-in relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-brand-secondary to-brand-primary rounded-[2.5rem] blur opacity-25"></div>

                <div className="glass-card relative rounded-[2.5rem] shadow-2xl p-12 border-white/10 space-y-10">
                    <div className="text-center space-y-3">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/5 border border-white/10 rounded-2xl mb-2 animate-pulse-glow">
                            <UserPlus size={40} className="text-brand-primary" />
                        </div>
                        <h2 className="text-4xl font-black tracking-tight text-white">Join QuizMaster</h2>
                        <p className="text-text-secondary text-sm font-medium tracking-wide uppercase">Start your learning journey today</p>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-brand-accent/10 border border-brand-accent/20 rounded-2xl text-brand-accent text-sm font-semibold animate-pulse">
                            <AlertCircle size={20} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">Account Type</label>
                            <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setFormData(f => ({ ...f, role: 'STUDENT' }))}
                                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'STUDENT' ? 'bg-white text-bg-dark shadow-lg' : 'text-text-secondary hover:text-white'}`}
                                >
                                    Student
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData(f => ({ ...f, role: 'ADMIN' }))}
                                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'ADMIN' ? 'bg-white text-bg-dark shadow-lg' : 'text-text-secondary hover:text-white'}`}
                                >
                                    Admin / Teacher
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">Username</label>
                            <div className="relative group">
                                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input name="username" type="text" className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium" placeholder="johndoe" value={formData.username} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input name="email" type="email" className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium" placeholder="name@example.com" value={formData.email} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">Password</label>
                            <div className="relative group">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input name="password" type="password" className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">Confirm</label>
                            <div className="relative group">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input name="confirmPassword" type="password" className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} required />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full md:col-span-2 py-4 px-6 gradient-bg text-white font-black rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4 group"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Creating Account...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    Join the Community
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                            )}
                        </button>
                    </form>

                    <div className="pt-6 border-t border-white/10 text-center">
                        <p className="text-text-secondary font-medium lowercase">
                            Already a member?{' '}
                            <Link to="/login" className="text-brand-primary hover:text-indigo-300 font-bold capitalize transition-colors">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
