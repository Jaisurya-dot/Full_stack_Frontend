import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examRoomAPI, questionAPI } from '../services/api';
import { Plus, Trash2, Save, Eye, EyeOff } from 'lucide-react';

const EditExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchExam();
    }, [examId]);

    const fetchExam = async () => {
        try {
            const res = await examRoomAPI.getById(examId);
            setExam(res.data);
            setQuestions(res.data.questions || []);
        } catch (error) {
            console.error('Error fetching exam:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePublishToggle = async () => {
        try {
            await examRoomAPI.publish(examId);
            setExam({ ...exam, is_published: !exam.is_published });
            alert(`Exam ${!exam.is_published ? 'published' : 'unpublished'} successfully`);
        } catch (error) {
            console.error('Error toggling publish:', error);
            alert('Error updating exam status');
        }
    };

    const handleDelete = async (questionId) => {
        if (!window.confirm('Delete this question?')) return;

        try {
            await questionAPI.delete(questionId);
            setQuestions(questions.filter(q => q.id !== questionId));
        } catch (error) {
            console.error('Error deleting question:', error);
            alert('Error deleting question');
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await examRoomAPI.update(examId, {
                title: exam.title,
                description: exam.description,
                start_time: exam.start_time,
                end_time: exam.end_time,
                duration_minutes: exam.duration_minutes,
            });

            alert('Exam updated successfully!');
            navigate('/admin');
        } catch (error) {
            console.error('Error saving exam:', error);
            alert('Error saving exam');
        } finally {
            setSaving(false);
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
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Edit Exam</h1>
                    <button
                        onClick={handlePublishToggle}
                        className={`inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-lg transition-colors ${exam.is_published
                                ? 'bg-gray-600 text-white hover:bg-gray-700'
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                    >
                        {exam.is_published ? <EyeOff size={20} /> : <Eye size={20} />}
                        {exam.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Exam Details */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Exam Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                                <input
                                    type="text"
                                    value={exam.title}
                                    onChange={(e) => setExam({ ...exam, title: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={exam.description || ''}
                                    onChange={(e) => setExam({ ...exam, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    rows="3"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                                <input
                                    type="number"
                                    value={exam.duration_minutes}
                                    onChange={(e) => setExam({ ...exam, duration_minutes: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    min="1"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Questions */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Questions ({questions.length})</h2>
                        <div className="space-y-4">
                            {questions.map((q, idx) => (
                                <div key={q.id} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-semibold text-gray-900">Question {idx + 1}</h3>
                                        <button
                                            onClick={() => handleDelete(q.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <p className="text-gray-800 mb-2">{q.question_text}</p>
                                    <div className="space-y-1">
                                        {q.options.map((opt, oIdx) => (
                                            <div key={opt.id} className={`p-2 rounded ${opt.is_correct ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                                                <span className="text-sm text-gray-900">
                                                    {opt.is_correct && '✓ '}{opt.option_text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => navigate('/admin')}
                            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                        >
                            <Save size={20} />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditExam;
