import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examRoomAPI, questionAPI } from '../services/api';
import { Plus, Trash2, Save, AlertCircle } from 'lucide-react';

const CreateExam = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [examData, setExamData] = useState({
        title: '',
        description: '',
        duration_minutes: 60,
        start_time: '',
        end_time: '',
    });

    const [questions, setQuestions] = useState([
        {
            question_text: '',
            marks: 1,
            order_index: 0,
            options: [
                { option_text: '', is_correct: false },
                { option_text: '', is_correct: false },
            ],
        },
    ]);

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
            // Uncheck other options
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

    const removeQuestion = (index) => {
        if (questions.length === 1) {
            alert('You must have at least one question');
            return;
        }
        setQuestions(questions.filter((_, i) => i !== index));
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

        setLoading(true);

        try {
            // Calculate total marks from all questions
            const total_marks = questions.reduce((sum, q) => sum + (q.marks || 0), 0);

            // Create exam room with total_marks
            const examPayload = {
                ...examData,
                total_marks,
                is_published: false,
            };

            const examResponse = await examRoomAPI.create(examPayload);
            const examId = examResponse.data.id;

            // Create questions
            for (const question of questions) {
                await questionAPI.create(examId, question);
            }

            alert('Exam created successfully!');
            navigate('/admin');
        } catch (error) {
            console.error('Error creating exam:', error);
            const errorMessage = error.response?.data?.detail
                ? (Array.isArray(error.response.data.detail)
                    ? error.response.data.detail.map(e => e.msg).join(', ')
                    : error.response.data.detail)
                : 'Failed to create exam';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-exam-page">
            <div className="container">
                <div className="page-header fade-in">
                    <h1>Create New Exam</h1>
                    <p>Fill in the details below to create a new exam</p>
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
                                    <h3>Question {qIndex + 1}</h3>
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
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            <Save size={18} />
                            {loading ? 'Creating...' : 'Create Exam'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateExam;
