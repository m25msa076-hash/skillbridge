import React, { useState, useEffect, useMemo } from 'react';
import { User, Session, Subject, SessionStatus } from '../../types';
import { api } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';
import MarksModal from './MarksModal';

const EducatorDashboard: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionForMarks, setSessionForMarks] = useState<Session | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [sessionsData, subjectsData, usersData] = await Promise.all([
        api.getSessions(),
        api.getSubjects(),
        api.getUsers(),
      ]);
      setSessions(sessionsData);
      setSubjects(subjectsData);
      setUsers(usersData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const { educatorSessions, totalEarnings } = useMemo(() => {
    const educatorSessions = sessions.filter(s => s.educatorId === user.id);
    const completedSessions = educatorSessions.filter(s => s.status === SessionStatus.Completed);
    const earnings = completedSessions.reduce((acc, session) => {
      const subject = subjects.find(sub => sub.id === session.subjectId);
      return acc + (subject?.cost_per_hour || 0);
    }, 0);
    return { educatorSessions, totalEarnings: earnings };
  }, [sessions, subjects, user.id]);

  const activeSubjects = useMemo(() => {
    const subjectIds = [...new Set(educatorSessions.map(s => s.subjectId))];
    return subjects.filter(sub => subjectIds.includes(sub.id));
  }, [educatorSessions, subjects]);

  const getName = (id: string, type: 'user' | 'subject') => {
    if (type === 'user') return users.find(u => u.id === id)?.name || 'Unknown';
    return subjects.find(s => s.id === id)?.name || 'Unknown';
  };

  const updateSessionStatus = async (session: Session, status: SessionStatus) => {
    const updatedSession = await api.updateSession({ ...session, status });
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
  };

  const handleMarksSubmitted = (updatedSession: Session) => {
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
  };
  
  const renderSessionCard = (session: Session) => {
    const statusClasses: Record<SessionStatus, string> = {
      [SessionStatus.Pending]: "border-yellow-500 bg-yellow-50",
      [SessionStatus.Confirmed]: "border-blue-500 bg-blue-50",
      [SessionStatus.Completed]: "border-green-500 bg-green-50",
      [SessionStatus.Rescheduled]: "border-gray-500 bg-gray-50",
    };
    
    return (
        <Card key={session.id} className={`border-l-4 ${statusClasses[session.status]}`}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-lg">{getName(session.subjectId, 'subject')}</p>
                    <p className="text-gray-700">With: {getName(session.studentId, 'user')}</p>
                    <p className="text-sm text-gray-500">{new Date(session.sessionTime).toLocaleString()}</p>
                </div>
                <span className="text-sm font-semibold px-2 py-1 bg-gray-200 rounded-full capitalize">{session.status}</span>
            </div>
            
            {session.status === SessionStatus.Completed && session.studentMarks !== undefined && (
                <p className="mt-3 font-semibold text-green-700">Student Marks: {session.studentMarks}/100</p>
            )}

            {session.status === SessionStatus.Pending && (
                <div className="mt-4 flex gap-2">
                    <Button onClick={() => updateSessionStatus(session, SessionStatus.Confirmed)}>Confirm</Button>
                    <Button onClick={() => updateSessionStatus(session, SessionStatus.Rescheduled)} variant="secondary">Reschedule</Button>
                </div>
            )}
            {session.status === SessionStatus.Confirmed && (
                <div className="mt-4 flex gap-2">
                    <Button onClick={() => setSessionForMarks(session)}>Mark as Complete</Button>
                </div>
            )}
        </Card>
    );
  };
  
  const upcomingSessions = educatorSessions.filter(s => s.status === SessionStatus.Confirmed);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Educator Dashboard</h1>
          <Button onClick={onLogout} variant="secondary">Logout</Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-8">
            <Card className="bg-green-600 text-white">
                <h2 className="text-xl font-bold">Total Earnings</h2>
                <p className="text-5xl font-extrabold mt-2">₹{totalEarnings.toFixed(0)}</p>
            </Card>
            <Card>
                <h2 className="text-xl font-bold mb-4">My Active Subjects</h2>
                {loading ? <p>Loading...</p> : activeSubjects.length > 0 ? (
                <ul className="space-y-2">
                    {activeSubjects.map(subject => (
                    <li key={subject.id} className="p-2 bg-gray-50 rounded-md font-semibold">
                        {subject.name}
                    </li>
                    ))}
                </ul>
                ) : <p>No active subjects with students.</p>}
            </Card>
            <Card>
                <h2 className="text-xl font-bold mb-4">Upcoming Schedule</h2>
                {loading ? <p>Loading...</p> : upcomingSessions.length > 0 ? (
                <ul className="space-y-4">
                    {upcomingSessions.map(session => (
                    <li key={session.id} className="p-3 bg-blue-50 rounded-lg">
                        <p className="font-semibold">{getName(session.subjectId, 'subject')}</p>
                        <p className="text-sm text-gray-600">with {getName(session.studentId, 'user')}</p>
                        <p className="text-sm text-gray-500">{new Date(session.sessionTime).toLocaleString()}</p>
                    </li>
                    ))}
                </ul>
                ) : <p>No upcoming sessions.</p>}
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2">
            <Card>
                <h2 className="text-2xl font-bold mb-4">Manage Sessions</h2>
                <div className="space-y-4">
                    {loading ? <p>Loading sessions...</p> : educatorSessions.length > 0 ? (
                        educatorSessions
                            .sort((a,b) => new Date(b.sessionTime).getTime() - new Date(a.sessionTime).getTime())
                            .map(renderSessionCard)
                    ) : (
                        <p>You have no sessions yet.</p>
                    )}
                </div>
            </Card>
        </div>
      </main>
      {sessionForMarks && (
        <MarksModal
            isOpen={!!sessionForMarks}
            onClose={() => setSessionForMarks(null)}
            session={sessionForMarks}
            studentName={getName(sessionForMarks.studentId, 'user')}
            onSubmit={handleMarksSubmitted}
        />
      )}
    </div>
  );
};

export default EducatorDashboard;