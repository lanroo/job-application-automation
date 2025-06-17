export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  type: string;  // remote, onsite, hybrid
  salary_range?: string;
  technologies: string[];
  requirements: string[];
  source: string;  // linkedin, indeed, wellfound
  posted_date: string;
  status: 'new' | 'applied' | 'interviewing' | 'rejected' | 'accepted';
  url?: string;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  pageSize: number;
}

export interface JobFilters {
  query?: string;
  location?: string;
  technologies?: string[];
  remote_only?: boolean;
  page?: number;
  per_page?: number;
} 