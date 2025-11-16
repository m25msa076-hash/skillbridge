import { Role, Session, SessionStatus, Subject, User, SubjectFeedback } from '../types';

// --- MOCK DATABASE ---
let users: User[] = [
  { id: 'student1', name: 'Aditya Sharma', role: Role.Student },
  { id: 'student2', name: 'Priya Singh', role: Role.Student },
  { id: 'educator1', name: 'Dr. Ananya Reddy', role: Role.Educator, isVerified: true, skills: ['subj1', 'subj3'] },
  { id: 'educator2', name: 'Rohan Mehta', role: Role.Educator, isVerified: false, skills: ['subj2', 'subj4'] },
  { id: 'educator3', name: 'Priya Patel', role: Role.Educator, isVerified: true, skills: ['subj1', 'subj5'] },
  { id: 'hr1', name: 'Sameer Khan', role: Role.HRAdmin },
];

let subjects: Subject[] = [
  { id: 'subj1', name: 'Advanced Excel', description: 'Master pivot tables, VLOOKUP, and macros.', cost_per_hour: 1500 },
  { id: 'subj2', name: 'Intro to AI', description: 'Understand the fundamentals of Artificial Intelligence.', cost_per_hour: 2500 },
  { id: 'subj3', name: 'Public Speaking', description: 'Conquer your fears and deliver compelling presentations.', cost_per_hour: 2000 },
  { id: 'subj4', name: 'Web Development Basics', description: 'Learn HTML, CSS, and JavaScript from scratch.', cost_per_hour: 3000 },
  { id: 'subj5', name: 'Data Visualization with D3', description: 'Create stunning interactive charts and graphs.', cost_per_hour: 3500 },
];

let sessions: Session[] = [
  { id: 'sess1', studentId: 'student1', educatorId: 'educator1', subjectId: 'subj1', sessionTime: '2024-08-10T10:00:00Z', status: SessionStatus.Completed, rating: 5, feedback: 'Dr. Reddy was fantastic! Explained everything clearly.', studentMarks: 95 },
  { id: 'sess2', studentId: 'student1', educatorId: 'educator3', subjectId: 'subj1', sessionTime: '2024-08-12T14:00:00Z', status: SessionStatus.Confirmed },
  { id: 'sess3', studentId: 'student2', educatorId: 'educator1', subjectId: 'subj3', sessionTime: '2024-08-15T11:00:00Z', status: SessionStatus.Pending },
  { id: 'sess4', studentId: 'student2', educatorId: 'educator2', subjectId: 'subj2', sessionTime: '2024-08-05T09:00:00Z', status: SessionStatus.Completed, rating: 4, feedback: 'Good intro, but a bit fast-paced.', studentMarks: 82 },
];

let subjectFeedbacks: SubjectFeedback[] = [];

const simulateDelay = <T,>(data: T): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), 500));
};

// --- API FUNCTIONS ---
export const api = {
  getUsers: () => simulateDelay(users),
  getUserById: (id: string) => simulateDelay(users.find(u => u.id === id)),
  getSubjects: () => simulateDelay(subjects),
  getSubjectById: (id: string) => simulateDelay(subjects.find(s => s.id === id)),
  getSessions: () => simulateDelay(sessions),
  getSubjectFeedbacks: () => simulateDelay(subjectFeedbacks),
  
  getEducatorsBySubject: (subjectId: string) => {
    const educators = users.filter(u => u.role === Role.Educator && u.isVerified && u.skills?.includes(subjectId));
    return simulateDelay(educators);
  },

  updateUser: (updatedUser: User) => {
    users = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    return simulateDelay(updatedUser);
  },

  addUser: (newUser: Omit<User, 'id'>) => {
    const userWithId = { ...newUser, id: `${newUser.role}${Date.now()}` };
    users.push(userWithId);
    return simulateDelay(userWithId);
  },

  removeUser: (userId: string) => {
    users = users.filter(u => u.id !== userId);
    return simulateDelay({ success: true });
  },

  updateSubject: (updatedSubject: Subject) => {
    subjects = subjects.map(s => s.id === updatedSubject.id ? updatedSubject : s);
    return simulateDelay(updatedSubject);
  },
  
  addSubject: (newSubject: Omit<Subject, 'id'>) => {
    const subjectWithId = { ...newSubject, id: `subj${Date.now()}` };
    subjects.push(subjectWithId);
    return simulateDelay(subjectWithId);
  },

  removeSubject: (subjectId: string) => {
    subjects = subjects.filter(s => s.id !== subjectId);
    // Also remove the skill from any educator that has it
    users = users.map(u => {
        if (u.skills?.includes(subjectId)) {
            return { ...u, skills: u.skills.filter(sId => sId !== subjectId) };
        }
        return u;
    });
    return simulateDelay({ success: true });
  },
  
  updateSession: (updatedSession: Session) => {
    sessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
    return simulateDelay(updatedSession);
  },

  addSession: (newSession: Omit<Session, 'id'>) => {
    const sessionWithId = { ...newSession, id: `sess${Date.now()}` };
    sessions.push(sessionWithId);
    return simulateDelay(sessionWithId);
  },

  removeSession: (sessionId: string) => {
    sessions = sessions.filter(s => s.id !== sessionId);
    return simulateDelay({ success: true });
  },

  addSubjectFeedback: (newFeedback: Omit<SubjectFeedback, 'id'>) => {
    const feedbackWithId = { ...newFeedback, id: `subf${Date.now()}` };
    subjectFeedbacks.push(feedbackWithId);
    return simulateDelay(feedbackWithId);
  }
};