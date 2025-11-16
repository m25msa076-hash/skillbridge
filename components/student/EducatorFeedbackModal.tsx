import React from 'react';
import { User, Session, Subject } from '../../types';
import Card from '../common/Card';
import Modal from '../common/Modal';
import StarDisplay from '../common/StarDisplay';

interface EducatorFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  educator: User;
  sessions: Session[];
  users: User[];
  subjects: Subject[];
}

const EducatorFeedbackModal: React.FC<EducatorFeedbackModalProps> = ({ isOpen, onClose, educator, sessions, users, subjects }) => {
    
  const getName = (id: string, type: 'user' | 'subject') => {
    if (type === 'user') return users.find(u => u.id === id)?.name || 'Unknown';
    return subjects.find(s => s.id === id)?.name || 'Unknown';
  };

  const feedbackSessions = sessions.filter(s => s.educatorId === educator.id && s.rating).sort((a,b) => new Date(b.sessionTime).getTime() - new Date(a.sessionTime).getTime());

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Feedback for ${educator.name}`}>
      <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">
        {feedbackSessions.length > 0 ? (
          feedbackSessions.map(session => (
            <Card key={session.id}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold">{getName(session.subjectId, 'subject')}</h3>
                  <p className="text-sm text-gray-600">
                    From: <span className="font-medium">{getName(session.studentId, 'user')}</span>
                  </p>
                </div>
                {session.rating && <StarDisplay rating={session.rating} />}
              </div>
              {session.feedback && (
                <blockquote className="mt-2 p-3 bg-gray-50 border-l-4 border-gray-200 italic text-sm text-gray-700">
                  "{session.feedback}"
                </blockquote>
              )}
            </Card>
          ))
        ) : (
          <p>This educator has not received any feedback yet.</p>
        )}
      </div>
    </Modal>
  );
};

export default EducatorFeedbackModal;
