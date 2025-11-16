import React, { useState } from 'react';
import { Subject } from '../../types';
import { api } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';

interface ManageSubjectsProps {
    subjects: Subject[];
    onUpdateSubject: (subject: Subject) => void;
    onAddSubject: (subject: Subject) => void;
    onRemoveSubject: (subjectId: string) => void;
}

const ManageSubjects: React.FC<ManageSubjectsProps> = ({ subjects, onUpdateSubject, onAddSubject, onRemoveSubject }) => {
  const [editableSubjects, setEditableSubjects] = useState<Subject[]>(subjects);
  
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');
  const [newSubjectCost, setNewSubjectCost] = useState(0);
  
  React.useEffect(() => {
    setEditableSubjects(subjects);
  }, [subjects]);

  const handleCostChange = (subjectId: string, newCost: number) => {
    setEditableSubjects(prev =>
      prev.map(s => (s.id === subjectId ? { ...s, cost_per_hour: newCost } : s))
    );
  };

  const handleUpdateCost = async (subjectId: string) => {
    const subjectToUpdate = editableSubjects.find(s => s.id === subjectId);
    if (subjectToUpdate) {
        await api.updateSubject(subjectToUpdate);
        onUpdateSubject(subjectToUpdate);
        alert(`${subjectToUpdate.name} cost updated!`);
    }
  };
  
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName || !newSubjectDesc || newSubjectCost <= 0) {
        alert("Please fill all fields for the new subject.");
        return;
    }
    const newSubjectData = {
        name: newSubjectName,
        description: newSubjectDesc,
        cost_per_hour: newSubjectCost,
    };
    const addedSubject = await api.addSubject(newSubjectData);
    onAddSubject(addedSubject);
    setNewSubjectName('');
    setNewSubjectDesc('');
    setNewSubjectCost(0);
  };

  const handleRemoveSubject = async (subjectId: string) => {
    if (window.confirm("Are you sure you want to remove this subject? This will also remove it from any educator's skills. This action cannot be undone.")) {
        const subjectToRemove = subjects.find(s => s.id === subjectId);
        await api.removeSubject(subjectId);
        onRemoveSubject(subjectId);
        alert(`Subject "${subjectToRemove?.name}" has been removed.`);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Subjects & Pricing</h2>
            <div className="space-y-4">
            {editableSubjects.map(subject => (
                <Card key={subject.id}>
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                    <h3 className="font-bold text-lg">{subject.name}</h3>
                    <p className="text-sm text-gray-600">{subject.description}</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-500">₹</span>
                    <input
                        type="number"
                        value={subject.cost_per_hour}
                        onChange={e => handleCostChange(subject.id, parseInt(e.target.value))}
                        className="w-24 p-2 border border-gray-300 rounded-md text-lg font-bold"
                    />
                    <Button onClick={() => handleUpdateCost(subject.id)} className="text-sm py-2">Save</Button>
                    <Button variant="danger" onClick={() => handleRemoveSubject(subject.id)} className="text-sm py-2">Remove</Button>
                    </div>
                </div>
                </Card>
            ))}
            </div>
        </div>
        <div>
            <Card>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Subject</h2>
                <form onSubmit={handleAddSubject} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                        <input type="text" id="name" value={newSubjectName} onChange={e => setNewSubjectName(e.target.value)} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2" />
                    </div>
                    <div>
                        <label htmlFor="desc" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea id="desc" value={newSubjectDesc} onChange={e => setNewSubjectDesc(e.target.value)} rows={3} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2" />
                    </div>
                    <div>
                        <label htmlFor="cost" className="block text-sm font-medium text-gray-700">Cost per Hour</label>
                        <input type="number" id="cost" value={newSubjectCost} onChange={e => setNewSubjectCost(Number(e.target.value))} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2" />
                    </div>
                    <Button type="submit" className="w-full">Add Subject</Button>
                </form>
            </Card>
        </div>
    </div>
  );
};

export default ManageSubjects;