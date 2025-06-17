import axios from 'axios';

// Criar instância do Axios com configurações base
export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Erro com resposta do servidor
      console.error('API Error:', error.response.data);
    } else if (error.request) {
      // Erro sem resposta do servidor
      console.error('API Request Error:', error.request);
    } else {
      // Erro na configuração da requisição
      console.error('API Config Error:', error.message);
    }
    return Promise.reject(error);
  }
); 