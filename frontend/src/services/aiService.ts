import { GoogleGenerativeAI } from '@google/generative-ai';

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
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    // Inicializa o Gemini
    this.genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ 
      model: "models/gemini-2.5-flash-lite-preview-06-17"
    });
  }

  /**
   * Gera uma carta de apresentação personalizada
   */
  async generateCoverLetter(request: CoverLetterRequest): Promise<AIResponse> {
    try {
      const prompt = `
        Por favor, crie uma carta de apresentação profissional usando estas informações:
        - Vaga: ${request.jobTitle}
        - Empresa: ${request.company}
        - Principais requisitos: ${request.requirements.join(', ')}
        - Minha experiência: ${request.experience}
        
        A carta deve ser:
        1. Em português
        2. Profissional mas pessoal
        3. Destacar como minha experiência se alinha com os requisitos
        4. Mostrar entusiasmo pela empresa
      `;

      const result = await this.model.generateContent(prompt);
      return {
        success: true,
        content: result.response.text()
      };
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
      const prompt = `
        Analise esta descrição de vaga e sugira como adaptar o currículo:
        
        DESCRIÇÃO DA VAGA:
        ${request.jobDescription}
        
        CURRÍCULO ATUAL:
        ${request.currentResume}
        
        Por favor:
        1. Identifique as palavras-chave principais da vaga
        2. Sugira quais experiências destacar
        3. Recomende adaptações específicas
        4. Liste habilidades que devem ser enfatizadas
      `;

      const result = await this.model.generateContent(prompt);
      return {
        success: true,
        content: result.response.text()
      };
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
      const prompt = `
        Analise esta vaga e forneça insights úteis:
        
        ${jobDescription}
        
        Por favor, forneça:
        1. Principais requisitos técnicos
        2. Soft skills necessárias
        3. Nível de experiência ideal
        4. Estimativa de faixa salarial (se não mencionada)
        5. Pontos de atenção importantes
        6. Dicas para a candidatura
      `;

      const result = await this.model.generateContent(prompt);
      return {
        success: true,
        content: result.response.text()
      };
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