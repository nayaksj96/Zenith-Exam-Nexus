import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import apiService from '../../services/apiService';

const CorrectIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const IncorrectIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-danger" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" /></svg>;

const getGradeFromPercentage = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
};

export const GradeModal = ({ submission, exam, onClose, onSave }) => {
    const totalMarks = exam.questions.reduce((sum, question) => sum + (question.marks || 1), 0);
    const [score, setScore] = useState(submission.score ?? 0);
    const [grade, setGrade] = useState(submission.grade || getGradeFromPercentage(submission.percentage || 0));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Auto-update the letter grade from the entered marks.
    useEffect(() => {
        const numericScore = Number(score);
        if (Number.isNaN(numericScore)) return;

        const percentage = totalMarks > 0 ? Math.round((numericScore / totalMarks) * 100) : 0;
        setGrade(getGradeFromPercentage(percentage));
    }, [score, totalMarks]);


    const handleSaveGrade = async () => {
        const numericScore = Number(score);
        if (Number.isNaN(numericScore) || numericScore < 0) {
            setError('Enter a valid score.');
            return;
        }

        if (numericScore > totalMarks) {
            setError(`Score cannot be greater than ${totalMarks}.`);
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            await apiService.gradeSubmission(submission.id, { score: numericScore, grade });
            onSave();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const modal = (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-[9999] flex items-center justify-center p-4 animate-fade-in-up">
            <Card className="w-full max-w-4xl h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-brand-secondary/30">
                    <div>
                        <h2 className="text-2xl font-bold">Grading: <span className="text-accent-cyan">{exam.title}</span></h2>
                        <p className="text-medium-text">Student: {submission.student.name}</p>
                    </div>
                    <button onClick={onClose} type="button" aria-label="Close grading modal" className="rounded-full p-2 text-medium-text transition-colors duration-200 hover:bg-dark-bg hover:text-white">
                        <CloseIcon />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                    {exam.questions.map((q, index) => {
                        const studentAnswer = submission.answers[q._id];
                        const isCorrect = studentAnswer === q.correctAnswer;
                        return (
                            <div key={q._id} className="p-4 rounded-lg bg-dark-surface">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold text-light-text">{index + 1}. {q.text}</p>
                                        <p className="mt-1 text-sm text-medium-text">Marks: {q.marks || 1}</p>
                                    </div>
                                    {isCorrect ? <CorrectIcon /> : <IncorrectIcon />}
                                </div>
                                <p className="text-sm mt-2">Student's Answer: <span className={isCorrect ? 'text-success' : 'text-danger'}>{studentAnswer || 'Not Answered'}</span></p>
                                <p className="text-sm mt-1">Correct Answer: <span className="text-success">{q.correctAnswer}</span></p>
                            </div>
                        )
                    })}
                </div>

                <div className="mt-6 pt-4 border-t border-brand-secondary/30">
                    <h3 className="text-lg font-bold mb-4">Final Grade</h3>
                    <p className="mb-4 text-sm text-medium-text">Score this submission out of {totalMarks} total marks.</p>
                    <div className="flex items-center gap-4">
                        <Input 
                            label="Score" 
                            type="number" 
                            value={score} 
                            onChange={e => setScore(e.target.value)}
                            min="0"
                            max={totalMarks}
                        />
                         <Input 
                            label="Grade (Auto-calculated)" 
                            type="text" 
                            value={grade} 
                            onChange={e => setGrade(e.target.value)}
                            placeholder="e.g., A+, B"
                        />
                    </div>
                     <div className="mt-6 flex justify-end gap-4">
                         {error && <p className="text-danger text-sm self-center">{error}</p>}
                        <Button onClick={onClose} variant="secondary">Cancel</Button>
                        <Button onClick={handleSaveGrade} variant="primary" isLoading={isLoading}>Save Grade</Button>
                    </div>
                </div>

            </Card>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
