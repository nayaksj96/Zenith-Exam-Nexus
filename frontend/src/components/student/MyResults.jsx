import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';

export const MyResults = () => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const studentSubs = await apiService.getSubmissionsForStudent();
        setResults(studentSubs.filter(s => s.score !== null || !!s.grade));
      } catch (error) {
        console.error("Failed to fetch results", error);
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const getGradeColor = (grade) => {
    if (!grade) return 'text-medium-text';
    if (['A+', 'A'].includes(grade)) return 'text-success';
    if (['B+', 'B'].includes(grade)) return 'text-blue-400';
    if (['C+', 'C'].includes(grade)) return 'text-yellow-400';
    return 'text-danger';
  };

  if (isLoading) return <p className="text-center p-10">Loading your results...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-light-text mb-6">My Results</h1>
       {results.length === 0 ? (
        <Card>
            <p className="text-center text-medium-text">You do not have any graded exams yet.</p>
        </Card>
      ) : (
        <Card>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-brand-secondary/30">
                            <th className="p-4">Exam</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Score</th>
                            <th className="p-4">Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map(res => (
                            <tr key={res.id} className="border-b border-brand-secondary/20 hover:bg-dark-surface">
                                <td className="p-4 font-semibold">{res.exam?.title || 'Unknown Exam'}</td>
                                <td className="p-4 text-medium-text">{new Date(res.submittedAt).toLocaleDateString()}</td>
                                <td className="p-4 font-semibold text-accent-cyan">
                                  {res.score ?? 0} / {res.totalMarks ?? 0} ({res.percentage ?? 0}%)
                                </td>
                                <td className={`p-4 font-extrabold text-xl ${getGradeColor(res.grade)}`}>{res.grade || 'N/A'}</td>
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
