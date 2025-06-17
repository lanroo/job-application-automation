export type JobStatus = 'new' | 'applied' | 'interviewing' | 'accepted' | 'rejected';
export type JobSource = 'LinkedIn' | 'Google Jobs' | 'Manual';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  status: JobStatus;
  source: JobSource;
  created_at: string;
  updated_at: string;
}

export interface JobStats {
  total: number;
  applied: number;
  interviewing: number;
  success_rate: number;
}

export interface Activity {
  id: string;
  message: string;
  status: JobStatus;
  timestamp: string;
}

export interface JobFilters {
  status?: JobStatus;
  company?: string;
  location?: string;
  source?: JobSource;
} 