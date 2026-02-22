import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, BookOpen, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="glass-card sticky top-0 z-50 border-b border-white/5 px-6">
            <div className="max-w-7xl mx-auto flex items-center justify-between h-20">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center glow-shadow group-hover:scale-110 transition-transform">
                        <BookOpen size={24} className="text-white" />
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight gradient-text">QuizMaster</span>
                </Link>

                <div className="flex items-center gap-6">
                    {user ? (
                        <>
                            <Link
                                to={isAdmin() ? '/admin' : '/dashboard'}
                                className="flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-white transition-all hover:translate-y-[-1px]"
                            >
                                <LayoutDashboard size={18} />
                                <span>Dashboard</span>
                            </Link>

                            <div className="h-6 w-px bg-white/10 mx-2"></div>

                            <div className="flex items-center gap-4">
                                <div className="hidden sm:flex flex-col items-end">
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                                        {user.role === 'ADMIN' ? 'Administrator' : 'Student'}
                                    </span>
                                    <span className="text-sm font-medium text-white/90">{user.email}</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                    <User size={20} className="text-brand-primary" />
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="p-2.5 rounded-xl bg-white/5 hover:bg-brand-accent/20 text-text-secondary hover:text-brand-accent border border-white/10 hover:border-brand-accent/50 transition-all group"
                                    title="Logout"
                                >
                                    <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link
                                to="/login"
                                className="px-5 py-2.5 text-sm font-bold text-text-secondary hover:text-white transition-colors"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="px-6 py-2.5 bg-white text-bg-dark text-sm font-bold rounded-xl hover:bg-gray-200 transition-all hover:scale-105 active:scale-95"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
