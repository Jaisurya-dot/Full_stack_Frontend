import { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

const ExamTimer = ({ durationMinutes, onTimeExpired }) => {
    const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
    const [showWarning, setShowWarning] = useState(false);
    const [warningMessage, setWarningMessage] = useState('');

    useEffect(() => {
        if (timeLeft <= 0) {
            onTimeExpired();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                const newTime = prev - 1;

                // Show warnings at specific times
                if (newTime === 600) {
                    setWarningMessage('10 minutes remaining!');
                    setShowWarning(true);
                    setTimeout(() => setShowWarning(false), 3000);
                } else if (newTime === 300) {
                    setWarningMessage('5 minutes remaining!');
                    setShowWarning(true);
                    setTimeout(() => setShowWarning(false), 3000);
                } else if (newTime === 60) {
                    setWarningMessage('1 minute remaining!');
                    setShowWarning(true);
                    setTimeout(() => setShowWarning(false), 3000);
                }

                if (newTime <= 0) {
                    clearInterval(timer);
                    return 0;
                }

                return newTime;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onTimeExpired]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getTimerColor = () => {
        const minutes = Math.floor(timeLeft / 60);
        if (minutes >= 10) return 'text-blue-500';
        if (minutes >= 5) return 'text-yellow-500';
        if (minutes >= 1) return 'text-orange-500';
        return 'text-red-500 animate-pulse';
    };

    const getBackgroundColor = () => {
        const minutes = Math.floor(timeLeft / 60);
        if (minutes >= 10) return 'bg-blue-500/10';
        if (minutes >= 5) return 'bg-yellow-500/10';
        if (minutes >= 1) return 'bg-orange-500/10';
        return 'bg-red-500/20';
    };

    return (
        <>
            <div className={`fixed top-20 right-6 z-40 flex items-center gap-2 px-4 py-3 ${getBackgroundColor()} backdrop-blur-sm rounded-lg border-2 ${getTimerColor().replace('text-', 'border-')}`}>
                <Clock size={20} className={getTimerColor()} />
                <span className={`text-xl font-bold ${getTimerColor()}`}>
                    {formatTime(timeLeft)}
                </span>
            </div>

            {showWarning && (
                <div className="fixed top-32 right-6 z-50 animate-fade-in">
                    <div className="flex items-center gap-2 px-4 py-3 bg-yellow-500/90 backdrop-blur-sm rounded-lg shadow-lg border-2 border-yellow-600 text-white">
                        <AlertTriangle size={20} />
                        <span className="font-semibold">{warningMessage}</span>
                    </div>
                </div>
            )}
        </>
    );
};

export default ExamTimer;
