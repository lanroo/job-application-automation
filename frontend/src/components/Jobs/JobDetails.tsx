import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Stack,
  Box,
  Link,
  Divider,
} from '@mui/material';
import {
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Job } from '../../types/job';

interface JobDetailsProps {
  job: Job;
}

export const JobDetails: React.FC<JobDetailsProps> = ({ job }) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          {job.title}
        </Typography>

        <Stack spacing={2}>
          {/* Company and Location */}
          <Stack spacing={2}>
            <Box display="flex" alignItems="center" gap={1}>
              <BusinessIcon color="action" />
              <Typography variant="body1">{job.company}</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <LocationIcon color="action" />
              <Typography variant="body1">{job.location}</Typography>
            </Box>
            {job.salary_range && (
              <Box display="flex" alignItems="center" gap={1}>
                <MoneyIcon color="action" />
                <Typography variant="body1">{job.salary_range}</Typography>
              </Box>
            )}
            <Box display="flex" alignItems="center" gap={1}>
              <CalendarIcon color="action" />
              <Typography variant="body1">
                Publicado em {format(new Date(job.posted_date), "d 'de' MMMM", { locale: ptBR })}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <LinkIcon color="action" />
              <Link href={job.url} target="_blank" rel="noopener noreferrer">
                Ver vaga original
              </Link>
            </Box>
          </Stack>

          <Divider />

          {/* Technologies */}
          <div>
            <Typography variant="subtitle1" gutterBottom fontWeight="medium">
              Tecnologias
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {job.technologies.map((tech) => (
                <Chip
                  key={tech}
                  label={tech}
                  size="small"
                  sx={{
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    marginBottom: 1,
                  }}
                />
              ))}
            </Stack>
          </div>

          <Divider />

          {/* Description */}
          <div>
            <Typography variant="subtitle1" gutterBottom fontWeight="medium">
              Descrição
            </Typography>
            <Typography
              variant="body2"
              sx={{
                whiteSpace: 'pre-wrap',
                '& ul': { paddingLeft: 2, marginY: 1 },
                '& li': { marginY: 0.5 },
              }}
            >
              {job.description}
            </Typography>
          </div>

          {/* Requirements if available */}
          {job.requirements && (
            <>
              <Divider />
              <div>
                <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                  Requisitos
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    '& ul': { paddingLeft: 2, marginY: 1 },
                    '& li': { marginY: 0.5 },
                  }}
                >
                  {job.requirements}
                </Typography>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => {
                // TODO: Implement apply functionality
                console.log('Apply to job:', job.id);
              }}
            >
              Candidatar-se
            </Button>
            <Button
              variant="outlined"
              color="primary"
              fullWidth
              onClick={() => {
                // TODO: Implement save functionality
                console.log('Save job:', job.id);
              }}
            >
              Salvar
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}; 