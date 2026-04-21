import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { checkExamStatus, formatDate } from '../../utils/helpers';

export const AvailableExams = ({ onStartExam }) => {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [examProgress, setExamProgress] = useState({});

  const toMinuteValue = (value) => {
    const date = new Date(value);
    date.setSeconds(0, 0);
    return date.getTime();
  };

  const getExamStatus = (exam) => {
    if (exam.startTime && exam.endTime) {
      return checkExamStatus(exam.startTime, exam.endTime);
    }

    const now = toMinuteValue(new Date());

    if (exam.startTime) {
      const start = toMinuteValue(exam.startTime);
      if (now < start) {
        return { isActive: false, status: 'not_started', message: 'Exam has not started yet' };
      }
    }

    if (exam.endTime) {
      const end = toMinuteValue(exam.endTime);
      if (now > end) {
        return { isActive: false, status: 'ended', message: 'Exam has ended' };
      }
    }

    return { isActive: true, status: 'active', message: 'Exam is available' };
  };

  useEffect(() => {
    const fetchAndCheckExams = async () => {
      setIsLoading(true);
      try {
        const availableExams = await apiService.getAvailableExams();
        setExams(availableExams);
        
        // After fetching exams, check local storage for progress on each one
        const progressData = {};
        availableExams.forEach(exam => {
            const examId = exam._id || exam.id;
            try {
                const saved = localStorage.getItem(`examProgress_${examId}`);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed.timeLeft > 0) { // Only consider it in-progress if there's time left
                       progressData[examId] = parsed;
                    }
                }
            } catch (e) {
                console.error(`Failed to parse progress for exam ${examId}`, e);
                 // Clear corrupted data
                localStorage.removeItem(`examProgress_${examId}`);
            }
        });
        setExamProgress(progressData);

      } catch (error) {
          console.error("Failed to fetch available exams", error);
      }
      setIsLoading(false);
    };
    fetchAndCheckExams();
  }, []);
  
  if (isLoading) return <p className="text-center p-10">Loading available exams...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-light-text mb-6">Available Exams</h1>
      {exams.length === 0 ? (
        <Card>
            <p className="text-center text-medium-text">No new exams available at the moment. Check back later!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map(exam => {
            const examId = exam._id || exam.id;
            const progress = examProgress[examId];
            const hasProgress = !!progress;
            const minutesLeft = hasProgress ? Math.floor(progress.timeLeft / 60) : 0;
            const secondsLeft = hasProgress ? progress.timeLeft % 60 : 0;
            const questionCount = exam.questionCount ?? exam.questions?.length ?? 0;
            const examStatus = getExamStatus(exam);
            const canStart = questionCount > 0 && examStatus.isActive;

            let disabledReason = '';
            if (questionCount === 0) {
              disabledReason = 'This exam has no questions and cannot be started.';
            } else if (!examStatus.isActive) {
              disabledReason = examStatus.message;
            }

            return (
              <Card 
                key={examId} 
                className={`flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-1 ${hasProgress ? 'border-accent-cyan/70' : 'hover:border-accent-cyan/50'}`}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-accent-cyan">{exam.title}</h3>
                    {hasProgress && <span className="text-xs font-bold bg-accent-cyan/20 text-accent-cyan px-2 py-1 rounded-full">In Progress</span>}
                  </div>

                  <p className="text-medium-text mb-2">{exam.subject?.name || exam.subject || 'N/A'}</p>
                  <div className="text-sm text-medium-text space-y-1 mt-4">
                      <p>By: {exam.createdBy?.name || exam.createdBy || 'Unknown'}</p>
                      <p>Questions: {questionCount}</p>
                      <p>Duration: {exam.durationMinutes} minutes</p>
                      {exam.startTime && <p>Starts: {formatDate(exam.startTime)}</p>}
                      {exam.endTime && <p>Ends: {formatDate(exam.endTime)}</p>}
                      {!examStatus.isActive && (
                        <p className={`pt-2 font-bold ${examStatus.status === 'ended' ? 'text-danger' : 'text-warning'}`}>
                          {examStatus.message}
                        </p>
                      )}
                      {hasProgress && (
                        <p className="font-bold text-warning pt-2">
                          Time Remaining: {minutesLeft}m {secondsLeft}s
                        </p>
                      )}
                  </div>
                </div>
                <Button 
                  variant={hasProgress ? "secondary" : "primary"} 
                  className="mt-6 w-full"
                  onClick={() => onStartExam(exam)}
                  disabled={!canStart}
                  title={disabledReason || `${hasProgress ? 'Resume' : 'Start'} ${exam.title}`}
                >
                  {hasProgress ? 'Resume Exam' : 'Start Exam'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
