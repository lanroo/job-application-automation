import os
import yaml
import google.generativeai as genai

def load_credentials():
    """Carrega as credenciais do arquivo de configuração"""
    with open('config/credentials.yaml', 'r') as file:
        credentials = yaml.safe_load(file)
    return credentials['ai']['gemini_api_key']

def test_gemini():
    """Testa a conexão com o Gemini"""
    try:
        # Configura o Gemini
        api_key = load_credentials()
        genai.configure(api_key=api_key)
        
        # Testa o modelo mais leve
        model = genai.GenerativeModel('models/gemini-2.5-flash-lite-preview-06-17')
        
        response = model.generate_content("""
        Por favor, me ajude a criar uma carta de apresentação para uma vaga de desenvolvedor.
        Use estas informações:
        - Vaga: Desenvolvedor Full Stack
        - Empresa: TechCorp
        - Principais requisitos: React, Node.js, TypeScript
        - Minha experiência: 2 anos como desenvolvedor web
        
        Faça uma carta curta, profissional e em português.
        """)
        
        print("\n✅ Conexão com Gemini estabelecida com sucesso!")
        print("\nTestando resposta do modelo:")
        print("-" * 50)
        print(response.text)
        print("-" * 50)
        
        return True
        
    except Exception as e:
        print("\n❌ Erro ao conectar com o Gemini:")
        print(f"Erro: {str(e)}")
        return False

if __name__ == "__main__":
    print("\n🔍 Testando integração com Gemini AI...")
    test_gemini() 