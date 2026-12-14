from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict

class UserRole(BaseModel):
    name: str = Field(..., description="Name of the user role, e.g., Customer, Restaurant Owner")
    description: str = Field(..., description="Description of what this user does in the system")

class Feature(BaseModel):
    name: str = Field(..., description="Name of the feature, e.g., City-based Filtering")
    description: str = Field(..., description="Description of the feature functionality")
    priority: str = Field(..., description="Priority level: High, Medium, or Low")

class Requirement(BaseModel):
    id: str = Field(..., description="Unique code, e.g., REQ-001")
    title: str = Field(..., description="Short title of the requirement")
    description: str = Field(..., description="Detailed requirement specification")
    priority: str = Field(..., description="Priority level: High, Medium, or Low")

class TechnologyStack(BaseModel):
    frontend: List[str] = Field(..., description="Recommended frontend libraries/frameworks")
    backend: List[str] = Field(..., description="Recommended backend libraries/frameworks")
    database: List[str] = Field(..., description="Recommended databases")
    infrastructure: List[str] = Field(..., description="Recommended deployment/infrastructure components")
    other: List[str] = Field(..., description="Other recommended software tools, utilities, or libraries")

class Risk(BaseModel):
    title: str = Field(..., description="Short title of the risk")
    description: str = Field(..., description="Details about the risk and its potential impact")
    severity: str = Field(..., description="Risk severity level: High, Medium, or Low")

class ArchitectureComponent(BaseModel):
    name: str
    responsibility: str
    technology: str

class DataField(BaseModel):
    name: str
    data_type: str
    required: bool = True
    description: str

class DataEntity(BaseModel):
    name: str
    description: str
    fields: List[DataField]
    relationships: List[str] = Field(default_factory=list)

class ApiEndpoint(BaseModel):
    method: str
    path: str
    summary: str
    authentication: str
    request_fields: List[str] = Field(default_factory=list)
    response_description: str

class ImplementationTask(BaseModel):
    id: str
    title: str
    description: str
    priority: str
    estimate: str
    dependencies: List[str] = Field(default_factory=list)
    milestone: str

class Milestone(BaseModel):
    name: str
    outcome: str
    tasks: List[str] = Field(default_factory=list)

class ProjectBlueprint(BaseModel):
    project_name: str = Field(..., description="The parsed name of the software application")
    description: str = Field(..., description="High-level description of the system architecture and features")
    goals: List[str] = Field(..., description="Main business/technical goals of the project")
    users: List[UserRole] = Field(..., description="Target users and their roles")
    features: List[Feature] = Field(..., description="Core application features")
    functional_requirements: List[Requirement] = Field(..., description="Functional requirements")
    non_functional_requirements: List[Requirement] = Field(..., description="Non-functional requirements (performance, security, etc.)")
    constraints: List[str] = Field(..., description="Known project constraints (technical, business, time)")
    assumptions: List[str] = Field(..., description="Assumptions made during analysis")
    recommended_stack: TechnologyStack = Field(..., description="The recommended development stack")
    risks: List[Risk] = Field(..., description="Potential technical risks and severity")
    open_questions: List[str] = Field(..., description="Ambiguities or questions that need user clarification")
    architecture_summary: str = Field(default="", description="High-level architecture and key design decisions")
    architecture_components: List[ArchitectureComponent] = Field(default_factory=list)
    data_entities: List[DataEntity] = Field(default_factory=list)
    api_endpoints: List[ApiEndpoint] = Field(default_factory=list)
    implementation_tasks: List[ImplementationTask] = Field(default_factory=list)
    milestones: List[Milestone] = Field(default_factory=list)

# API schemas
class ProjectAnalyzeRequest(BaseModel):
    idea: str = Field(..., min_length=10, max_length=12000, description="The software project idea in natural language")

class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ProjectBlueprintResponse(BaseModel):
    id: int
    project_id: int
    blueprint_json: ProjectBlueprint
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ProjectAnalyzeResponse(BaseModel):
    project: ProjectResponse
    blueprint: ProjectBlueprint
