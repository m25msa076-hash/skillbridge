import React, { useState, useEffect, useMemo } from 'react';
import { User, Session, Subject, SessionStatus, SubjectFeedback } from '../../types';
import { api } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';
import Modal from '../common/Modal';
import FeedbackModal from './FeedbackModal';
import StarDisplay from '../common/StarDisplay';
import EducatorFeedbackModal from './EducatorFeedbackModal';
import SubjectFeedbackModal from './SubjectFeedbackModal';

const BookingModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  educator: User;
  subject: Subject;
  studentId: string;
  onBookingConfirmed: (newSession: Session) => void;
}> = ({ isOpen, onClose, educator, subject, studentId, onBookingConfirmed }) => {
  const [selectedTime, setSelectedTime] = useState('');

  const handleBooking = async () => {
    if (!selectedTime) {
      alert("Please select a time slot.");
      return;
    }
    const newSessionData = {
      studentId,
      educatorId: educator.id,
      subjectId: subject.id,
      sessionTime: selectedTime,
      status: SessionStatus.Pending,
    };
    const newSession = await api.addSession(newSessionData);
    onBookingConfirmed(newSession);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Book a session with ${educator.name}`}>
      <div className="space-y-4">
        <p className="text-lg"><span className="font-semibold">Subject:</span> {subject.name}</p>
        <p><span className="font-semibold">Cost:</span> ₹{subject.cost_per_hour}/hour</p>
        <div>
          <label htmlFor="time-slot" className="block text-sm font-medium text-gray-700">Available Time Slots</label>
          <select
            id="time-slot"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="">Select a time</option>
            <option value="2024-09-01T09:00:00Z">Sep 1, 9:00 AM</option>
            <option value="2024-09-01T11:00:00Z">Sep 1, 11:00 AM</option>
            <option value="2024-09-02T14:00:00Z">Sep 2, 2:00 PM</option>
          </select>
        </div>
        <div className="text-right">
          <Button onClick={handleBooking} disabled={!selectedTime}>Confirm Booking</Button>
        </div>
      </div>
    </Modal>
  );
};

const EducatorListModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  subject: Subject | null;
  studentId: string;
  onBookingConfirmed: (session: Session) => void;
  allSessions: Session[];
  allUsers: User[];
  allSubjects: Subject[];
}> = ({ isOpen, onClose, subject, studentId, onBookingConfirmed, allSessions, allUsers, allSubjects }) => {
  const [educators, setEducators] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEducator, setSelectedEducator] = useState<User | null>(null);
  const [educatorForFeedback, setEducatorForFeedback] = useState<User | null>(null);

  useEffect(() => {
    if (subject && isOpen) {
      setLoading(true);
      api.getEducatorsBySubject(subject.id).then(data => {
        setEducators(data);
        setLoading(false);
      });
    }
  }, [subject, isOpen]);

  const getEducatorStats = (educatorId: string) => {
    const educatorSessions = allSessions.filter(
        s => s.educatorId === educatorId && s.status === SessionStatus.Completed && s.rating
    );
    const totalRating = educatorSessions.reduce((acc, s) => acc + (s.rating || 0), 0);
    const averageRating = educatorSessions.length > 0 ? totalRating / educatorSessions.length : 0;
    return {
        averageRating,
        feedbackCount: educatorSessions.length,
    };
  };

  if (!subject) return null;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={`Educators for ${subject.name}`}>
        {loading ? <p>Loading educators...</p> : (
          <div className="space-y-4">
            {educators.length > 0 ? educators.map(educator => {
              const { averageRating, feedbackCount } = getEducatorStats(educator.id);
              return (
              <Card key={educator.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                  <p className="font-semibold text-lg">{educator.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                     <StarDisplay rating={averageRating} />
                     <span className="text-sm text-gray-500">({feedbackCount} {feedbackCount === 1 ? 'review' : 'reviews'})</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 sm:mt-0">
                  <Button variant="secondary" className="text-sm py-1 px-3" onClick={() => setEducatorForFeedback(educator)}>View Feedback</Button>
                  <Button className="text-sm py-1 px-3" onClick={() => setSelectedEducator(educator)}>Book Now</Button>
                </div>
              </Card>
              )
            }) : <p>No verified educators available for this subject yet.</p>}
          </div>
        )}
      </Modal>
      {selectedEducator && (
        <BookingModal
          isOpen={!!selectedEducator}
          onClose={() => setSelectedEducator(null)}
          educator={selectedEducator}
          subject={subject}
          studentId={studentId}
          onBookingConfirmed={onBookingConfirmed}
        />
      )}
      {educatorForFeedback && (
        <EducatorFeedbackModal
            isOpen={!!educatorForFeedback}
            onClose={() => setEducatorForFeedback(null)}
            educator={educatorForFeedback}
            sessions={allSessions}
            users={allUsers}
            subjects={allSubjects}
        />
      )}
    </>
  );
};


const StudentDashboard: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [subjectFeedbacks, setSubjectFeedbacks] = useState<SubjectFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isEducatorModalOpen, setIsEducatorModalOpen] = useState(false);

  const [sessionForFeedback, setSessionForFeedback] = useState<Session | null>(null);
  const [subjectForFeedback, setSubjectForFeedback] = useState<Subject | null>(null);


  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [sessionsData, subjectsData, usersData, subjectFeedbacksData] = await Promise.all([
        api.getSessions(),
        api.getSubjects(),
        api.getUsers(),
        api.getSubjectFeedbacks(),
      ]);
      setSessions(sessionsData);
      setSubjects(subjectsData);
      setUsers(usersData);
      setSubjectFeedbacks(subjectFeedbacksData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleBookingConfirmed = (newSession: Session) => {
    setSessions(prev => [...prev, newSession]);
  };
  
  const handleFeedbackSubmitted = (updatedSession: Session) => {
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
  };

  const handleSubjectFeedbackSubmitted = (newFeedback: SubjectFeedback) => {
    setSubjectFeedbacks(prev => [...prev, newFeedback]);
  };

  const { upcomingSessions, completedSessionsNeedingFeedback, mySubjectIds } = useMemo(() => {
    const userSessions = sessions.filter(s => s.studentId === user.id);
    return {
      upcomingSessions: userSessions.filter(s => s.status === SessionStatus.Confirmed),
      completedSessionsNeedingFeedback: userSessions.filter(s => s.status === SessionStatus.Completed && !s.rating),
      mySubjectIds: [...new Set(userSessions.map(s => s.subjectId))],
    };
  }, [sessions, user.id]);

  const mySubjects = useMemo(() => {
      return subjects.filter(s => mySubjectIds.includes(s.id));
  }, [subjects, mySubjectIds]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter(subject =>
      subject.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [subjects, searchTerm]);
  
  const getName = (id: string, type: 'user' | 'subject') => {
    if (type === 'user') return users.find(u => u.id === id)?.name || 'Unknown';
    return subjects.find(s => s.id === id)?.name || 'Unknown';
  };

  const handleSubjectClick = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsEducatorModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.name}!</h1>
          <Button onClick={onLogout} variant="secondary">Logout</Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Sessions */}
        <div className="lg:col-span-1 space-y-8">
            {completedSessionsNeedingFeedback.length > 0 && (
                <Card>
                    <h2 className="text-xl font-bold mb-4">Pending Session Feedback</h2>
                    <div className="space-y-3">
                        {completedSessionsNeedingFeedback.map(session => (
                            <div key={session.id} className="p-3 bg-yellow-100 rounded-lg">
                               <p className="font-semibold">{getName(session.subjectId, 'subject')}</p>
                               <p className="text-sm">with {getName(session.educatorId, 'user')}</p>
                               <Button className="mt-2 text-sm py-1 px-2" onClick={() => setSessionForFeedback(session)}>Rate Session</Button>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

          <Card>
            <h2 className="text-xl font-bold mb-4">My Upcoming Sessions</h2>
            {loading ? <p>Loading...</p> : upcomingSessions.length > 0 ? (
              <ul className="space-y-4">
                {upcomingSessions.map(session => (
                  <li key={session.id} className="p-3 bg-blue-50 rounded-lg">
                    <div>
                        <p className="font-semibold">{getName(session.subjectId, 'subject')}</p>
                        <p className="text-sm text-gray-600">with {getName(session.educatorId, 'user')}</p>
                        <p className="text-sm text-gray-500">{new Date(session.sessionTime).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p>No upcoming sessions.</p>}
          </Card>

          <Card>
            <h2 className="text-xl font-bold mb-4">My Subjects</h2>
            {loading ? <p>Loading...</p> : mySubjects.length > 0 ? (
              <ul className="space-y-3">
                {mySubjects.map(subject => {
                  const hasGivenFeedback = subjectFeedbacks.some(fb => fb.studentId === user.id && fb.subjectId === subject.id);
                  return (
                    <li key={subject.id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                      <p className="font-semibold">{subject.name}</p>
                      {hasGivenFeedback ? (
                        <span className="text-sm text-green-600">Feedback Submitted</span>
                      ) : (
                        <Button variant="secondary" className="text-xs py-1 px-2" onClick={() => setSubjectForFeedback(subject)}>Give Feedback</Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : <p>You haven't taken any subjects yet.</p>}
          </Card>
        </div>

        {/* Right Column: Browse Subjects */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-2xl font-bold mb-4">Browse Subjects</h2>
            <input
              type="text"
              placeholder="Search for subjects..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-6"
            />
            {loading ? <p>Loading...</p> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSubjects.map(subject => (
                  <Card key={subject.id} onClick={() => handleSubjectClick(subject)}>
                    <h3 className="text-lg font-bold text-blue-700">{subject.name}</h3>
                    <p className="text-gray-600 mt-2">{subject.description}</p>
                    <p className="text-right font-bold text-lg mt-4">₹{subject.cost_per_hour}/hr</p>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>
      </main>

      <EducatorListModal
        isOpen={isEducatorModalOpen}
        onClose={() => setIsEducatorModalOpen(false)}
        subject={selectedSubject}
        studentId={user.id}
        onBookingConfirmed={handleBookingConfirmed}
        allSessions={sessions}
        allUsers={users}
        allSubjects={subjects}
      />
      
      {sessionForFeedback && (
        <FeedbackModal
          isOpen={!!sessionForFeedback}
          onClose={() => setSessionForFeedback(null)}
          session={sessionForFeedback}
          subjectName={getName(sessionForFeedback.subjectId, 'subject')}
          educatorName={getName(sessionForFeedback.educatorId, 'user')}
          onSubmit={handleFeedbackSubmitted}
        />
      )}

      {subjectForFeedback && (
        <SubjectFeedbackModal
          isOpen={!!subjectForFeedback}
          onClose={() => setSubjectForFeedback(null)}
          subject={subjectForFeedback}
          studentId={user.id}
          onSubmit={handleSubjectFeedbackSubmitted}
        />
      )}

    </div>
  );
};

export default StudentDashboard;