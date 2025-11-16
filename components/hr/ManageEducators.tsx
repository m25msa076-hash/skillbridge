
import React, { useState, useMemo } from 'react';
import { User, Role, Subject } from '../../types';
import { api } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';

interface ManageEducatorsProps {
    allUsers: User[];
    subjects: Subject[];
    onUpdateUser: (user: User) => void;
    onAddUser: (user: User) => void;
    onRemoveUser: (userId: string) => void;
}

const ManageEducators: React.FC<ManageEducatorsProps> = ({ allUsers, subjects, onUpdateUser, onAddUser, onRemoveUser }) => {
  const [newEducatorName, setNewEducatorName] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  const educators = useMemo(() => allUsers.filter(u => u.role === Role.Educator), [allUsers]);

  const handleVerificationToggle = async (educator: User) => {
    const updatedEducator = { ...educator, isVerified: !educator.isVerified };
    await api.updateUser(updatedEducator);
    onUpdateUser(updatedEducator);
  };
  
  const handleSkillChange = (subjectId: string) => {
    setSelectedSkills(prev => 
      prev.includes(subjectId) 
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleAddEducator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEducatorName) {
      alert("Please provide the educator's name.");
      return;
    }
    const newEducatorData = {
      name: newEducatorName,
      role: Role.Educator,
      isVerified: false,
      skills: selectedSkills,
    };
    const addedEducator = await api.addUser(newEducatorData);
    onAddUser(addedEducator);
    setNewEducatorName('');
    setSelectedSkills([]);
  };

  const handleRemoveEducator = async (educatorId: string) => {
    if (window.confirm("Are you sure you want to remove this educator? This action cannot be undone.")) {
        const educatorToRemove = educators.find(e => e.id === educatorId);
        await api.removeUser(educatorId);
        onRemoveUser(educatorId);
        alert(`Educator "${educatorToRemove?.name}" has been removed.`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Educator List</h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skills</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {educators.map(educator => (
                <tr key={educator.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    <div className="flex items-center">
                        <span>{educator.name}</span>
                        {educator.isVerified && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 text-blue-500" viewBox="0 0 20 20" fill="currentColor" title="Verified Educator">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{educator.skills?.map(skillId => subjects.find(s => s.id === skillId)?.name || skillId).join(', ') || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {educator.isVerified ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Verified</span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Not Verified</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleVerificationToggle(educator)}
                      className={`px-3 py-1 text-white text-xs rounded-md ${educator.isVerified ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-500 hover:bg-green-600'}`}
                    >
                      {educator.isVerified ? 'Un-verify' : 'Verify'}
                    </button>
                    <Button variant="danger" className="text-xs py-1 px-3" onClick={() => handleRemoveEducator(educator.id)}>Remove</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <Card>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Educator</h2>
          <form onSubmit={handleAddEducator} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" id="name" value={newEducatorName} onChange={e => setNewEducatorName(e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Skills</label>
              <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border border-gray-200 p-2 rounded-md">
                {subjects.map(subject => (
                  <div key={subject.id} className="flex items-center">
                    <input
                      id={`skill-${subject.id}`}
                      type="checkbox"
                      checked={selectedSkills.includes(subject.id)}
                      onChange={() => handleSkillChange(subject.id)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`skill-${subject.id}`} className="ml-3 text-sm text-gray-700">{subject.name}</label>
                  </div>
                ))}
              </div>
            </div>
            <Button type="submit" className="w-full">Add Educator</Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ManageEducators;
