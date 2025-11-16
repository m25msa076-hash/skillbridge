import React, { useState, useMemo } from 'react';
import { User, Role } from '../../types';
import { api } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';

interface ManageStudentsProps {
    allUsers: User[];
    onAddUser: (user: User) => void;
    onRemoveUser: (userId: string) => void;
}

const ManageStudents: React.FC<ManageStudentsProps> = ({ allUsers, onAddUser, onRemoveUser }) => {
  const [newStudentName, setNewStudentName] = useState('');
  
  const students = useMemo(() => allUsers.filter(u => u.role === Role.Student), [allUsers]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName) {
        alert("Please provide the student's name.");
        return;
    }
    const newStudentData = { name: newStudentName, role: Role.Student };
    const addedStudent = await api.addUser(newStudentData);
    onAddUser(addedStudent);
    setNewStudentName('');
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (window.confirm("Are you sure you want to remove this student? This action cannot be undone.")) {
        const studentToRemove = students.find(s => s.id === studentId);
        await api.removeUser(studentId);
        onRemoveUser(studentId);
        alert(`Student "${studentToRemove?.name}" has been removed.`);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Student List</h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map(student => (
                <tr key={student.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Button variant="danger" className="text-xs py-1 px-3" onClick={() => handleRemoveStudent(student.id)}>
                        Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <Card>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Student</h2>
            <form onSubmit={handleAddStudent} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" id="name" value={newStudentName} onChange={e => setNewStudentName(e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2" />
                </div>
                <Button type="submit" className="w-full">Add Student</Button>
            </form>
        </Card>
      </div>
    </div>
  );
};

export default ManageStudents;