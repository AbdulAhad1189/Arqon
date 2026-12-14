from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.project import Project as ProjectModel, ProjectBlueprint as ProjectBlueprintModel
from app.schemas.blueprint import ProjectBlueprint as ProjectBlueprintSchema
from app.agents.analyzer import ProjectAnalyzer
from app.core.logging import logger

class ProjectService:
    @staticmethod
    async def analyze_and_create_project(db: AsyncSession, idea: str):
        logger.info("ProjectService: Starting project generation workflow")
        
        # 1. Trigger the Project Analyzer agent
        analyzer = ProjectAnalyzer()
        blueprint_schema = await analyzer.analyze_project(idea)
        
        # 2. Extract metadata
        name = blueprint_schema.project_name
        description = blueprint_schema.description
        
        # 3. Create Project record
        project = ProjectModel(name=name, description=description)
        db.add(project)
        await db.flush()  # Populates project.id
        logger.info(f"ProjectService: Saved project core record. ID: {project.id}")
        
        # 4. Create ProjectBlueprint record (serializing schema to dict)
        blueprint_db = ProjectBlueprintModel(
            project_id=project.id,
            blueprint_json=blueprint_schema.model_dump()
        )
        db.add(blueprint_db)
        
        await db.commit()
        await db.refresh(project)
        logger.info(f"ProjectService: Project blueprint transaction committed for project ID {project.id}")
        
        return project, blueprint_schema

    @staticmethod
    async def get_projects(db: AsyncSession):
        logger.info("ProjectService: Fetching all projects")
        stmt = select(ProjectModel).order_by(ProjectModel.created_at.desc())
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def get_project_by_id(db: AsyncSession, project_id: int):
        logger.info(f"ProjectService: Fetching project {project_id}")
        
        # Get project core
        stmt = select(ProjectModel).where(ProjectModel.id == project_id)
        result = await db.execute(stmt)
        project = result.scalar_one_or_none()
        
        if not project:
            logger.warning(f"ProjectService: Project {project_id} not found")
            return None
            
        # Get project blueprint
        bp_stmt = select(ProjectBlueprintModel).where(ProjectBlueprintModel.project_id == project_id)
        bp_result = await db.execute(bp_stmt)
        blueprint_db = bp_result.scalar_one_or_none()
        
        blueprint_schema = None
        if blueprint_db:
            try:
                blueprint_schema = ProjectBlueprintSchema.model_validate(blueprint_db.blueprint_json)
            except Exception as e:
                logger.error(f"ProjectService: Failed to validate saved blueprint JSON for project {project_id}: {str(e)}")
                # Return raw JSON if validation fails, or raise error
                raise e
                
        return project, blueprint_schema
