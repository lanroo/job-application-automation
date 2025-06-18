from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from pydantic import BaseModel, EmailStr

router = APIRouter()

class UserProfile(BaseModel):
    name: str
    email: EmailStr
    bio: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    resume_url: Optional[str] = None

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    resume_url: Optional[str] = None

class UserProfileResponse(UserProfile):
    id: int
    created_at: str
    updated_at: str

@router.get("/me", response_model=UserProfileResponse)
async def get_my_profile():
    """
    Retorna o perfil do usuário autenticado.
    
    Returns:
        UserProfileResponse: Dados do perfil do usuário
        
    Raises:
        HTTPException: Se o usuário não estiver autenticado
    """
    # TODO: Implementar lógica de perfil
    raise HTTPException(status_code=404, detail="Profile not found")

@router.put("/me", response_model=UserProfileResponse)
async def update_my_profile(profile: UserProfileUpdate):
    """
    Atualiza o perfil do usuário autenticado.
    
    Args:
        profile (UserProfileUpdate): Dados do perfil para atualizar
            - name: Nome do usuário (opcional)
            - bio: Biografia (opcional)
            - linkedin_url: URL do LinkedIn (opcional)
            - github_url: URL do GitHub (opcional)
            - resume_url: URL do currículo (opcional)
            
    Returns:
        UserProfileResponse: Perfil atualizado
        
    Raises:
        HTTPException: Se o usuário não estiver autenticado
    """
    # TODO: Implementar atualização de perfil
    raise HTTPException(status_code=404, detail="Profile not found")

@router.post("/me/resume", response_model=UserProfileResponse)
async def upload_resume():
    """
    Faz upload do currículo do usuário.
    
    Returns:
        UserProfileResponse: Perfil atualizado com a URL do currículo
        
    Raises:
        HTTPException: Se houver erro no upload
    """
    # TODO: Implementar upload de currículo
    raise HTTPException(status_code=400, detail="Upload failed")

@router.delete("/me/resume")
async def delete_resume():
    """
    Remove o currículo do usuário.
    
    Returns:
        dict: Mensagem de sucesso
        
    Raises:
        HTTPException: Se o currículo não existir
    """
    # TODO: Implementar remoção de currículo
    raise HTTPException(status_code=404, detail="Resume not found") 