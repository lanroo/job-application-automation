import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

// Keys para o cache do React Query
const JOBS_KEY = 'jobs';
const JOB_STATS_KEY = 'jobStats';
const RECENT_ACTIVITY_KEY = 'recentActivity';

const api = axios.create({
  baseURL: 'http://localhost:5000',
});

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source: string;
  posted_date: string;
  salary_range?: string;
  technologies: string[];
  status?: string;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  per_page: number;
}

export interface JobFilters {
  query?: string;
  location?: string;
  technologies?: string[];
  remote_only?: boolean;
  page?: number;
  per_page?: number;
}

interface UseJobsResult {
  jobs: Job[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

interface UseJobsParams {
  query?: string;
  location?: string;
  page?: number;
  pageSize?: number;
}

export const useJobs = (filters?: JobFilters): UseJobsResult => {
  const { data, isLoading, error, refetch } = useQuery<JobsResponse, Error>({
    queryKey: ['jobs', filters],
    queryFn: async () => {
      const response = await api.get('/jobs', { params: filters });
      return response.data;
    },
  });

  return {
    jobs: data?.jobs || [],
    loading: isLoading,
    error: error || null,
    refetch,
  };
}

export interface JobStats {
  total: number;
  applied: number;
  interviewing: number;
  accepted: number;
  rejected: number;
}

export interface RecentActivity {
  id: string;
  type: 'application' | 'interview' | 'offer' | 'rejection';
  jobId: string;
  jobTitle: string;
  company: string;
  date: string;
  description: string;
  message: string;
  timestamp: string;
  status: 'new' | 'processed';
}

export interface ScrapersStatusData {
  linkedin: {
    status: 'running' | 'stopped' | 'error';
    lastRun: string;
    jobsFound: number;
  };
  google: {
    status: 'running' | 'stopped' | 'error';
    lastRun: string;
    jobsFound: number;
  };
  email_discovery: {
    status: 'running' | 'stopped' | 'error';
    lastRun: string;
    jobsFound: number;
  };
}

export function useScrapersStatus() {
  return useQuery<ScrapersStatusData>({
    queryKey: ['scrapers-status'],
    queryFn: async () => {
      const response = await api.get('/scrapers/status');
      return response.data;
    },
    refetchInterval: 5000 // Atualiza a cada 5 segundos
  });
}

export const useJobStats = () => {
  return useQuery<JobStats>({
    queryKey: ['jobStats'],
    queryFn: async () => {
      const response = await api.get('/jobs/stats');
      return response.data;
    },
  });
};

export const useRecentActivity = () => {
  return useQuery<RecentActivity[]>({
    queryKey: ['recentActivity'],
    queryFn: async () => {
      const response = await api.get('/jobs/activity');
      return response.data;
    },
  });
};

export const useJob = (id: string) => {
  return useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const { data } = await api.get<Job>(`/jobs/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export function useUpdateJobStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await api.patch(`/jobs/${id}/status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_STATS_KEY] });
      queryClient.invalidateQueries({ queryKey: [RECENT_ACTIVITY_KEY] });
    },
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (job: Omit<Job, 'id'>) => {
      const response = await api.post('/jobs', job);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_STATS_KEY] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/jobs/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_STATS_KEY] });
    },
  });
}

interface SearchJobsResponse {
  id: string;
  title: string;
  company: string;
}

export const useSearchJobs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (query: string) => {
      const { data } = await api.post<SearchJobsResponse[]>('/jobs/search', { query });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
    },
  });
}; 