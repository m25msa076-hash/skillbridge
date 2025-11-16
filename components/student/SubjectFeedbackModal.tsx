import React, { useState } from 'react';
import { Subject, SubjectFeedback } from '../../types';
import { api } from '../../services/api';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StarRating from '../common/StarRating';

interface SubjectFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: Subject;
  studentId: string;
  onSubmit: (newFeedback: SubjectFeedback) => void;
}

const SubjectFeedbackModal: React.FC<SubjectFeedbackModalProps> = ({ isOpen, onClose, subject, studentId, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert("Please provide a star rating for the subject.");
      return;
    }
    setIsSubmitting(true);
    const newFeedbackData = {
      studentId,
      subjectId: subject.id,
      rating,
      comment,
    };
    const result = await api.addSubjectFeedback(newFeedbackData);
    onSubmit(result);
    setIsSubmitting(false);
    onClose();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Feedback for ${subject.name}`}>
      <div className="space-y-4">
        <p className="text-gray-700">Please provide your feedback on the subject content itself.</p>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
          <StarRating value={rating} onChange={setRating} />
        </div>

        <div>
          <label htmlFor="feedback-comment" className="block text-sm font-medium text-gray-700">Comments (optional)</label>
          <textarea
            id="feedback-comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="How helpful was this subject's content? What could be improved?"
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

export default SubjectFeedbackModal;
