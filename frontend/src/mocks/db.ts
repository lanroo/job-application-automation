import { factory, primaryKey } from '@mswjs/data';
import { faker } from '@faker-js/faker';

// Criar banco de dados mock
export const db = factory({
  job: {
    id: primaryKey(String),
    title: String,
    company: String,
    location: String,
    description: String,
    url: String,
    status: String,
    source: String,
    created_at: String,
    updated_at: String,
  },
  activity: {
    id: primaryKey(String),
    message: String,
    status: String,
    timestamp: String,
  },
});

// Gerar dados iniciais
const jobStatuses = ['new', 'applied', 'interviewing', 'accepted', 'rejected'] as const;
const jobSources = ['LinkedIn', 'Google Jobs', 'Manual'] as const;

// Criar 20 jobs mock
Array.from({ length: 20 }).forEach(() => {
  const status = jobStatuses[Math.floor(Math.random() * jobStatuses.length)];
  const createdAt = faker.date.past().toISOString();
  
  db.job.create({
    id: faker.string.uuid(),
    title: faker.person.jobTitle(),
    company: faker.company.name(),
    location: faker.location.city() + ', ' + faker.location.country(),
    description: faker.lorem.paragraphs(2),
    url: faker.internet.url(),
    status,
    source: jobSources[Math.floor(Math.random() * jobSources.length)],
    created_at: createdAt,
    updated_at: status === 'new' ? createdAt : faker.date.recent().toISOString(),
  });
});

// Criar 10 atividades mock
Array.from({ length: 10 }).forEach(() => {
  const status = jobStatuses[Math.floor(Math.random() * jobStatuses.length)];
  const company = faker.company.name();
  let message = '';

  switch (status) {
    case 'new':
      message = `Nova vaga encontrada: ${faker.person.jobTitle()} na ${company}`;
      break;
    case 'applied':
      message = `Candidatura enviada para ${faker.person.jobTitle()} na ${company}`;
      break;
    case 'interviewing':
      message = `Entrevista agendada para vaga de ${faker.person.jobTitle()} na ${company}`;
      break;
    case 'accepted':
      message = `Oferta recebida para ${faker.person.jobTitle()} na ${company}`;
      break;
    case 'rejected':
      message = `Candidatura não aprovada para ${faker.person.jobTitle()} na ${company}`;
      break;
  }

  db.activity.create({
    id: faker.string.uuid(),
    message,
    status,
    timestamp: faker.date.recent().toISOString(),
  });
}); 