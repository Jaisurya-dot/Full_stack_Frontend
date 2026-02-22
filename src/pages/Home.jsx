import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Award, Users, TrendingUp, ArrowRight } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();

    const features = [
        {
            title: "Smart Creation",
            description: "Build adaptive, high-quality assessments in minutes with our intuitive interface.",
            icon: <BookOpen size={32} />,
            color: "from-blue-500 to-indigo-600",
            border: "hover:border-blue-500/50"
        },
        {
            title: "Instant Insights",
            description: "Receive real-time feedback and comprehensive analytics on performance.",
            icon: <Award size={32} />,
            color: "from-purple-500 to-pink-600",
            border: "hover:border-purple-500/50"
        },
        {
            title: "Proctoring Plus",
            description: "Advanced security features to ensure academic integrity and fairness.",
            icon: <Users size={32} />,
            color: "from-orange-500 to-red-600",
            border: "hover:border-orange-500/50"
        },
        {
            title: "Growth Metrics",
            description: "Visualize progress over time with our powerful trend analysis tools.",
            icon: <TrendingUp size={32} />,
            color: "from-emerald-500 to-teal-600",
            border: "hover:border-emerald-500/50"
        }
    ];

    return (
        <div className="min-h-screen bg-mesh selection:bg-brand-primary/30">
            {/* Hero Section */}
            <div className="relative pt-32 pb-20 overflow-hidden text-center lg:text-left">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="animate-fade-in space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border-white/10">
                            <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse"></span>
                            <span className="text-xs font-bold uppercase tracking-widest text-brand-primary">LMS Reimagined</span>
                        </div>

                        <h1 className="text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
                            The Future of <br />
                            <span className="gradient-text">Assessments</span>
                        </h1>

                        <p className="text-xl text-text-secondary max-w-xl leading-relaxed text-balance">
                            Empowering educators and students with the most advanced,
                            beautifully designed quiz management platform in the market.
                        </p>

                        <div className="flex flex-wrap items-center gap-6 pt-4 justify-center lg:justify-start">
                            {user ? (
                                <Link
                                    to={user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                                    className="px-8 py-4 bg-white text-bg-dark font-bold rounded-2xl hover:bg-gray-200 transition-all hover:scale-105 shadow-2xl shadow-blue-500/10 flex items-center gap-2 group"
                                >
                                    Open Dashboard
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/register"
                                        className="px-8 py-4 bg-white text-bg-dark font-bold rounded-2xl hover:bg-gray-200 transition-all hover:scale-105 shadow-2xl shadow-blue-500/10 flex items-center gap-2 group"
                                    >
                                        Start Creating
                                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="px-8 py-4 glass-card border-white/10 text-white font-bold rounded-2xl hover:bg-white/5 transition-all text-sm"
                                    >
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Decorative Elements */}
                    <div className="relative animate-float hidden lg:block">
                        <div className="absolute inset-0 bg-brand-primary/20 blur-[100px] rounded-full"></div>
                        <div className="glass-card rounded-[2.5rem] border border-white/10 p-4 relative overflow-hidden group">
                            <div className="bg-bg-dark rounded-[2rem] h-[500px] overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/10 to-transparent"></div>
                                <div className="p-8 space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-brand-primary/20 flex items-center justify-center">
                                            <Award className="text-brand-primary" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="h-4 w-32 bg-white/10 rounded-full"></div>
                                            <div className="h-3 w-24 bg-white/5 rounded-full"></div>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="h-[2px] w-full bg-white/5"></div>
                                        <div className="h-[2px] w-3/4 bg-white/5"></div>
                                        <div className="h-[2px] w-1/2 bg-white/5"></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 mt-12">
                                        <div className="h-32 rounded-2xl bg-white/5 flex flex-col items-center justify-center gap-2">
                                            <div className="text-3xl font-bold gradient-text">84%</div>
                                            <div className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">Avg. Score</div>
                                        </div>
                                        <div className="h-32 rounded-2xl bg-brand-primary/5 border border-brand-primary/20 flex flex-col items-center justify-center gap-2">
                                            <div className="text-3xl font-bold text-white">12</div>
                                            <div className="text-[10px] text-brand-primary uppercase font-bold tracking-widest">Active Quizzes</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 p-8">
                                    <div className="h-12 w-full glass-card border-white/10 rounded-xl shimmer"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="max-w-7xl mx-auto px-6 py-32">
                <div className="text-center space-y-4 mb-20">
                    <h2 className="text-4xl font-bold tracking-tight">Elegance Meets Intelligence</h2>
                    <p className="text-text-secondary max-w-2xl mx-auto">
                        Designed for the modern educator, our features are as powerful as they are beautiful.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, idx) => (
                        <div key={idx} className={`group p-8 glass-card border-white/5 rounded-3xl transition-all hover:bg-white/[0.03] ${feature.border} hover:-translate-y-2`}>
                            <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-xl`}>
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-3 group-hover:text-brand-primary transition-colors">{feature.title}</h3>
                            <p className="text-text-secondary leading-relaxed text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA Section */}
            <div className="max-w-7xl mx-auto px-6 py-20">
                <div className="glass-card rounded-[3rem] p-12 lg:p-20 text-center relative overflow-hidden group">
                    <div className="absolute inset-0 bg-brand-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 space-y-8">
                        <h2 className="text-4xl lg:text-6xl font-extrabold tracking-tight">
                            Elevate Your <span className="gradient-text">Learning</span> Standard
                        </h2>
                        <p className="text-xl text-text-secondary max-w-2xl mx-auto">
                            Join the ranks of top educational institutions worldwide who trust QuizMaster.
                        </p>
                        <div className="flex justify-center pt-4">
                            {!user && (
                                <Link
                                    to="/register"
                                    className="px-10 py-5 bg-white text-bg-dark font-black rounded-2xl hover:scale-105 transition-all shadow-2xl flex items-center gap-3"
                                >
                                    Get Started for Free
                                    <ArrowRight size={24} />
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <footer className="py-20 text-center text-text-secondary border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-center gap-2 mb-8 select-none">
                        <div className="w-6 h-6 gradient-bg rounded-lg"></div>
                        <span className="font-bold text-white tracking-widest uppercase text-sm">QuizMaster v2.0</span>
                    </div>
                    <p className="text-xs font-medium tracking-widest uppercase">&copy; 2026 QuizMaster. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
