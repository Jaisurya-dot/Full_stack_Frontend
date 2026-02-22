import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { submissionAPI, examRoomAPI } from '../services/api';
import ScoreDistribution from '../components/charts/ScoreDistribution';
import { Users, Award, TrendingUp, Calendar } from 'lucide-react';

const ViewSubmissions = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [examId]);

    const fetchData = async () => {
        try {
            const [examRes, subsRes, statsRes] = await Promise.all([
                examRoomAPI.getById(examId),
                submissionAPI.getByExamRoom(examId),
                submissionAPI.getExamStats(examId),
            ]);

            setExam(examRes.data);
            setSubmissions(subsRes.data.filter(s => s.status === 'SUBMITTED' || s.status === 'AUTO_SUBMITTED'));
            setStats(statsRes.data);
        } catch (error) {
            console.error('Error fetching submissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreDistribution = () => {
        const ranges = [
            { range: '0-20%', count: 0 },
            { range: '21-40%', count: 0 },
            { range: '41-60%', count: 0 },
            { range: '61-80%', count: 0 },
            { range: '81-100%', count: 0 },
        ];

        submissions.forEach(sub => {
            const score = sub.total_score || 0;
            if (score <= 20) ranges[0].count++;
            else if (score <= 40) ranges[1].count++;
            else if (score <= 60) ranges[2].count++;
            else if (score <= 80) ranges[3].count++;
            else ranges[4].count++;
        });

        return ranges;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <Link to="/admin" className="text-indigo-600 hover:text-indigo-700 mb-2 inline-block">
                        ← Back to Admin Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">{exam?.title}</h1>
                    <p className="text-gray-600 mt-1">Submissions and Analytics</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Submissions</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{submissions.length}</p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-lg">
                                <Users size={24} className="text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Average Score</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.average_score || 0}%</p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-lg">
                                <TrendingUp size={24} className="text-purple-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Highest Score</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.highest_score || 0}%</p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-lg">
                                <Award size={24} className="text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Lowest Score</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.lowest_score || 0}%</p>
                            </div>
                            <div className="p-3 bg-orange-100 rounded-lg">
                                <Award size={24} className="text-orange-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Score Distribution */}
                {submissions.length > 0 && (
                    <div className="mb-8">
                        <ScoreDistribution data={getScoreDistribution()} title="Score Distribution" />
                    </div>
                )}

                {/* Submissions Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900">All Submissions</h2>
                    </div>

                    {submissions.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Taken</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {submissions.map((sub) => (
                                        <tr key={sub.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-gray-900">{sub.student_name || 'Unknown'}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Calendar size={16} />
                                                    {new Date(sub.submitted_at).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-2xl font-bold text-indigo-600">
                                                    {Math.round((sub.total_score / sub.total_marks) * 100)}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {Math.floor((sub.time_taken_seconds || 0) / 60)} mins
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Users size={48} className="mx-auto text-gray-400 mb-4" />
                            <p className="text-gray-600">No submissions yet</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewSubmissions;
