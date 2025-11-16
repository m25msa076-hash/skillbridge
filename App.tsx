import React, { useState, useMemo } from 'react';
import { Role, User } from './types';
import StudentDashboard from './components/student/StudentDashboard';
import EducatorDashboard from './components/educator/EducatorDashboard';
import HRDashboard from './components/hr/HRDashboard';
import AuthModal from './components/auth/AuthModal';

const Logo: React.FC = () => (
  <svg className="w-16 h-16 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5zM2 12l10 5 10-5-10-5-10 5z" />
  </svg>
);


const RoleCard: React.FC<{ role: string; description: string; onSelect: () => void; accentColor: string }> = ({ role, description, onSelect, accentColor }) => (
  <div
    onClick={onSelect}
    className="bg-white rounded-xl shadow-lg p-8 transform hover:-translate-y-2 transition-transform duration-300 cursor-pointer border-t-4"
    style={{ borderColor: accentColor }}
  >
    <h3 className="text-2xl font-bold text-gray-800 mb-2">{role}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

const App: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [authModalState, setAuthModalState] = useState<{ isOpen: boolean; role: Role | null }>({ isOpen: false, role: null });


  // In a real app, this would be fetched after login.
  // For this prototype, we just mock a selection.
  const users: Record<Role, User> = useMemo(() => ({
      [Role.Student]: { id: 'student1', name: 'Aditya Sharma', role: Role.Student },
      [Role.Educator]: { id: 'educator1', name: 'Dr. Ananya Reddy', role: Role.Educator },
      [Role.HRAdmin]: { id: 'hr1', name: 'Sameer Khan', role: Role.HRAdmin },
  }), []);

  const handleRoleSelect = (role: Role) => {
    setAuthModalState({ isOpen: true, role: role });
  };
  
  const handleLoginSuccess = () => {
    if (authModalState.role) {
      setSelectedUser(users[authModalState.role]);
      setAuthModalState({ isOpen: false, role: null });
    }
  };

  const renderDashboard = () => {
    if (!selectedUser) return null;
    switch (selectedUser.role) {
      case Role.Student:
        return <StudentDashboard user={selectedUser} onLogout={() => setSelectedUser(null)} />;
      case Role.Educator:
        return <EducatorDashboard user={selectedUser} onLogout={() => setSelectedUser(null)} />;
      case Role.HRAdmin:
        return <HRDashboard user={selectedUser} onLogout={() => setSelectedUser(null)} />;
      default:
        return null;
    }
  };

  if (selectedUser) {
    return renderDashboard();
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center mb-12">
          <div className="flex justify-center items-center gap-4 mb-4">
             <Logo />
             <h1 className="text-5xl font-extrabold text-gray-800">SkillBridge</h1>
          </div>
          <p className="text-xl text-gray-600">Your local marketplace for practical skills.</p>
          <h2 className="text-3xl font-bold text-gray-800 mt-10">Choose Your Role</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8 w-full max-w-5xl">
          <RoleCard role="Student" description="Find and book sessions with local experts." onSelect={() => handleRoleSelect(Role.Student)} accentColor="#3B82F6" />
          <RoleCard role="Educator" description="Manage your schedule, sessions, and earnings." onSelect={() => handleRoleSelect(Role.Educator)} accentColor="#10B981" />
          <RoleCard role="HR Admin" description="Oversee the platform, educators, and subjects." onSelect={() => handleRoleSelect(Role.HRAdmin)} accentColor="#F97316" />
        </div>
      </div>
      <AuthModal
        isOpen={authModalState.isOpen}
        onClose={() => setAuthModalState({ isOpen: false, role: null })}
        onLoginSuccess={handleLoginSuccess}
        role={authModalState.role}
      />
    </>
  );
};

export default App;
