from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi

# Routers
from routers.jobs import router as jobs_router
from routers.ai import router as ai_router
from routers.auth import router as auth_router
from routers.user import router as user_router

app = FastAPI(
    title="Job Application Automation API",
    description="""
    API para automação de processos de candidatura a vagas.
    
    Funcionalidades principais:
    * Gerenciamento de vagas e candidaturas
    * Integração com IA para análise de vagas
    * Geração de cartas de apresentação
    * Customização de currículos
    * Automação de emails
    """,
    version="1.0.0",
    docs_url=None,  # Desabilita o /docs padrão para usar nossa versão customizada
    redoc_url=None  # Desabilita o /redoc padrão
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(
    jobs_router,
    prefix="/api/jobs",
    tags=["jobs"],
    responses={404: {"description": "Not found"}},
)

app.include_router(
    ai_router,
    prefix="/api/ai",
    tags=["ai"],
    responses={404: {"description": "Not found"}},
)

app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["auth"],
    responses={404: {"description": "Not found"}},
)

app.include_router(
    user_router,
    prefix="/api/users",
    tags=["users"],
    responses={404: {"description": "Not found"}},
)

@app.get("/", tags=["root"])
async def root():
    """
    Rota raiz da API.
    Retorna uma mensagem indicando que a API está funcionando.
    """
    return {
        "message": "Job Application Automation API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    """
    Rota para a documentação Swagger customizada.
    """
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="Job Application Automation API - Documentation",
        swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js",
        swagger_css_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css",
    )

@app.get("/openapi.json", include_in_schema=False)
async def get_open_api_endpoint():
    """
    Endpoint que retorna o schema OpenAPI.
    """
    return get_openapi(
        title="Job Application Automation API",
        version="1.0.0",
        description="""
        API para automação de processos de candidatura a vagas.
        
        Funcionalidades principais:
        * Gerenciamento de vagas e candidaturas
        * Integração com IA para análise de vagas
        * Geração de cartas de apresentação
        * Customização de currículos
        * Automação de emails
        """,
        routes=app.routes,
    ) 