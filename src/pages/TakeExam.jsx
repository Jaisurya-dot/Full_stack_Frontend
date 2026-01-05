import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examRoomAPI, submissionAPI } from '../services/api';
import { Clock, CheckCircle, AlertCircle, Send } from 'lucide-react';

const TakeExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        startExam();
    }, [examId]);

    useEffect(() => {
        if (timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining]);

    const startExam = async () => {
        try {
            const response = await submissionAPI.start(parseInt(examId));
            const data = response.data;

            setSubmission({ id: data.submission_id });
            setQuestions(data.questions);
            setTimeRemaining(data.duration_minutes * 60);

            // Fetch exam details
            const examRes = await examRoomAPI.getById(examId);
            setExam(examRes.data);
        } catch (error) {
            console.error('Error starting exam:', error);
            alert(error.response?.data?.detail || 'Failed to start exam');
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerChange = async (questionId, optionId) => {
        setAnswers({
            ...answers,
            [questionId]: optionId,
        });

        // Auto-save answer
        try {
            await submissionAPI.saveAnswer(submission.id, {
                question_id: questionId,
                selected_option_id: optionId,
            });
        } catch (error) {
            console.error('Error saving answer:', error);
        }
    };

    const handleSubmit = async () => {
        if (!window.confirm('Are you sure you want to submit your exam?')) {
            return;
        }

        setSubmitting(true);
        try {
            const response = await submissionAPI.submit(submission.id);
            navigate('/results', { state: { results: response.data } });
        } catch (error) {
            console.error('Error submitting exam:', error);
            alert('Failed to submit exam');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAutoSubmit = async () => {
        try {
            const response = await submissionAPI.submit(submission.id);
            alert('Time is up! Your exam has been automatically submitted.');
            navigate('/results', { state: { results: response.data } });
        } catch (error) {
            console.error('Error auto-submitting exam:', error);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getAnsweredCount = () => {
        return Object.keys(answers).length;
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
        <div className="exam-page">
            <div className="exam-header">
                <div className="container">
                    <div className="exam-header-content">
                        <div>
                            <h2>{exam?.title}</h2>
                            <p>{getAnsweredCount()} of {questions.length} questions answered</p>
                        </div>
                        <div className="exam-timer">
                            <Clock size={24} />
                            <span className={timeRemaining < 300 ? 'timer-warning' : ''}>
                                {formatTime(timeRemaining)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="exam-content">
                <div className="container">
                    <div className="questions-container">
                        {questions.map((question, index) => (
                            <div key={question.id} className="question-card card fade-in">
                                <div className="question-header">
                                    <span className="question-number">Question {index + 1}</span>
                                    <span className="question-marks">{question.marks} marks</span>
                                </div>

                                <h3 className="question-text">{question.question_text}</h3>

                                <div className="options-list">
                                    {question.options.map((option) => (
                                        <label
                                            key={option.id}
                                            className={`option-item ${answers[question.id] === option.id ? 'option-selected' : ''
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name={`question-${question.id}`}
                                                value={option.id}
                                                checked={answers[question.id] === option.id}
                                                onChange={() => handleAnswerChange(question.id, option.id)}
                                            />
                                            <span className="option-text">{option.option_text}</span>
                                            {answers[question.id] === option.id && (
                                                <CheckCircle size={20} className="option-check" />
                                            )}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="exam-actions">
                        {getAnsweredCount() < questions.length && (
                            <div className="warning-message">
                                <AlertCircle size={18} />
                                <span>You have {questions.length - getAnsweredCount()} unanswered questions</span>
                            </div>
                        )}

                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            <Send size={20} />
                            {submitting ? 'Submitting...' : 'Submit Exam'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TakeExam;
