import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobService, type Job, type JobFilters, type JobStats } from '../services/jobService';
import axios from 'axios';
import type { Activity } from '../types/api';

// Keys para o cache do React Query
const JOBS_KEY = 'jobs';
const JOB_STATS_KEY = 'jobStats';
const RECENT_ACTIVITY_KEY = 'recentActivity';

const api = axios.create({
  baseURL: 'http://localhost:5000',
});

export const useJobs = (filters?: JobFilters) => {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: async () => {
      const { data } = await api.get<Job[]>('/jobs', { params: filters });
      return data;
    },
  });
};

export interface JobStats {
  total: number;
  applied: number;
  success_rate: number;
  companies_reached: number;
  locations: number;
}

export interface RecentActivity {
  id: string;
  message: string;
  timestamp: string;
  status: 'new' | 'applied' | 'interviewing' | 'accepted' | 'rejected';
  action?: {
    type: 'apply' | 'schedule' | 'view';
    label: string;
  };
}

export interface ScraperStatus {
  status: 'running' | 'idle' | 'error';
  jobs_found: number;
  last_run: string;
}

export interface ScrapersStatusData {
  linkedin: ScraperStatus;
  google: ScraperStatus;
  email_discovery: ScraperStatus;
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

export const useScrapersStatus = () => {
  return useQuery<ScrapersStatusData>({
    queryKey: ['scrapersStatus'],
    queryFn: () => jobService.getScrapersStatus(),
    refetchInterval: 5000, // Atualiza a cada 5 segundos quando os scrapers estão rodando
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