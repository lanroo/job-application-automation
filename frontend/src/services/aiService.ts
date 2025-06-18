import axios from 'axios';

const API_URL = 'http://localhost:8000/api/ai';

// Tipos para as respostas da IA
export interface AIResponse {
  success: boolean;
  content?: string;
  error?: string;
}

export interface CoverLetterRequest {
  jobTitle: string;
  company: string;
  requirements: string[];
  experience: string;
}

export interface ResumeCustomizationRequest {
  jobDescription: string;
  currentResume: string;
}

class AIService {
  /**
   * Gera uma carta de apresentação personalizada
   */
  async generateCoverLetter(request: CoverLetterRequest): Promise<AIResponse> {
    try {
      const { data } = await axios.post(`${API_URL}/generate-cover-letter`, {
        job_title: request.jobTitle,
        company: request.company,
        requirements: request.requirements,
        experience: request.experience
      });
      return data;
    } catch (error) {
      console.error('Erro ao gerar carta:', error);
      return {
        success: false,
        error: 'Erro ao gerar carta de apresentação. Tente novamente.'
      };
    }
  }

  /**
   * Analisa uma vaga e sugere melhorias para o currículo
   */
  async customizeResume(request: ResumeCustomizationRequest): Promise<AIResponse> {
    try {
      const { data } = await axios.post(`${API_URL}/customize-resume`, {
        job_description: request.jobDescription,
        current_resume: request.currentResume
      });
      return data;
    } catch (error) {
      console.error('Erro ao customizar currículo:', error);
      return {
        success: false,
        error: 'Erro ao analisar e customizar currículo. Tente novamente.'
      };
    }
  }

  /**
   * Analisa uma vaga e dá insights
   */
  async analyzeJob(jobDescription: string): Promise<AIResponse> {
    try {
      const { data } = await axios.post(`${API_URL}/analyze-job`, {
        job_description: jobDescription
      });
      return data;
    } catch (error) {
      console.error('Erro ao analisar vaga:', error);
      return {
        success: false,
        error: 'Erro ao analisar a vaga. Tente novamente.'
      };
    }
  }

  /**
   * Gera uma resposta para email de recrutador
   */
  async generateEmailResponse(recruiterEmail: string): Promise<AIResponse> {
    try {
      const prompt = `
        Ajude-me a responder este email de forma profissional:
        
        ${recruiterEmail}
        
        A resposta deve ser:
        1. Profissional e cortês
        2. Clara e objetiva
        3. Em português formal
        4. Demonstrar interesse e entusiasmo
      `;

      const result = await this.model.generateContent(prompt);
      return {
        success: true,
        content: result.response.text()
      };
    } catch (error) {
      console.error('Erro ao gerar resposta:', error);
      return {
        success: false,
        error: 'Erro ao gerar resposta ao email. Tente novamente.'
      };
    }
  }
}

export const aiService = new AIService(); 