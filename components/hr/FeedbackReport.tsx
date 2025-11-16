import React, { useMemo } from 'react';
import { Session, Subject, User } from '../../types';
import Card from '../common/Card';
import StarDisplay from '../common/StarDisplay';

interface FeedbackReportProps {
    sessions: Session[];
    users: User[];
    subjects: Subject[];
}

const FeedbackReport: React.FC<FeedbackReportProps> = ({ sessions, users, subjects }) => {

  const feedbackSessions = useMemo(() => sessions.filter(s => s.rating), [sessions]);

  const getName = (id: string, type: 'user' | 'subject') => {
    if (type === 'user') return users.find(u => u.id === id)?.name || 'Unknown';
    return subjects.find(s => s.id === id)?.name || 'Unknown';
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Feedback Report</h2>
      <div className="space-y-4">
        {feedbackSessions.length > 0 ? feedbackSessions.map(session => (
          <Card key={session.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">{getName(session.subjectId, 'subject')}</h3>
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Educator:</span> {getName(session.educatorId, 'user')}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Student:</span> {getName(session.studentId, 'user')}
                </p>
              </div>
              {session.rating && <StarDisplay rating={session.rating} />}
            </div>
            {session.feedback && (
              <blockquote className="mt-4 p-4 bg-gray-50 border-l-4 border-gray-300 italic">
                "{session.feedback}"
              </blockquote>
            )}
          </Card>
        )) : <p>No feedback has been submitted yet.</p>}
      </div>
    </div>
  );
};

export default FeedbackReport;