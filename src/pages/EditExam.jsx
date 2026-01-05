import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examRoomAPI, questionAPI } from '../services/api';
import { Plus, Trash2, Save, AlertCircle, ArrowLeft } from 'lucide-react';

const EditExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [examData, setExamData] = useState({
        title: '',
        description: '',
        duration_minutes: 60,
        start_time: '',
        end_time: '',
    });

    const [questions, setQuestions] = useState([]);
    const [existingQuestions, setExistingQuestions] = useState([]);

    useEffect(() => {
        fetchExamData();
    }, [examId]);

    const fetchExamData = async () => {
        try {
            const [examRes, questionsRes] = await Promise.all([
                examRoomAPI.getById(examId),
                questionAPI.getByExamRoom(examId),
            ]);

            const exam = examRes.data;
            setExamData({
                title: exam.title,
                description: exam.description,
                duration_minutes: exam.duration_minutes,
                start_time: formatDateTimeLocal(exam.start_time),
                end_time: formatDateTimeLocal(exam.end_time),
            });

            setExistingQuestions(questionsRes.data);
            setQuestions(questionsRes.data.map(q => ({
                id: q.id,
                question_text: q.question_text,
                marks: q.marks,
                order_index: q.order_index,
                options: q.options.map(opt => ({
                    id: opt.id,
                    option_text: opt.option_text,
                    is_correct: opt.is_correct,
                })),
            })));
        } catch (error) {
            console.error('Error fetching exam data:', error);
            setError('Failed to load exam data');
        } finally {
            setLoading(false);
        }
    };

    const formatDateTimeLocal = (dateString) => {
        const date = new Date(dateString);
        const offset = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - offset * 60 * 1000);
        return localDate.toISOString().slice(0, 16);
    };

    const handleExamChange = (e) => {
        setExamData({
            ...examData,
            [e.target.name]: e.target.value,
        });
    };

    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleOptionChange = (qIndex, oIndex, field, value) => {
        const newQuestions = [...questions];

        if (field === 'is_correct' && value) {
            newQuestions[qIndex].options.forEach((opt, i) => {
                opt.is_correct = i === oIndex;
            });
        } else {
            newQuestions[qIndex].options[oIndex][field] = value;
        }

        setQuestions(newQuestions);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                question_text: '',
                marks: 1,
                order_index: questions.length,
                options: [
                    { option_text: '', is_correct: false },
                    { option_text: '', is_correct: false },
                ],
            },
        ]);
    };

    const removeQuestion = async (index) => {
        const question = questions[index];

        if (question.id) {
            // Existing question - delete from backend
            if (!window.confirm('Are you sure you want to delete this question?')) {
                return;
            }

            try {
                await questionAPI.delete(question.id);
                setQuestions(questions.filter((_, i) => i !== index));
            } catch (error) {
                console.error('Error deleting question:', error);
                alert('Failed to delete question');
            }
        } else {
            // New question - just remove from state
            if (questions.length === 1) {
                alert('You must have at least one question');
                return;
            }
            setQuestions(questions.filter((_, i) => i !== index));
        }
    };

    const addOption = (qIndex) => {
        const newQuestions = [...questions];
        if (newQuestions[qIndex].options.length >= 6) {
            alert('Maximum 6 options allowed');
            return;
        }
        newQuestions[qIndex].options.push({ option_text: '', is_correct: false });
        setQuestions(newQuestions);
    };

    const removeOption = (qIndex, oIndex) => {
        const newQuestions = [...questions];
        if (newQuestions[qIndex].options.length <= 2) {
            alert('Minimum 2 options required');
            return;
        }
        newQuestions[qIndex].options.splice(oIndex, 1);
        setQuestions(newQuestions);
    };

    const validateForm = () => {
        if (!examData.title || !examData.description) {
            setError('Please fill in all exam details');
            return false;
        }

        if (!examData.start_time || !examData.end_time) {
            setError('Please set exam start and end times');
            return false;
        }

        if (new Date(examData.end_time) <= new Date(examData.start_time)) {
            setError('End time must be after start time');
            return false;
        }

        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            if (!q.question_text) {
                setError(`Question ${i + 1} is empty`);
                return false;
            }

            const hasCorrect = q.options.some((opt) => opt.is_correct);
            if (!hasCorrect) {
                setError(`Question ${i + 1} must have at least one correct answer`);
                return false;
            }

            for (let j = 0; j < q.options.length; j++) {
                if (!q.options[j].option_text) {
                    setError(`Question ${i + 1}, Option ${j + 1} is empty`);
                    return false;
                }
            }
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validateForm()) {
            return;
        }

        setSaving(true);

        try {
            // Calculate total marks from all questions
            const total_marks = questions.reduce((sum, q) => sum + (q.marks || 0), 0);

            // Update exam details with total_marks
            const examPayload = {
                ...examData,
                total_marks,
            };

            await examRoomAPI.update(examId, examPayload);

            // Handle questions
            for (const question of questions) {
                if (question.id) {
                    // Update existing question
                    await questionAPI.update(question.id, {
                        question_text: question.question_text,
                        marks: question.marks,
                        order_index: question.order_index,
                    });

                    // Update options
                    for (const option of question.options) {
                        if (option.id) {
                            await questionAPI.updateOption(option.id, {
                                option_text: option.option_text,
                                is_correct: option.is_correct,
                            });
                        } else {
                            // New option
                            await questionAPI.createOption(question.id, {
                                option_text: option.option_text,
                                is_correct: option.is_correct,
                            });
                        }
                    }
                } else {
                    // Create new question
                    await questionAPI.create(examId, question);
                }
            }

            alert('Exam updated successfully!');
            navigate('/admin');
        } catch (error) {
            console.error('Error updating exam:', error);
            const errorMessage = error.response?.data?.detail
                ? (Array.isArray(error.response.data.detail)
                    ? error.response.data.detail.map(e => e.msg).join(', ')
                    : error.response.data.detail)
                : 'Failed to update exam';
            setError(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading exam...</p>
            </div>
        );
    }

    return (
        <div className="create-exam-page">
            <div className="container">
                <div className="page-header fade-in">
                    <button className="btn btn-ghost" onClick={() => navigate('/admin')}>
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    <h1>Edit Exam</h1>
                    <p>Update exam details and questions</p>
                </div>

                {error && (
                    <div className="alert alert-error fade-in">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="create-exam-form">
                    <div className="exam-details-section card">
                        <h2>Exam Details</h2>

                        <div className="input-group">
                            <label htmlFor="title">Exam Title *</label>
                            <input
                                id="title"
                                name="title"
                                type="text"
                                className="input"
                                placeholder="e.g., Mathematics Final Exam"
                                value={examData.title}
                                onChange={handleExamChange}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="description">Description *</label>
                            <textarea
                                id="description"
                                name="description"
                                className="input"
                                rows="3"
                                placeholder="Describe what this exam covers..."
                                value={examData.description}
                                onChange={handleExamChange}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="input-group">
                                <label htmlFor="duration_minutes">Duration (minutes) *</label>
                                <input
                                    id="duration_minutes"
                                    name="duration_minutes"
                                    type="number"
                                    className="input"
                                    min="1"
                                    value={examData.duration_minutes}
                                    onChange={handleExamChange}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="start_time">Start Time *</label>
                                <input
                                    id="start_time"
                                    name="start_time"
                                    type="datetime-local"
                                    className="input"
                                    value={examData.start_time}
                                    onChange={handleExamChange}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="end_time">End Time *</label>
                                <input
                                    id="end_time"
                                    name="end_time"
                                    type="datetime-local"
                                    className="input"
                                    value={examData.end_time}
                                    onChange={handleExamChange}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="questions-section">
                        <div className="section-header">
                            <h2>Questions</h2>
                            <button type="button" className="btn btn-secondary" onClick={addQuestion}>
                                <Plus size={18} />
                                Add Question
                            </button>
                        </div>

                        {questions.map((question, qIndex) => (
                            <div key={qIndex} className="question-builder card">
                                <div className="question-header">
                                    <h3>Question {qIndex + 1} {question.id && <span className="badge badge-primary">Existing</span>}</h3>
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        onClick={() => removeQuestion(qIndex)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="input-group">
                                    <label>Question Text *</label>
                                    <textarea
                                        className="input"
                                        rows="2"
                                        placeholder="Enter your question..."
                                        value={question.question_text}
                                        onChange={(e) => handleQuestionChange(qIndex, 'question_text', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="input-group">
                                    <label>Marks</label>
                                    <input
                                        type="number"
                                        className="input"
                                        min="1"
                                        value={question.marks}
                                        onChange={(e) => handleQuestionChange(qIndex, 'marks', parseInt(e.target.value))}
                                        required
                                    />
                                </div>

                                <div className="options-section">
                                    <div className="options-header">
                                        <label>Options *</label>
                                        <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => addOption(qIndex)}
                                        >
                                            <Plus size={14} />
                                            Add Option
                                        </button>
                                    </div>

                                    {question.options.map((option, oIndex) => (
                                        <div key={oIndex} className="option-builder">
                                            <input
                                                type="radio"
                                                name={`correct-${qIndex}`}
                                                checked={option.is_correct}
                                                onChange={(e) => handleOptionChange(qIndex, oIndex, 'is_correct', e.target.checked)}
                                            />
                                            <input
                                                type="text"
                                                className="input"
                                                placeholder={`Option ${oIndex + 1}`}
                                                value={option.option_text}
                                                onChange={(e) => handleOptionChange(qIndex, oIndex, 'option_text', e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => removeOption(qIndex, oIndex)}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <p className="helper-text">Select the radio button for the correct answer</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => navigate('/admin')}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            <Save size={18} />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditExam;
