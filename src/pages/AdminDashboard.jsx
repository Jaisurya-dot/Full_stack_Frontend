import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examRoomAPI } from '../services/api';
import { Plus, Edit, Trash2, Eye, Users, BookOpen, Calendar, Clock } from 'lucide-react';

const AdminDashboard = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const response = await examRoomAPI.getMyExams();
            setExams(response.data);
        } catch (error) {
            console.error('Error fetching exams:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (examId) => {
        if (!window.confirm('Are you sure you want to delete this exam?')) {
            return;
        }

        try {
            await examRoomAPI.delete(examId);
            setExams(exams.filter((exam) => exam.id !== examId));
        } catch (error) {
            console.error('Error deleting exam:', error);
            alert('Failed to delete exam');
        }
    };

    const handlePublish = async (examId) => {
        try {
            await examRoomAPI.publish(examId);
            setExams(
                exams.map((exam) =>
                    exam.id === examId ? { ...exam, is_published: true } : exam
                )
            );
        } catch (error) {
            console.error('Error publishing exam:', error);
            alert('Failed to publish exam');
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

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <div className="container">
                <div className="dashboard-header fade-in">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage your exams and track student performance</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => navigate('/admin/create-exam')}>
                        <Plus size={20} />
                        Create New Exam
                    </button>
                </div>

                <div className="admin-stats">
                    <div className="stat-card card">
                        <BookOpen size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">{exams.length}</div>
                            <div className="stat-label">Total Exams</div>
                        </div>
                    </div>
                    <div className="stat-card card">
                        <Eye size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">
                                {exams.filter((e) => e.is_published).length}
                            </div>
                            <div className="stat-label">Published</div>
                        </div>
                    </div>
                    <div className="stat-card card">
                        <Users size={28} className="stat-icon" />
                        <div>
                            <div className="stat-value">0</div>
                            <div className="stat-label">Total Submissions</div>
                        </div>
                    </div>
                </div>

                <div className="exams-section">
                    <h2>Your Exams</h2>

                    {exams.length === 0 ? (
                        <div className="empty-state card">
                            <BookOpen size={48} />
                            <h3>No Exams Created</h3>
                            <p>Create your first exam to get started</p>
                            <button className="btn btn-primary mt-lg" onClick={() => navigate('/admin/create-exam')}>
                                <Plus size={20} />
                                Create Exam
                            </button>
                        </div>
                    ) : (
                        <div className="admin-exams-grid">
                            {exams.map((exam) => (
                                <div key={exam.id} className="admin-exam-card card">
                                    <div className="exam-card-header">
                                        <h3>{exam.title}</h3>
                                        <span className={`badge ${exam.is_published ? 'badge-success' : 'badge-warning'}`}>
                                            {exam.is_published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>

                                    <p className="exam-description">{exam.description}</p>

                                    <div className="exam-meta">
                                        <div className="meta-item">
                                            <Clock size={16} />
                                            <span>{exam.duration_minutes} min</span>
                                        </div>
                                        <div className="meta-item">
                                            <Calendar size={16} />
                                            <span>{formatDate(exam.start_time)}</span>
                                        </div>
                                    </div>

                                    <div className="exam-actions">
                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => navigate(`/admin/exam/${exam.id}`)}
                                        >
                                            <Edit size={16} />
                                            Edit
                                        </button>

                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => navigate(`/admin/submissions/${exam.id}`)}
                                        >
                                            <Users size={16} />
                                            Submissions
                                        </button>

                                        {!exam.is_published && (
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => handlePublish(exam.id)}
                                            >
                                                <Eye size={16} />
                                                Publish
                                            </button>
                                        )}

                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(exam.id)}
                                        >
                                            <Trash2 size={16} />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
