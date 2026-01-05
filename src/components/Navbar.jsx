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
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <Link to="/" className="navbar-brand">
                        <BookOpen size={28} />
                        <span>QuizMaster</span>
                    </Link>

                    <div className="navbar-menu">
                        {user ? (
                            <>
                                <Link to={isAdmin() ? '/admin' : '/dashboard'} className="nav-link">
                                    <LayoutDashboard size={18} />
                                    Dashboard
                                </Link>
                                <div className="nav-user">
                                    <div className="user-info">
                                        <User size={18} />
                                        <span>{user.email}</span>
                                        <span className={`badge ${isAdmin() ? 'badge-primary' : 'badge-success'}`}>
                                            {user.role}
                                        </span>
                                    </div>
                                    <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-ghost btn-sm">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary btn-sm">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
