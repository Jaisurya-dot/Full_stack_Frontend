import { useState, useEffect } from 'react';
import { submissionAPI } from '../services/api';
import PerformanceChart from '../components/charts/PerformanceChart';
import { Search, TrendingUp, TrendingDown, Minus, Award, Target, FileText } from 'lucide-react';

const StudentAnalytics = () => {
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await submissionAPI.getAllStudentsPerformance();
            setStudents(res.data);
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentAnalytics = async (studentId) => {
        try {
            const res = await submissionAPI.getStudentAnalytics(studentId);
            setAnalytics(res.data);
            setSelectedStudent(students.find(s => s.student_id === studentId));
        } catch (error) {
            console.error('Error fetching student analytics:', error);
        }
    };

    const filteredStudents = students.filter(s =>
        s.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.student_email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getTrendBadge = (trend) => {
        if (trend === 'IMPROVING') {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    <TrendingUp size={14} />
                    Improving
                </span>
            );
        } else if (trend === 'DECLINING') {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                    <TrendingDown size={14} />
                    Declining
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                    <Minus size={14} />
                    Stable
                </span>
            );
        }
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
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Student Analytics</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Student List */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 border-b border-gray-200">
                                <div className="relative">
                                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search students..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            <div className="max-h-[600px] overflow-y-auto">
                                {filteredStudents.map((student) => (
                                    <button
                                        key={student.student_id}
                                        onClick={() => fetchStudentAnalytics(student.student_id)}
                                        className={`w-full p-4 text-left border-b border-gray-200 hover:bg-gray-50 transition-colors ${selectedStudent?.student_id === student.student_id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="font-semibold text-gray-900">{student.student_name}</p>
                                            {getTrendBadge(student.recent_trend)}
                                        </div>
                                        <p className="text-sm text-gray-600 mb-2">{student.student_email}</p>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">{student.total_exams} exams</span>
                                            <span className="font-semibold text-indigo-600">{student.average_score}% avg</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Student Details */}
                    <div className="lg:col-span-2">
                        {analytics ? (
                            <div className="space-y-6">
                                {/* Stats Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-600">Total Exams</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-2">{analytics.total_exams}</p>
                                            </div>
                                            <div className="p-3 bg-blue-100 rounded-lg">
                                                <FileText size={24} className="text-blue-600" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-600">Average Score</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-2">{analytics.average_score}%</p>
                                            </div>
                                            <div className="p-3 bg-purple-100 rounded-lg">
                                                <Target size={24} className="text-purple-600" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-600">Highest Score</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-2">{analytics.highest_score}%</p>
                                            </div>
                                            <div className="p-3 bg-green-100 rounded-lg">
                                                <Award size={24} className="text-green-600" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Charts */}
                                {analytics.monthly_growth && analytics.monthly_growth.length > 0 && (
                                    <PerformanceChart data={analytics.monthly_growth} title="Monthly Growth" />
                                )}

                                {analytics.exam_performance && analytics.exam_performance.length > 0 && (
                                    <PerformanceChart data={analytics.exam_performance} title="Performance by Exam" />
                                )}

                                {/* Recent Exams Table */}
                                {analytics.recent_exams && analytics.recent_exams.length > 0 && (
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                                            <h3 className="font-semibold text-gray-900">Recent Exams</h3>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead className="bg-gray-50 border-b border-gray-200">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {analytics.recent_exams.map((exam) => (
                                                        <tr key={exam.id} className="hover:bg-gray-50">
                                                            <td className="px-6 py-4 font-medium text-gray-900">{exam.exam_title}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-600">{new Date(exam.date).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4"><span className="text-lg font-bold text-indigo-600">{exam.score}%</span></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                                <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                                <p className="text-gray-600">Select a student to view their analytics</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentAnalytics;
