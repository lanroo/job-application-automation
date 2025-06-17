export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary?: string;
  url: string;
  source: 'LinkedIn' | 'Google';
  status: 'new' | 'applied' | 'interviewing' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface JobFilters {
  query?: string;
  location?: string;
  source?: Job['source'];
  status?: Job['status'];
  page?: number;
  limit?: number;
} 