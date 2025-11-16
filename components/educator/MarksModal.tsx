import React, { useState } from 'react';
import { Session, SessionStatus } from '../../types';
import { api } from '../../services/api';
import Modal from '../common/Modal';
import Button from '../common/Button';

interface MarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session;
  studentName: string;
  onSubmit: (updatedSession: Session) => void;
}

const MarksModal: React.FC<MarksModalProps> = ({ isOpen, onClose, session, studentName, onSubmit }) => {
  const [marks, setMarks] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const studentMarks = parseInt(marks, 10);
    if (isNaN(studentMarks) || studentMarks < 0 || studentMarks > 100) {
      alert("Please provide a valid mark between 0 and 100.");
      return;
    }
    setIsSubmitting(true);
    const updatedSession = { ...session, status: SessionStatus.Completed, studentMarks };
    const result = await api.updateSession(updatedSession);
    onSubmit(result);
    setIsSubmitting(false);
    setMarks('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit Marks for ${studentName}`}>
      <div className="space-y-4">
        <p className="text-gray-700">Enter the marks obtained by the student in this session.</p>
        
        <div>
          <label htmlFor="marks" className="block text-sm font-medium text-gray-700">Marks (out of 100)</label>
          <input
            type="number"
            id="marks"
            min="0"
            max="100"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
            placeholder="e.g., 85"
          />
        </div>

        <div className="text-right">
          <Button onClick={handleSubmit} disabled={isSubmitting || !marks}>
            {isSubmitting ? 'Submitting...' : 'Submit Marks & Complete Session'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default MarksModal;
