import React, { useState, useEffect, useRef } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export const ExamTaker = ({ exam, onFinish }) => {
    const examId = exam._id || exam.id;

    const getInitialState = () => {
        try {
            const savedProgress = localStorage.getItem(`examProgress_${examId}`);
            if (savedProgress) {
                const { answers, timeLeft } = JSON.parse(savedProgress);
                return {
                    answers: answers || {},
                    timeLeft: timeLeft || exam.durationMinutes * 60
                };
            }
        } catch (error) {
            console.error("Could not load saved exam progress:", error);
        }
        return { answers: {}, timeLeft: exam.durationMinutes * 60 };
    };

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState(getInitialState().answers);
    const [timeLeft, setTimeLeft] = useState(getInitialState().timeLeft);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timerRef = useRef(null);
    
    // Using a ref to hold the latest version of handleSubmit to avoid stale closures in setInterval
    const handleSubmitRef = useRef();

    const clearSavedProgress = () => {
        localStorage.removeItem(`examProgress_${examId}`);
    };

    const handleSubmit = async () => {
        // Prevent multiple submissions
        if (isSubmitting) return;

        clearInterval(timerRef.current);
        setIsSubmitting(true);
        try {
            await apiService.submitExam(examId, answers, (exam.durationMinutes * 60) - timeLeft);
            clearSavedProgress();
            alert('Exam submitted successfully!');
            onFinish();
        } catch (error) {
            console.error('Failed to submit exam:', error);
            alert(`Error: ${error.message}`);
            setIsSubmitting(false); // Allow retry if submission fails
        }
    };
    
    // Keep the ref updated with the latest function on every render
    useEffect(() => {
        handleSubmitRef.current = handleSubmit;
    });

    // Timer effect
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timerRef.current);
                    handleSubmitRef.current(); // Auto-submit when time runs out using the ref
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, []); // Empty dependency array ensures this runs only once on mount

    // Save progress effect
    useEffect(() => {
        try {
            const progress = JSON.stringify({ answers, timeLeft });
            localStorage.setItem(`examProgress_${examId}`, progress);
        } catch (error) {
            console.error("Could not save exam progress:", error);
        }
    }, [answers, timeLeft, examId]);

    const handleAnswerSelect = (questionId, option) => {
        setAnswers(prev => ({ ...prev, [questionId]: option }));
    };

    const currentQuestion = exam.questions[currentQuestionIndex];
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const progressPercentage = ((currentQuestionIndex + 1) / exam.questions.length) * 100;

    return (
        <div className="animate-fade-in-up">
            <Card>
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-brand-secondary/30">
                    <h1 className="text-2xl font-bold text-light-text">{exam.title}</h1>
                    <div className={`font-bold text-xl px-4 py-2 rounded-lg ${timeLeft < 60 ? 'text-danger animate-pulse' : 'text-accent-cyan'}`}>
                       {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
                    </div>
                </div>

                {/* Progress Bar */}
                 <div className="w-full bg-dark-surface rounded-full h-2.5 mb-6">
                    <div className="bg-gradient-to-r from-brand-primary to-accent-cyan h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                </div>

                {currentQuestion && (
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Question {currentQuestionIndex + 1} of {exam.questions.length}</h2>
                        <p className="text-lg text-medium-text mb-6">{currentQuestion.text}</p>
                        
                        <div className="space-y-4">
                            {currentQuestion.options.map((option, index) => (
                                <label key={index} className="flex items-center p-4 bg-dark-surface rounded-lg cursor-pointer hover:bg-dark-card border-2 border-transparent has-[:checked]:border-accent-cyan transition-all">
                                    <input
                                        type="radio"
                                        name={currentQuestion._id}
                                        value={option}
                                        checked={answers[currentQuestion._id] === option}
                                        onChange={() => handleAnswerSelect(currentQuestion._id, option)}
                                        className="h-5 w-5 text-accent-cyan bg-dark-surface border-medium-text focus:ring-accent-cyan"
                                    />
                                    <span className="ml-4 text-light-text text-lg">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}
                
                <div className="flex justify-between mt-8 pt-4 border-t border-brand-secondary/30">
                    <Button 
                        variant="secondary"
                        onClick={() => setCurrentQuestionIndex(i => i - 1)}
                        disabled={currentQuestionIndex === 0}
                    >
                        Previous
                    </Button>
                    {currentQuestionIndex < exam.questions.length - 1 ? (
                         <Button 
                            variant="primary"
                            onClick={() => setCurrentQuestionIndex(i => i + 1)}
                         >
                            Next
                        </Button>
                    ) : (
                         <Button 
                            variant="primary"
                            className="bg-gradient-to-r from-success to-green-500 animate-pulse-glow"
                            onClick={handleSubmit}
                            isLoading={isSubmitting}
                         >
                            Submit Exam
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
};
