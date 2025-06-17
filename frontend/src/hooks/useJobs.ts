import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobService, type Job, type JobFilters, type JobStats } from '../services/jobService';
import axios from 'axios';
import type { Activity } from '../types/api';
import { api } from '../services/api';
import type { JobsResponse } from '../types/job';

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
  source: string; // Indica de qual plataforma a vaga veio
  posted_date: string;
  salary_range?: string;
  technologies: string[];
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
    queryFn: () => jobService.getJobs(filters),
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
}

export interface ScrapersStatusData {
  linkedin: {
    status: 'running' | 'stopped' | 'error';
    lastRun: string;
    jobsFound: number;
  };
  indeed: {
    status: 'running' | 'stopped' | 'error';
    lastRun: string;
    jobsFound: number;
  };
  wellfound: {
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
    queryFn: () => jobService.getStats(),
  });
};

export const useRecentActivity = () => {
  return useQuery<RecentActivity[]>({
    queryKey: ['recentActivity'],
    queryFn: () => jobService.getRecentActivity(),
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
    mutationFn: ({ id, status }: { id: string; status: Job['status'] }) =>
      jobService.updateJobStatus(id, status),
    onSuccess: () => {
      // Invalidar queries para atualizar os dados
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_STATS_KEY] });
      queryClient.invalidateQueries({ queryKey: [RECENT_ACTIVITY_KEY] });
    },
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (job: Omit<Job, 'id' | 'created_at' | 'updated_at'>) =>
      jobService.createJob(job),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [JOBS_KEY] });
      queryClient.invalidateQueries({ queryKey: [JOB_STATS_KEY] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobService.deleteJob(id),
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
      // Invalidar queries para atualizar os dados
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobStats'] });
      queryClient.invalidateQueries({ queryKey: ['recentActivity'] });
      queryClient.invalidateQueries({ queryKey: ['scrapersStatus'] });
    },
  });
};

interface DiscoverEmailResponse {
  company: string;
  email: string;
  confidence: number;
}

export const useDiscoverEmail = () => {
  return useMutation({
    mutationFn: async (company: string) => {
      const { data } = await api.post<DiscoverEmailResponse>('/companies/discover-email', { company });
      return data;
    },
  });
};

interface ApplyToJobResponse {
  success: boolean;
  message: string;
}

export const useApplyToJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId: string) => {
      const { data } = await api.post<ApplyToJobResponse>(`/jobs/${jobId}/apply`);
      return data;
    },
    onSuccess: () => {
      // Invalidar queries para atualizar os dados
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobStats'] });
      queryClient.invalidateQueries({ queryKey: ['recentActivity'] });
    },
  });
}; 