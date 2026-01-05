import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Award, Users, TrendingUp, ArrowRight } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="home-page">
            <div className="hero-section">
                <div className="container">
                    <div className="hero-content fade-in">
                        <h1 className="hero-title">
                            Master Your Knowledge with
                            <span className="gradient-text"> QuizMaster</span>
                        </h1>
                        <p className="hero-description">
                            The ultimate platform for creating, taking, and managing online exams.
                            Perfect for educators and students alike.
                        </p>
                        <div className="hero-actions">
                            {user ? (
                                <Link
                                    to={user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                                    className="btn btn-primary btn-lg"
                                >
                                    Go to Dashboard
                                    <ArrowRight size={20} />
                                </Link>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">
                                        Get Started
                                        <ArrowRight size={20} />
                                    </Link>
                                    <Link to="/login" className="btn btn-outline btn-lg">
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="features-section">
                <div className="container">
                    <h2 className="section-title">Why Choose QuizMaster?</h2>
                    <div className="features-grid">
                        <div className="feature-card card fade-in">
                            <div className="feature-icon">
                                <BookOpen size={32} />
                            </div>
                            <h3>Easy Exam Creation</h3>
                            <p>Create comprehensive exams with multiple choice questions in minutes</p>
                        </div>

                        <div className="feature-card card fade-in">
                            <div className="feature-icon">
                                <Award size={32} />
                            </div>
                            <h3>Instant Results</h3>
                            <p>Get immediate feedback with detailed performance analytics</p>
                        </div>

                        <div className="feature-card card fade-in">
                            <div className="feature-icon">
                                <Users size={32} />
                            </div>
                            <h3>Student Management</h3>
                            <p>Track student progress and performance across all exams</p>
                        </div>

                        <div className="feature-card card fade-in">
                            <div className="feature-icon">
                                <TrendingUp size={32} />
                            </div>
                            <h3>Performance Tracking</h3>
                            <p>Monitor improvement over time with comprehensive history</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="cta-section">
                <div className="container">
                    <div className="cta-content card-glass">
                        <h2>Ready to Get Started?</h2>
                        <p>Join thousands of educators and students using QuizMaster</p>
                        {!user && (
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Create Free Account
                                <ArrowRight size={20} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
