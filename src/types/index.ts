export type Personnel = {
  id: string;
  name: string;
  avatarUrl: string;
  position: string;
  department: string;
  joinDate: string; 
};

export type EvaluationCriteria = 'punctuality' | 'proactivity' | 'teamwork' | 'communication' | 'competency';

export type Evaluation = {
  id: string;
  personnelId: string;
  personnelName: string;
  evaluator: string;
  date: string;
  scores: Record<EvaluationCriteria, number>;
  averageScore: number;
};

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  date: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'Gerente';
};
