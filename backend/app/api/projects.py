from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.core.database import get_db
from app.schemas.blueprint import ProjectAnalyzeRequest, ProjectAnalyzeResponse, ProjectResponse
from app.services.project_service import ProjectService
from app.core.logging import logger

router = APIRouter()

@router.post("/projects/analyze", response_model=ProjectAnalyzeResponse, status_code=status.HTTP_201_CREATED)
async def analyze_project(payload: ProjectAnalyzeRequest, db: AsyncSession = Depends(get_db)):
    logger.info(f"POST /api/projects/analyze: Received request with idea length {len(payload.idea)}")
    if not payload.idea.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project idea description cannot be empty."
        )
    try:
        project, blueprint = await ProjectService.analyze_and_create_project(db, payload.idea)
        return {"project": project, "blueprint": blueprint}
    except Exception as e:
        logger.error(f"API Error in analyze_project: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Project analysis failed. Check the configured AI provider and try again."
        )

@router.get("/projects", response_model=List[ProjectResponse])
async def list_projects(db: AsyncSession = Depends(get_db)):
    logger.info("GET /api/projects: Listing all projects")
    try:
        projects = await ProjectService.get_projects(db)
        return projects
    except Exception as e:
        logger.error(f"API Error in list_projects: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve projects."
        )

@router.get("/projects/{project_id}", response_model=ProjectAnalyzeResponse)
async def get_project(project_id: int, db: AsyncSession = Depends(get_db)):
    logger.info(f"GET /api/projects/{project_id}: Retrieving project details")
    try:
        data = await ProjectService.get_project_by_id(db, project_id)
        if not data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with ID {project_id} not found."
            )
        project, blueprint = data
        return {"project": project, "blueprint": blueprint}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"API Error in get_project: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve project details."
        )
