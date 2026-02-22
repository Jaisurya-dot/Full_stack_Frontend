import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        if (result.success) {
            const userData = JSON.parse(localStorage.getItem('user'));
            navigate(userData.role === 'ADMIN' ? '/admin' : '/dashboard');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="min-h-[calc(100vh-80px)] bg-mesh flex items-center justify-center px-6 py-20">
            <div className="w-full max-w-md animate-fade-in relative">
                {/* Background Glow */}
                <div className="absolute -inset-1 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-3xl blur opacity-25"></div>

                <div className="glass-card relative rounded-3xl shadow-2xl p-10 border-white/10 space-y-8">
                    <div className="text-center space-y-3">
                        <div className="inline-flex items-center justify-center w-20 h-20 gradient-bg rounded-2xl mb-2 glow-shadow animate-float">
                            <LogIn size={40} className="text-white" />
                        </div>
                        <h2 className="text-4xl font-black tracking-tight text-white">Welcome Back</h2>
                        <p className="text-text-secondary text-sm font-medium tracking-wide uppercase">Enter your credentials to continue</p>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-brand-accent/10 border border-brand-accent/20 rounded-2xl text-brand-accent text-sm font-semibold animate-pulse">
                            <AlertCircle size={20} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">
                                Email Address
                            </label>
                            <div className="relative group">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input
                                    id="email"
                                    type="email"
                                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-xs font-bold uppercase tracking-widest text-text-secondary ml-1">
                                Password
                            </label>
                            <div className="relative group">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-brand-primary transition-colors" />
                                <input
                                    id="password"
                                    type="password"
                                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:border-brand-primary/50 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 px-6 gradient-bg text-white font-black rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Signing in...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2 tracking-tight">
                                    Sign In to Account
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                            )}
                        </button>
                    </form>

                    <div className="pt-6 border-t border-white/10 text-center">
                        <p className="text-text-secondary font-medium lowercase">
                            New to QuizMaster?{' '}
                            <Link to="/register" className="text-brand-primary hover:text-indigo-300 font-bold capitalize transition-colors">
                                Create an account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
