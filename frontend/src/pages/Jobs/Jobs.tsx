import React, { useEffect, useState } from 'react';
import { Container, Typography, Card, CardContent, Grid, Chip, Box } from '@mui/material';
import { useJobs } from '../../hooks/useJobs';
import { Job } from '../../types/job';
import { JobAIAssistant } from '../../components/AI/JobAIAssistant';

export const Jobs: React.FC = () => {
  const { jobs, loading, error } = useJobs();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  if (loading) return <Typography>Carregando...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Vagas Disponíveis
      </Typography>

      <Grid container spacing={3}>
        {/* Lista de Vagas */}
        <Grid item xs={12} md={6}>
          {jobs.map((job) => (
            <Card 
              key={job.id} 
              sx={{ 
                mb: 2, 
                cursor: 'pointer',
                bgcolor: selectedJob?.id === job.id ? 'action.selected' : 'background.paper'
              }}
              onClick={() => setSelectedJob(job)}
            >
              <CardContent>
                <Typography variant="h6">{job.title}</Typography>
                <Typography color="textSecondary" gutterBottom>
                  {job.company}
                </Typography>
                
                <Box sx={{ mb: 1 }}>
                  {job.technologies.map((tech) => (
                    <Chip 
                      key={tech} 
                      label={tech} 
                      size="small" 
                      sx={{ mr: 0.5, mb: 0.5 }} 
                    />
                  ))}
                </Box>

                <Typography variant="body2" color="textSecondary">
                  {job.location} • {job.type}
                </Typography>
                
                {job.salary_range && (
                  <Typography variant="body2" color="primary">
                    {job.salary_range}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Grid>

        {/* Detalhes da Vaga e IA */}
        <Grid item xs={12} md={6}>
          {selectedJob ? (
            <>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    {selectedJob.title}
                  </Typography>
                  
                  <Typography color="textSecondary" gutterBottom>
                    {selectedJob.company}
                  </Typography>

                  <Box sx={{ mb: 2 }}>
                    {selectedJob.technologies.map((tech) => (
                      <Chip 
                        key={tech} 
                        label={tech} 
                        size="small" 
                        sx={{ mr: 0.5, mb: 0.5 }} 
                      />
                    ))}
                  </Box>

                  <Typography variant="body1" paragraph>
                    {selectedJob.description}
                  </Typography>

                  <Typography variant="subtitle1" gutterBottom>
                    Requisitos:
                  </Typography>
                  <ul>
                    {selectedJob.requirements.map((req, index) => (
                      <li key={index}>
                        <Typography variant="body2">{req}</Typography>
                      </li>
                    ))}
                  </ul>

                  {selectedJob.salary_range && (
                    <Typography variant="subtitle1" color="primary" gutterBottom>
                      Faixa Salarial: {selectedJob.salary_range}
                    </Typography>
                  )}

                  <Typography variant="body2" color="textSecondary">
                    Localização: {selectedJob.location}
                  </Typography>
                  
                  <Typography variant="body2" color="textSecondary">
                    Tipo: {selectedJob.type}
                  </Typography>
                </CardContent>
              </Card>

              {/* Componente do Assistente IA */}
              <JobAIAssistant
                jobTitle={selectedJob.title}
                company={selectedJob.company}
                description={selectedJob.description}
                requirements={selectedJob.requirements}
              />
            </>
          ) : (
            <Typography variant="subtitle1" color="textSecondary">
              Selecione uma vaga para ver mais detalhes
            </Typography>
          )}
        </Grid>
      </Grid>
    </Container>
  );
}; 