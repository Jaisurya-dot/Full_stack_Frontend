import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examRoomAPI, submissionAPI } from '../services/api';
import { ArrowLeft, Trophy, Clock, Calendar, User } from 'lucide-react';

const ViewSubmissions = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [examId]);

    const fetchData = async () => {
        try {
            const [examRes, submissionsRes] = await Promise.all([
                examRoomAPI.getById(examId),
                submissionAPI.getExamRoomSubmissions(examId),
            ]);
            setExam(examRes.data);
            setSubmissions(submissionsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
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

    const getAverageScore = () => {
        if (submissions.length === 0) return 0;
        const total = submissions.reduce((sum, sub) => sum + (sub.total_score || 0), 0);
        return (total / submissions.length).toFixed(1);
    };

    const getCompletionRate = () => {
        if (submissions.length === 0) return 0;
        const completed = submissions.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED').length;
        return ((completed / submissions.length) * 100).toFixed(0);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading submissions...</p>
            </div>
        );
    }

    return (
        <div className="view-submissions-page">
            <div className="container">
                <div className="page-header fade-in">
                    <button className="btn btn-ghost" onClick={() => navigate('/admin')}>
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    <h1>{exam?.title}</h1>
                    <p>View all student submissions</p>
                </div>

                <div className="submissions-stats">
                    <div className="stat-card card">
                        <User size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">{submissions.length}</div>
                            <div className="stat-label">Total Submissions</div>
                        </div>
                    </div>
                    <div className="stat-card card">
                        <Trophy size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">{getAverageScore()}</div>
                            <div className="stat-label">Average Score</div>
                        </div>
                    </div>
                    <div className="stat-card card">
                        <Clock size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">{getCompletionRate()}%</div>
                            <div className="stat-label">Completion Rate</div>
                        </div>
                    </div>
                </div>

                <div className="submissions-section">
                    <h2>Submissions</h2>

                    {submissions.length === 0 ? (
                        <div className="empty-state card">
                            <User size={48} />
                            <h3>No Submissions Yet</h3>
                            <p>Students haven't taken this exam yet</p>
                        </div>
                    ) : (
                        <div className="submissions-table card">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Student ID</th>
                                        <th>Started At</th>
                                        <th>Submitted At</th>
                                        <th>Time Taken</th>
                                        <th>Score</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.map((submission) => (
                                        <tr key={submission.id}>
                                            <td>#{submission.id}</td>
                                            <td>
                                                <div className="table-cell-with-icon">
                                                    <Calendar size={14} />
                                                    {formatDate(submission.started_at)}
                                                </div>
                                            </td>
                                            <td>
                                                {submission.submitted_at ? (
                                                    <div className="table-cell-with-icon">
                                                        <Calendar size={14} />
                                                        {formatDate(submission.submitted_at)}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                            <td>
                                                {submission.time_taken_seconds ? (
                                                    <div className="table-cell-with-icon">
                                                        <Clock size={14} />
                                                        {Math.floor(submission.time_taken_seconds / 60)} min
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="score-badge">
                                                    <Trophy size={14} />
                                                    {submission.total_score || 0}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge ${submission.status === 'SUBMITTED' ? 'badge-success' :
                                                        submission.status === 'AUTO_SUBMITTED' ? 'badge-warning' :
                                                            'badge-primary'
                                                    }`}>
                                                    {submission.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewSubmissions;
