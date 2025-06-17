import { http, HttpResponse, delay } from 'msw';
import { db } from './db';
import type { Job } from '../types/job';
import type { JobStats, RecentActivity, ScrapersStatusData } from '../hooks/useJobs';

const BASE_URL = 'http://localhost:5000';

// Tipos para os corpos das requisições
interface SearchJobsRequest {
  query: string;
}

interface DiscoverEmailRequest {
  company: string;
}

// Simular problemas de rede/scraping
const SIMULATED_ISSUES = {
  SLOW_RESPONSE: false,  // Respostas lentas
  RATE_LIMIT: false,     // LinkedIn bloqueando
  NO_RESULTS: false,     // Nenhuma vaga encontrada
  SERVER_ERROR: false,   // Erro no servidor
};

const jobs: Job[] = [
  {
    id: '1',
    title: 'Frontend Developer',
    company: 'TechCorp',
    location: 'São Paulo',
    description: 'We are looking for a Frontend Developer...',
    url: 'https://example.com/job/1',
    source: 'LinkedIn',
    status: 'new',
    technologies: ['React', 'TypeScript', 'Next.js'],
    salary_range: 'R$ 8.000 - R$ 12.000',
    posted_date: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Full Stack Developer',
    company: 'StartupXYZ',
    location: 'Remote',
    description: 'Join our fast-growing startup...',
    url: 'https://example.com/job/2',
    source: 'Wellfound',
    status: 'new',
    technologies: ['Node.js', 'React', 'MongoDB'],
    salary_range: 'R$ 10.000 - R$ 15.000',
    posted_date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Senior Backend Engineer',
    company: 'BigTech Inc',
    location: 'Hybrid - Rio de Janeiro',
    description: 'Looking for a senior backend engineer...',
    url: 'https://example.com/job/3',
    source: 'Indeed',
    status: 'new',
    technologies: ['Java', 'Spring Boot', 'AWS'],
    salary_range: 'R$ 15.000 - R$ 20.000',
    posted_date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'DevOps Engineer',
    company: 'CloudTech Solutions',
    location: 'Remote',
    description: 'Join our DevOps team...',
    url: 'https://example.com/job/4',
    source: 'Google Jobs',
    status: 'new',
    technologies: ['Kubernetes', 'Docker', 'AWS', 'Terraform'],
    salary_range: 'R$ 12.000 - R$ 18.000',
    posted_date: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const recentActivity: RecentActivity[] = [
  {
    id: '1',
    message: 'Nova vaga encontrada: Frontend Developer na TechCorp',
    timestamp: new Date().toISOString(),
    status: 'new',
    action: {
      type: 'apply',
      label: 'Enviar',
    },
  },
  {
    id: '2',
    message: 'Email descoberto para Backend Developer na DataSys',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: 'new',
    action: {
      type: 'apply',
      label: 'Enviar',
    },
  },
  {
    id: '3',
    message: 'Currículo enviado para FullStack Developer na WebTech',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    status: 'applied',
  },
];

const scrapersStatus: ScrapersStatusData = {
  linkedin: {
    status: 'running',
    jobs_found: 45,
    last_run: new Date(Date.now() - 1800000).toISOString(),
  },
  google: {
    status: 'idle',
    jobs_found: 32,
    last_run: new Date(Date.now() - 3600000).toISOString(),
  },
  indeed: {
    status: 'idle',
    jobs_found: 28,
    last_run: new Date(Date.now() - 5400000).toISOString(),
  },
  wellfound: {
    status: 'idle',
    jobs_found: 15,
    last_run: new Date(Date.now() - 6300000).toISOString(),
  },
  email_discovery: {
    status: 'idle',
    jobs_found: 28,
    last_run: new Date(Date.now() - 7200000).toISOString(),
  },
};

const jobStats: JobStats = {
  total: 77,
  applied: 28,
  success_rate: 85.7,
  companies_reached: 45,
  locations: 15,
};

export const handlers = [
  // Listar jobs com filtros
  http.get(`${BASE_URL}/jobs`, async ({ request }) => {
    // Simular resposta lenta
    if (SIMULATED_ISSUES.SLOW_RESPONSE) {
      await delay(3000);
    }

    // Simular rate limit
    if (SIMULATED_ISSUES.RATE_LIMIT) {
      return new HttpResponse(null, { 
        status: 429,
        statusText: 'Too Many Requests'
      });
    }

    // Simular erro no servidor
    if (SIMULATED_ISSUES.SERVER_ERROR) {
      return new HttpResponse(null, { 
        status: 500,
        statusText: 'Internal Server Error'
      });
    }

    const url = new URL(request.url);
    const status = url.searchParams.get('status') as Job['status'] | null;
    const company = url.searchParams.get('company');
    const location = url.searchParams.get('location');
    const source = url.searchParams.get('source');

    let jobs = db.job.getAll();

    // Simular nenhum resultado
    if (SIMULATED_ISSUES.NO_RESULTS) {
      jobs = [];
    } else {
      if (status) {
        jobs = jobs.filter(job => job.status === status);
      }
      if (company) {
        jobs = jobs.filter(job => job.company.toLowerCase().includes(company.toLowerCase()));
      }
      if (location) {
        jobs = jobs.filter(job => job.location.toLowerCase().includes(location.toLowerCase()));
      }
      if (source) {
        jobs = jobs.filter(job => job.source === source);
      }
    }

    return HttpResponse.json(jobs);
  }),

  // Buscar job específico
  http.get(`${BASE_URL}/jobs/:id`, ({ params }) => {
    const { id } = params;
    const job = db.job.findFirst({
      where: { id: { equals: id as string } },
    });

    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(job);
  }),

  // Atualizar status do job
  http.patch(`${BASE_URL}/jobs/:id`, async ({ request, params }) => {
    const { id } = params;
    const data = await request.json() as { status: Job['status'] };

    const job = db.job.update({
      where: { id: { equals: id as string } },
      data: { 
        status: data.status,
        updated_at: new Date().toISOString(),
      },
    });

    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }

    // Criar atividade para a atualização
    db.activity.create({
      id: crypto.randomUUID(),
      status: data.status,
      message: `Status atualizado para ${data.status} na vaga de ${job.title} na ${job.company}`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json(job);
  }),

  // Criar novo job
  http.post(`${BASE_URL}/jobs`, async ({ request }) => {
    const jobData = await request.json() as Omit<Job, 'id' | 'created_at' | 'updated_at'>;
    const now = new Date().toISOString();

    const job = db.job.create({
      id: crypto.randomUUID(),
      ...jobData,
      created_at: now,
      updated_at: now,
    });

    // Criar atividade para o novo job
    db.activity.create({
      id: crypto.randomUUID(),
      status: 'new',
      message: `Nova vaga adicionada: ${job.title} na ${job.company}`,
      timestamp: now,
    });

    return new HttpResponse(null, { status: 201 });
  }),

  // Excluir job
  http.delete(`${BASE_URL}/jobs/:id`, ({ params }) => {
    const { id } = params;
    const job = db.job.delete({
      where: { id: { equals: id as string } },
    });

    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }

    return new HttpResponse(null, { status: 204 });
  }),

  // Buscar estatísticas
  http.get(`${BASE_URL}/jobs/stats`, () => {
    const jobs = db.job.getAll();
    const total = jobs.length;
    const applied = jobs.filter(job => job.status === 'applied').length;
    const interviewing = jobs.filter(job => job.status === 'interviewing').length;
    const accepted = jobs.filter(job => job.status === 'accepted').length;

    return HttpResponse.json({
      total,
      applied,
      interviewing,
      success_rate: total > 0 ? (accepted / total) * 100 : 0,
    });
  }),

  // Buscar atividades recentes
  http.get(`${BASE_URL}/jobs/recent-activity`, () => {
    const activities = db.activity.getAll();
    const sortedActivities = activities.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return HttpResponse.json(sortedActivities.slice(0, 10));
  }),

  // Iniciar busca de vagas
  http.post(`${BASE_URL}/jobs/search`, async ({ request }) => {
    const { query } = await request.json() as SearchJobsRequest;
    
    // Simular delay do scraping
    await delay(2000);

    // Simular novas vagas encontradas
    const newJobs = Array.from({ length: 5 }).map(() => ({
      id: crypto.randomUUID(),
      title: `${query} Developer`,
      company: db.job.create({ 
        id: crypto.randomUUID(),
        title: `${query} Developer`,
        company: 'Nova Empresa',
        location: 'São Paulo, SP',
        description: 'Nova vaga encontrada pelo scraper',
        url: 'https://linkedin.com/jobs/1',
        status: 'new',
        source: 'LinkedIn',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).company,
    }));

    return HttpResponse.json(newJobs);
  }),

  // Status dos scrapers
  http.get(`${BASE_URL}/scrapers/status`, () => {
    return HttpResponse.json({
      linkedin: {
        status: 'running',
        jobs_found: 25,
        last_run: new Date().toISOString(),
      },
      google: {
        status: 'idle',
        jobs_found: 15,
        last_run: new Date(Date.now() - 3600000).toISOString(),
      },
      email_discovery: {
        status: 'idle',
        emails_found: 8,
        last_run: new Date(Date.now() - 7200000).toISOString(),
      },
    });
  }),

  // Descobrir email da empresa
  http.post(`${BASE_URL}/companies/discover-email`, async ({ request }) => {
    const { company } = await request.json() as DiscoverEmailRequest;
    
    // Simular delay da descoberta de email
    await delay(1500);

    // 70% de chance de encontrar o email
    if (Math.random() > 0.3) {
      return HttpResponse.json({
        company,
        email: `jobs@${company.toLowerCase().replace(/\s+/g, '')}.com`,
        confidence: Math.random() * 100,
      });
    }

    return new HttpResponse(null, { status: 404 });
  }),

  // Enviar currículo
  http.post(`${BASE_URL}/jobs/:id/apply`, async ({ params }) => {
    const { id } = params;
    
    // Simular delay do envio
    await delay(1000);

    const job = db.job.update({
      where: { id: { equals: id as string } },
      data: { 
        status: 'applied',
        updated_at: new Date().toISOString(),
      },
    });

    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }

    // Criar atividade para o envio
    db.activity.create({
      id: crypto.randomUUID(),
      status: 'applied',
      message: `Currículo enviado para vaga de ${job.title} na ${job.company}`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json({
      success: true,
      message: 'Currículo enviado com sucesso',
    });
  }),

  http.get('/api/jobs', () => {
    return HttpResponse.json(jobs);
  }),

  http.get('/api/jobs/stats', () => {
    return HttpResponse.json(jobStats);
  }),

  http.patch('/api/jobs/:id/status', async ({ params, request }) => {
    const job = db.job.findFirst({
      where: { id: { equals: params.id as string } },
    });
    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }
    const body = await request.json() as { status: Job['status'] };
    const updatedJob = db.job.update({
      where: { id: { equals: params.id as string } },
      data: {
        status: body.status,
        updated_at: new Date().toISOString(),
      },
    });
    return HttpResponse.json(updatedJob);
  }),

  http.post('/api/jobs', async ({ request }) => {
    const jobData = await request.json() as Omit<Job, 'id' | 'created_at' | 'updated_at'>;
    const now = new Date().toISOString();
    const newJob = db.job.create({
      id: crypto.randomUUID(),
      ...jobData,
      created_at: now,
      updated_at: now,
    });
    return HttpResponse.json(newJob);
  }),

  http.delete('/api/jobs/:id', ({ params }) => {
    const job = db.job.delete({
      where: { id: { equals: params.id as string } },
    });
    if (!job) {
      return new HttpResponse(null, { status: 404 });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/jobs/recent-activity', () => {
    return HttpResponse.json(recentActivity);
  }),

  http.get('/api/scrapers/status', () => {
    return HttpResponse.json(scrapersStatus);
  }),
]; 