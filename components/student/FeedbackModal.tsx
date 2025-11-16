
import React, { useState } from 'react';
import { Session } from '../../types';
import { api } from '../../services/api';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StarRating from '../common/StarRating';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session;
  subjectName: string;
  educatorName: string;
  onSubmit: (updatedSession: Session) => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, session, subjectName, educatorName, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert("Please provide a star rating.");
      return;
    }
    setIsSubmitting(true);
    const updatedSession = { ...session, rating, feedback };
    const result = await api.updateSession(updatedSession);
    onSubmit(result);
    setIsSubmitting(false);
    onClose();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Rate your session for ${subjectName}`}>
      <div className="space-y-4">
        <p className="text-gray-700">You had a session with <span className="font-semibold">{educatorName}</span>. Please provide your feedback.</p>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
          <StarRating value={rating} onChange={setRating} />
        </div>

        <div>
          <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">Comments (optional)</label>
          <textarea
            id="feedback"
            rows={4}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="What did you like or think could be improved?"
          />
        </div>

        <div className="text-right">
          <Button onClick={handleSubmit} disabled={isSubmitting || rating === 0}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FeedbackModal;
