import React, { useState } from 'react';
import { aiService } from '../../services/aiService';
import { Button, Card, Typography, Box, CircularProgress, Alert } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

interface JobAIAssistantProps {
  jobTitle: string;
  company: string;
  description: string;
  requirements: string[];
}

export const JobAIAssistant: React.FC<JobAIAssistantProps> = ({
  jobTitle,
  company,
  description,
  requirements,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const handleAnalyzeJob = async () => {
    setLoading(true);
    setError(null);
    setActiveAction('analyze');
    
    try {
      const response = await aiService.analyzeJob(description);
      if (response.success && response.content) {
        setAiResponse(response.content);
      } else {
        setError(response.error || 'Erro ao analisar a vaga');
      }
    } catch (err) {
      setError('Erro ao conectar com o serviço de IA');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    setLoading(true);
    setError(null);
    setActiveAction('coverLetter');

    try {
      const response = await aiService.generateCoverLetter({
        jobTitle,
        company,
        requirements,
        experience: '2 anos como desenvolvedor' // TODO: Pegar do perfil do usuário
      });
      
      if (response.success && response.content) {
        setAiResponse(response.content);
      } else {
        setError(response.error || 'Erro ao gerar carta');
      }
    } catch (err) {
      setError('Erro ao conectar com o serviço de IA');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomizeResume = async () => {
    setLoading(true);
    setError(null);
    setActiveAction('resume');

    try {
      const response = await aiService.customizeResume({
        jobDescription: description,
        currentResume: 'TODO: Pegar currículo do usuário' // TODO: Implementar
      });
      
      if (response.success && response.content) {
        setAiResponse(response.content);
      } else {
        setError(response.error || 'Erro ao customizar currículo');
      }
    } catch (err) {
      setError('Erro ao conectar com o serviço de IA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ p: 2, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        <AutoAwesomeIcon sx={{ mr: 1 }} />
        Assistente IA
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button
          variant={activeAction === 'analyze' ? 'contained' : 'outlined'}
          onClick={handleAnalyzeJob}
          disabled={loading}
        >
          Analisar Vaga
        </Button>
        
        <Button
          variant={activeAction === 'coverLetter' ? 'contained' : 'outlined'}
          onClick={handleGenerateCoverLetter}
          disabled={loading}
        >
          Gerar Carta
        </Button>
        
        <Button
          variant={activeAction === 'resume' ? 'contained' : 'outlined'}
          onClick={handleCustomizeResume}
          disabled={loading}
        >
          Adaptar Currículo
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {aiResponse && !loading && (
        <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
          <Typography
            component="pre"
            sx={{
              whiteSpace: 'pre-wrap',
              fontFamily: 'monospace',
              fontSize: '0.9rem'
            }}
          >
            {aiResponse}
          </Typography>
        </Card>
      )}
    </Card>
  );
}; 