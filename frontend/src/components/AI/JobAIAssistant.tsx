import React, { useState } from 'react';
import { aiService } from '../../services/aiService';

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
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <h2 className="text-xl font-semibold">Assistente IA</h2>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeAction === 'analyze'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-blue-500 border border-blue-500 hover:bg-blue-50'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleAnalyzeJob}
          disabled={loading}
        >
          Analisar Vaga
        </button>
        
        <button
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeAction === 'coverLetter'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-blue-500 border border-blue-500 hover:bg-blue-50'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleGenerateCoverLetter}
          disabled={loading}
        >
          Gerar Carta
        </button>
        
        <button
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeAction === 'resume'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-blue-500 border border-blue-500 hover:bg-blue-50'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleCustomizeResume}
          disabled={loading}
        >
          Adaptar Currículo
        </button>
      </div>

      {loading && (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-4">
          {error}
        </div>
      )}

      {aiResponse && !loading && (
        <div className="bg-gray-50 rounded-lg p-4">
          <pre className="whitespace-pre-wrap font-mono text-sm text-gray-700">
            {aiResponse}
          </pre>
        </div>
      )}
    </div>
  );
}; 