import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examRoomAPI, submissionAPI } from '../services/api';
import { Clock, Calendar, BookOpen, Trophy, Play, History } from 'lucide-react';

const StudentDashboard = () => {
    const [exams, setExams] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('available');
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [examsRes, historyRes] = await Promise.all([
                examRoomAPI.getAll(true),
                submissionAPI.getMyHistory(),
            ]);
            setExams(examsRes.data);
            setHistory(historyRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStartExam = (examId) => {
        navigate(`/exam/${examId}`);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const isExamActive = (exam) => {
        const now = new Date();
        const start = new Date(exam.start_time);
        const end = new Date(exam.end_time);
        return now >= start && now <= end;
    };

    const getExamStatus = (exam) => {
        const now = new Date();
        const start = new Date(exam.start_time);
        const end = new Date(exam.end_time);

        if (now < start) return { text: 'Upcoming', class: 'badge-warning' };
        if (now > end) return { text: 'Ended', class: 'badge-danger' };
        return { text: 'Active', class: 'badge-success' };
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="container">
                <div className="dashboard-header fade-in">
                    <div>
                        <h1>Student Dashboard</h1>
                        <p>Welcome back! Ready to test your knowledge?</p>
                    </div>
                    <div className="dashboard-stats">
                        <div className="stat-card card">
                            <BookOpen size={24} className="stat-icon" />
                            <div>
                                <div className="stat-value">{exams.length}</div>
                                <div className="stat-label">Available Exams</div>
                            </div>
                        </div>
                        <div className="stat-card card">
                            <Trophy size={24} className="stat-icon" />
                            <div>
                                <div className="stat-value">{history.length}</div>
                                <div className="stat-label">Completed</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dashboard-tabs">
                    <button
                        className={`tab ${activeTab === 'available' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('available')}
                    >
                        <BookOpen size={18} />
                        Available Exams
                    </button>
                    <button
                        className={`tab ${activeTab === 'history' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('history')}
                    >
                        <History size={18} />
                        My History
                    </button>
                </div>

                {activeTab === 'available' && (
                    <div className="exams-grid fade-in">
                        {exams.length === 0 ? (
                            <div className="empty-state card">
                                <BookOpen size={48} />
                                <h3>No Exams Available</h3>
                                <p>Check back later for new exams</p>
                            </div>
                        ) : (
                            exams.map((exam) => {
                                const status = getExamStatus(exam);
                                const active = isExamActive(exam);

                                return (
                                    <div key={exam.id} className="exam-card card">
                                        <div className="exam-card-header">
                                            <h3>{exam.title}</h3>
                                            <span className={`badge ${status.class}`}>{status.text}</span>
                                        </div>

                                        <p className="exam-description">{exam.description}</p>

                                        <div className="exam-meta">
                                            <div className="meta-item">
                                                <Clock size={16} />
                                                <span>{exam.duration_minutes} minutes</span>
                                            </div>
                                            <div className="meta-item">
                                                <Calendar size={16} />
                                                <span>{formatDate(exam.start_time)}</span>
                                            </div>
                                        </div>

                                        <button
                                            className={`btn ${active ? 'btn-primary' : 'btn-ghost'} w-full`}
                                            onClick={() => handleStartExam(exam.id)}
                                            disabled={!active}
                                        >
                                            <Play size={16} />
                                            {active ? 'Start Exam' : status.text === 'Upcoming' ? 'Not Started' : 'Exam Ended'}
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="history-container fade-in">
                        {history.length === 0 ? (
                            <div className="empty-state card">
                                <History size={48} />
                                <h3>No Exam History</h3>
                                <p>You haven't taken any exams yet</p>
                            </div>
                        ) : (
                            <div className="history-list">
                                {history.map((submission) => (
                                    <div key={submission.id} className="history-item card">
                                        <div className="history-header">
                                            <div>
                                                <h4>{submission.exam_room_title}</h4>
                                                <p className="history-date">{formatDate(submission.started_at)}</p>
                                            </div>
                                            <div className="history-score">
                                                <Trophy size={20} />
                                                <span className="score-value">{submission.total_score || 0}</span>
                                            </div>
                                        </div>

                                        <div className="history-meta">
                                            <span className={`badge ${submission.status === 'SUBMITTED' ? 'badge-success' :
                                                    submission.status === 'AUTO_SUBMITTED' ? 'badge-warning' :
                                                        'badge-primary'
                                                }`}>
                                                {submission.status}
                                            </span>
                                            {submission.time_taken_seconds && (
                                                <span className="time-taken">
                                                    <Clock size={14} />
                                                    {Math.floor(submission.time_taken_seconds / 60)} min
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
