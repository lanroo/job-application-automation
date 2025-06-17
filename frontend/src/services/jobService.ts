import { api } from './api';
import type { Job, JobFilters } from '../types/job';
import type { JobStats, RecentActivity, ScrapersStatusData } from '../hooks/useJobs';

export const jobService = {
  // Buscar todos os jobs com filtros opcionais
  getJobs: async (filters?: JobFilters) => {
    const { data } = await api.get<Job[]>('/jobs', { params: filters });
    return data;
  },

  // Buscar um job específico
  getJob: async (id: string) => {
    const { data } = await api.get<Job>(`/jobs/${id}`);
    return data;
  },

  // Buscar estatísticas dos jobs
  getStats: async () => {
    const { data } = await api.get<JobStats>('/jobs/stats');
    return data;
  },

  // Atualizar status de um job
  updateJobStatus: async (id: string, status: Job['status']) => {
    const { data } = await api.patch<Job>(`/jobs/${id}/status`, { status });
    return data;
  },

  // Adicionar um novo job manualmente
  createJob: async (job: Omit<Job, 'id'>) => {
    const { data } = await api.post<Job>('/jobs', job);
    return data;
  },

  // Excluir um job
  deleteJob: async (id: string) => {
    await api.delete(`/jobs/${id}`);
  },

  // Buscar atividades recentes
  getRecentActivity: async () => {
    const { data } = await api.get<RecentActivity[]>('/jobs/recent-activity');
    return data;
  },

  getScrapersStatus: async () => {
    const { data } = await api.get<ScrapersStatusData>('/scrapers/status');
    return data;
  },
}; 