import React, { useState, useEffect } from 'react';
import { User, Subject, Session, Role } from '../../types';
import { api } from '../../services/api';
import Button from '../common/Button';
import ManageEducators from './ManageEducators';
import ManageStudents from './ManageStudents';
import ManageSubjects from './ManageSubjects';
import FeedbackReport from './FeedbackReport';
import StudentPerformance from './StudentPerformance';

type Tab = 'educators' | 'students' | 'subjects' | 'feedback' | 'performance';

const HRDashboard: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('educators');
  
  const [users, setUsers] = useState<User[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [usersData, subjectsData, sessionsData] = await Promise.all([
        api.getUsers(),
        api.getSubjects(),
        api.getSessions(),
      ]);
      setUsers(usersData);
      setSubjects(subjectsData);
      setSessions(sessionsData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };
  
  const handleAddUser = (addedUser: User) => {
    setUsers(prev => [...prev, addedUser]);
  };

  const handleRemoveUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  const handleUpdateSubject = (updatedSubject: Subject) => {
    setSubjects(prev => prev.map(s => s.id === updatedSubject.id ? updatedSubject : s));
  };
  
  const handleAddSubject = (addedSubject: Subject) => {
    setSubjects(prev => [...prev, addedSubject]);
  };

  const handleRemoveSubject = (subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
    // Also update users who have this skill
    setUsers(prev => prev.map(u => {
        if (u.skills?.includes(subjectId)) {
            return { ...u, skills: u.skills.filter(sId => sId !== subjectId) };
        }
        return u;
    }));
  };

  const renderContent = () => {
    if (loading) return <p className="text-center text-gray-500">Loading platform data...</p>;

    switch (activeTab) {
      case 'educators':
        return <ManageEducators 
                    allUsers={users}
                    subjects={subjects}
                    onUpdateUser={handleUpdateUser}
                    onAddUser={handleAddUser}
                    onRemoveUser={handleRemoveUser}
                />;
      case 'students':
        return <ManageStudents 
                    allUsers={users}
                    onAddUser={handleAddUser}
                    onRemoveUser={handleRemoveUser}
                />;
      case 'subjects':
        return <ManageSubjects 
                    subjects={subjects}
                    onUpdateSubject={handleUpdateSubject}
                    onAddSubject={handleAddSubject}
                    onRemoveSubject={handleRemoveSubject}
                />;
      case 'feedback':
        return <FeedbackReport 
                    sessions={sessions}
                    users={users}
                    subjects={subjects}
                />;
      case 'performance':
        return <StudentPerformance 
                    sessions={sessions}
                    users={users}
                />;
      default:
        return null;
    }
  };
  
  const TabButton: React.FC<{ tab: Tab, label: string }> = ({ tab, label }) => {
      const isActive = activeTab === tab;
      return (
          <button
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
              {label}
          </button>
      )
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">HR Admin Panel</h1>
          <Button onClick={onLogout} variant="secondary">Logout</Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
            <div className="p-4 border-b border-gray-200">
                <nav className="flex flex-wrap gap-2">
                    <TabButton tab="educators" label="Manage Educators" />
                    <TabButton tab="students" label="Manage Students" />
                    <TabButton tab="subjects" label="Manage Subjects" />
                    <TabButton tab="feedback" label="View Feedback" />
                    <TabButton tab="performance" label="Student Performance" />
                </nav>
            </div>
            <div className="p-6">
                {renderContent()}
            </div>
        </div>
      </main>
    </div>
  );
};

export default HRDashboard;