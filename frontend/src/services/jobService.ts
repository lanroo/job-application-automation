import { api } from './api';
import type { Job, JobsResponse } from '../types/job';
import type { JobStats, RecentActivity, ScrapersStatusData } from '../hooks/useJobs';

export interface JobFilters {
  query?: string;
  location?: string;
  page?: number;
  pageSize?: number;
}

class JobService {
  async getJobs(filters: JobFilters = {}): Promise<JobsResponse> {
    const response = await api.get<JobsResponse>('/jobs', {
      params: filters
    });
    return response.data;
  }

  async getJob(id: string): Promise<Job> {
    const response = await api.get<Job>(`/jobs/${id}`);
    return response.data;
  }

  async saveJob(job: Omit<Job, 'id'>): Promise<Job> {
    const response = await api.post<Job>('/jobs', job);
    return response.data;
  }

  async updateJob(id: string, job: Partial<Job>): Promise<Job> {
    const response = await api.put<Job>(`/jobs/${id}`, job);
    return response.data;
  }

  async deleteJob(id: string): Promise<void> {
    await api.delete(`/jobs/${id}`);
  }

  async getStats(): Promise<JobStats> {
    const response = await api.get<JobStats>('/jobs/stats');
    return response.data;
  }

  async getRecentActivity(): Promise<RecentActivity[]> {
    const response = await api.get<RecentActivity[]>('/jobs/recent-activity');
    return response.data;
  }

  async getScrapersStatus(): Promise<ScrapersStatusData> {
    const response = await api.get<ScrapersStatusData>('/scrapers/status');
    return response.data;
  }
}

export const jobService = new JobService(); 