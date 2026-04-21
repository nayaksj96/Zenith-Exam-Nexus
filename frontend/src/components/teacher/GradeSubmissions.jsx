import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { GradeModal } from './GradeModal';

export const GradeSubmissions = ({ exams }) => {
    const [submissions, setSubmissions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [gradingSubmission, setGradingSubmission] = useState(null);

    const fetchSubmissions = async () => {
        setIsLoading(true);
        try {
            const subs = await apiService.getSubmissionsForTeacher();
            setSubmissions(subs);
        } catch (error) {
            console.error("Failed to fetch submissions:", error);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const handleOpenGradeModal = (submission) => {
        const fullExam = submission.exam || exams.find(e => e._id === submission.exam?._id);
        if (fullExam) {
            const submissionWithAnswers = { ...submission, answers: submission.answers || {} };
            setGradingSubmission({ submission: submissionWithAnswers, exam: fullExam });
        } else {
            alert("Could not find exam details for this submission.");
        }
    };

    const handleCloseGradeModal = () => {
        setGradingSubmission(null);
    };

    const handleGradeSaved = () => {
        setGradingSubmission(null);
        fetchSubmissions(); // Refresh the list after saving a grade
    };

    if (isLoading) return <p className="text-center p-10">Loading submissions...</p>;

    return (
        <div>
            {gradingSubmission && (
                <GradeModal
                    submission={gradingSubmission.submission}
                    exam={gradingSubmission.exam}
                    onClose={handleCloseGradeModal}
                    onSave={handleGradeSaved}
                />
            )}
            <h1 className="text-3xl font-bold text-light-text mb-6">Grade Submissions</h1>
             {submissions.length === 0 ? (
                <Card><p className="text-center text-medium-text">No student submissions found for your exams.</p></Card>
             ) : (
                <Card>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-brand-secondary/30">
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Exam</th>
                                    <th className="p-4">Submitted At</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.map(sub => (
                                    <tr key={sub._id} className="border-b border-brand-secondary/20 hover:bg-dark-surface">
                                        <td className="p-4 font-semibold">{sub.student?.name || 'Unknown Student'}</td>
                                        <td className="p-4 text-medium-text">{sub.exam?.title || 'Unknown Exam'}</td>
                                        <td className="p-4 text-medium-text">{new Date(sub.submittedAt).toLocaleString()}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${sub.score !== null ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                                                {sub.score !== null ? `Graded (${sub.score}/${sub.totalMarks || 0})` : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <Button onClick={() => handleOpenGradeModal(sub)} variant="secondary" className="py-1 px-3 text-sm">
                                                {sub.score !== null ? 'Review' : 'Grade'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
             )}
        </div>
    );
};
