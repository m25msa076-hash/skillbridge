import React, { useMemo } from 'react';
import { User, Session, Role, SessionStatus } from '../../types';

interface StudentPerformanceProps {
    users: User[];
    sessions: Session[];
}

const StudentPerformance: React.FC<StudentPerformanceProps> = ({ users, sessions }) => {
  
  const studentPerformanceData = useMemo(() => {
    const students = users.filter(u => u.role === Role.Student);
    
    return students.map(student => {
      const studentSessions = sessions.filter(
        s => s.studentId === student.id && s.status === SessionStatus.Completed && typeof s.studentMarks === 'number'
      );

      const totalMarks = studentSessions.reduce((acc, s) => acc + (s.studentMarks || 0), 0);
      const averageMarks = studentSessions.length > 0 ? totalMarks / studentSessions.length : null;

      return {
        id: student.id,
        name: student.name,
        completedSessions: studentSessions.length,
        averageMarks,
      };
    }).sort((a, b) => (b.averageMarks ?? -1) - (a.averageMarks ?? -1)); // Sort by average marks descending
  }, [users, sessions]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Student Performance Report</h2>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed Sessions (with marks)</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Marks</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {studentPerformanceData.map(student => (
              <tr key={student.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.completedSessions}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700">
                  {student.averageMarks !== null ? `${student.averageMarks.toFixed(2)}%` : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentPerformance;