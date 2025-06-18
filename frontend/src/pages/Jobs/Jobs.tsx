import React, { useState } from 'react';
import { useJobs } from '../../hooks/useJobs';
import { Job } from '../../types/job';
import { JobDetails } from '../../components/Jobs/JobDetails';
import { JobAIAssistant } from '../../components/AI/JobAIAssistant';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Chip } from '@mui/material';

export const Jobs: React.FC = () => {
  const { jobs, loading, error } = useJobs();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const columns: GridColDef[] = [
    { 
      field: 'title', 
      headerName: 'Título', 
      flex: 1,
      minWidth: 200 
    },
    { 
      field: 'company', 
      headerName: 'Empresa', 
      flex: 1,
      minWidth: 150 
    },
    {
      field: 'technologies',
      headerName: 'Tecnologias',
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <div className="flex gap-1 overflow-x-auto py-2">
          {params.value.map((tech: string) => (
            <Chip
              key={tech}
              label={tech}
              size="small"
              sx={{ 
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                '&:hover': {
                  backgroundColor: '#DBEAFE'
                }
              }}
            />
          ))}
        </div>
      ),
    },
    { 
      field: 'location', 
      headerName: 'Localização', 
      flex: 1,
      minWidth: 150 
    },
    { 
      field: 'type', 
      headerName: 'Tipo', 
      width: 130 
    },
    {
      field: 'salary_range',
      headerName: 'Faixa Salarial',
      flex: 1,
      minWidth: 150,
      renderCell: (params) => (
        <span className="text-blue-600 font-medium">
          {params.value || 'Não informado'}
        </span>
      ),
    },
  ];

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-red-600">{error.toString()}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Vagas Disponíveis</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Tabela de Vagas */}
        <div className="bg-white rounded-lg shadow">
          <div style={{ height: 600 }}>
            <DataGrid
              rows={jobs}
              columns={columns}
              loading={loading}
              disableRowSelectionOnClick
              onRowClick={(params) => setSelectedJob(params.row as Job)}
              sx={{
                border: 'none',
                '& .MuiDataGrid-row': {
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: '#F9FAFB'
                  },
                  '&.Mui-selected': {
                    backgroundColor: '#EFF6FF',
                    '&:hover': {
                      backgroundColor: '#DBEAFE'
                    }
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Detalhes da Vaga e IA */}
        <div className="space-y-8">
          {selectedJob ? (
            <>
              <JobDetails job={selectedJob} />
              <JobAIAssistant
                jobTitle={selectedJob.title}
                company={selectedJob.company}
                description={selectedJob.description}
                requirements={selectedJob.requirements}
              />
            </>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
              Selecione uma vaga para ver mais detalhes
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 