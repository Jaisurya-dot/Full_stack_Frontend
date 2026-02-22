import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examRoomAPI, questionAPI } from '../services/api';
import { Plus, Trash2, Save } from 'lucide-react';

const CreateExam = () => {
    const navigate = useNavigate();
    const [exam, setExam] = useState({
        title: '',
        description: '',
        start_time: '',
        end_time: '',
        duration_minutes: 60,
    });
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);

    const addQuestion = () => {
        setQuestions([...questions, {
            question_text: '',
            marks: 1,
            order_index: questions.length,
            options: [
                { option_text: '', is_correct: false },
                { option_text: '', is_correct: false },
            ]
        }]);
    };

    const removeQuestion = (idx) => {
        setQuestions(questions.filter((_, i) => i !== idx));
    };

    const updateQuestion = (idx, field, value) => {
        const updated = [...questions];
        updated[idx][field] = value;
        setQuestions(updated);
    };

    const addOption = (qIdx) => {
        const updated = [...questions];
        updated[qIdx].options.push({ option_text: '', is_correct: false });
        setQuestions(updated);
    };

    const removeOption = (qIdx, oIdx) => {
        const updated = [...questions];
        updated[qIdx].options = updated[qIdx].options.filter((_, i) => i !== oIdx);
        setQuestions(updated);
    };

    const updateOption = (qIdx, oIdx, field, value) => {
        const updated = [...questions];
        if (field === 'is_correct' && value) {
            updated[qIdx].options.forEach((opt, i) => {
                opt.is_correct = i === oIdx;
            });
        } else {
            updated[qIdx].options[oIdx][field] = value;
        }
        setQuestions(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (questions.length === 0) {
            alert('Please add at least one question');
            return;
        }

        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            if (!q.question_text.trim()) {
                alert(`Question ${i + 1} text is required`);
                return;
            }
            if (q.options.length < 2) {
                alert(`Question ${i + 1} must have at least 2 options`);
                return;
            }
            if (!q.options.some(o => o.is_correct)) {
                alert(`Question ${i + 1} must have a correct answer`);
                return;
            }
        }

        setLoading(true);
        try {
            const examRes = await examRoomAPI.create(exam);
            const examId = examRes.data.id;

            for (const question of questions) {
                await questionAPI.create({
                    exam_room_id: examId,
                    ...question
                });
            }

            alert('Exam created successfully!');
            navigate('/admin');
        } catch (error) {
            console.error('Error creating exam:', error);
            alert('Error creating exam. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Exam</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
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
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={exam.description}
                                    onChange={(e) => setExam({ ...exam, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    rows="3"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                                <input
                                    type="datetime-local"
                                    value={exam.start_time}
                                    onChange={(e) => setExam({ ...exam, start_time: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                                <input
                                    type="datetime-local"
                                    value={exam.end_time}
                                    onChange={(e) => setExam({ ...exam, end_time: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                                <input
                                    type="number"
                                    value={exam.duration_minutes}
                                    onChange={(e) => setExam({ ...exam, duration_minutes: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                    min="1"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Questions */}
                    <div className="space-y-4">
                        {questions.map((q, qIdx) => (
                            <div key={qIdx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">Question {qIdx + 1}</h3>
                                    <button
                                        type="button"
                                        onClick={() => removeQuestion(qIdx)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Question Text</label>
                                        <textarea
                                            value={q.question_text}
                                            onChange={(e) => updateQuestion(qIdx, 'question_text', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            rows="2"
                                            required
                                        />
                                    </div>

                                    <div className="w-32">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Marks</label>
                                        <input
                                            type="number"
                                            value={q.marks}
                                            onChange={(e) => updateQuestion(qIdx, 'marks', parseInt(e.target.value))}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            min="1"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                                        <div className="space-y-2">
                                            {q.options.map((opt, oIdx) => (
                                                <div key={oIdx} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        checked={opt.is_correct}
                                                        onChange={() => updateOption(qIdx, oIdx, 'is_correct', true)}
                                                        className="w-5 h-5 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt.option_text}
                                                        onChange={(e) => updateOption(qIdx, oIdx, 'option_text', e.target.value)}
                                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                        placeholder="Option text"
                                                        required
                                                    />
                                                    {q.options.length > 2 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeOption(qIdx, oIdx)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => addOption(qIdx)}
                                            className="mt-2 px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            + Add Option
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={addQuestion}
                        className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Add Question
                    </button>

                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/admin')}
                            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save size={20} />
                            {loading ? 'Creating...' : 'Create Exam'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateExam;
