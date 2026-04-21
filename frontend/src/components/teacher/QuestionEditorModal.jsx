import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import apiService from '../../services/apiService';

const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" /></svg>;

export const QuestionEditorModal = ({ exam, onClose, onSave }) => {
    const [questions, setQuestions] = useState(JSON.parse(JSON.stringify(exam.questions || [])));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const newQuestions = [...questions];
        const oldOptionValue = newQuestions[qIndex].options[oIndex];

        // Update the option's text
        newQuestions[qIndex].options[oIndex] = value;

        // If the option that was just edited was the correct answer,
        // update the correct answer to match the new text. This prevents data de-sync.
        if (newQuestions[qIndex].correctAnswer === oldOptionValue) {
            newQuestions[qIndex].correctAnswer = value;
        }

        setQuestions(newQuestions);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            { text: '', options: ['', '', '', ''], correctAnswer: '' },
        ]);
    };
    
    const removeQuestion = (index) => {
        const newQuestions = questions.filter((_, i) => i !== index);
        setQuestions(newQuestions);
    };

    const handleSaveChanges = async () => {
        setIsLoading(true);
        setError('');
        try {
            const examId = exam.id || exam._id;
        const updatedExam = await apiService.updateExamQuestions(examId, questions);
            onSave(updatedExam);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const modal = (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-[9999] flex items-center justify-center p-4 animate-fade-in-up">
            <Card className="w-full max-w-4xl h-[90vh] flex flex-col bg-dark-surface">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-brand-secondary/30">
                    <h2 className="text-2xl font-bold">Edit Questions for <span className="text-accent-cyan">{exam.title}</span></h2>
                    <button onClick={onClose} type="button" aria-label="Close question editor" className="rounded-full p-2 text-medium-text transition-colors duration-200 hover:bg-dark-bg hover:text-white">
                        <CloseIcon />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                    {questions.map((q, qIndex) => (
                        <Card key={qIndex} className="bg-dark-bg">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <label className="text-medium-text text-sm">Question {qIndex + 1}</label>
                                  <Input value={q.text} onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)} placeholder="Question Text" className="mb-3 text-light-text"/>
                                </div>
                                <Button variant="danger" onClick={() => removeQuestion(qIndex)} className="ml-4 mt-6 h-11 w-11 shrink-0 p-0 text-white" title={`Delete question ${qIndex + 1}`}><TrashIcon /></Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {q.options.map((opt, oIndex) => (
                                    <Input key={oIndex} value={opt} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} placeholder={`Option ${oIndex + 1}`} className="text-light-text"/>
                                ))}
                            </div>

                            <div className="mt-4">
                               <label className="text-medium-text text-sm mb-2 block">Correct Answer</label>
                               <select 
                                 value={q.correctAnswer} 
                                 onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                 className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
                                >
                                 <option value="">Select correct answer</option>
                                 {q.options.filter(o => o.trim() !== '').map((opt, oIndex) => (
                                     <option key={oIndex} value={opt}>{opt}</option>
                                 ))}
                               </select>
                            </div>
                        </Card>
                    ))}
                     <Button onClick={addQuestion} variant="secondary" className="w-full">+ Add Another Question</Button>
                </div>

                <div className="mt-6 pt-4 border-t border-brand-secondary/30 flex justify-end gap-4">
                     {error && <p className="text-danger text-sm self-center">{error}</p>}
                    <Button onClick={onClose} variant="secondary">Cancel</Button>
                    <Button onClick={handleSaveChanges} variant="primary" isLoading={isLoading}>Save Changes</Button>
                </div>
            </Card>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
