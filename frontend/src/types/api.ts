export type JobStatus = 'new' | 'applied' | 'interviewing' | 'accepted' | 'rejected';
export type JobSource = 'LinkedIn' | 'Google Jobs' | 'Indeed' | 'Wellfound' | 'Manual';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  status: JobStatus;
  source: JobSource;
  posted_date: string;
  salary_range?: string;
  technologies: string[];
  created_at: string;
  updated_at: string;
}

export interface JobStats {
  total: number;
  applied: number;
  interviewing: number;
  success_rate: number;
  companies_reached: number;
  locations: number;
}

export interface Activity {
  id: string;
  type: 'application' | 'response' | 'interview' | 'offer';
  message: string;
  created_at: string;
}

export interface JobFilters {
  query?: string;
  location?: string;
  technologies?: string[];
  remote_only?: boolean;
  page?: number;
  per_page?: number;
} 