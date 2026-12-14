export interface UserRole {
  name: string;
  description: string;
}

export interface Feature {
  name: string;
  description: string;
  priority: string;
}

export interface Requirement {
  id: string;
  title: string;
  description: string;
  priority: string;
}

export interface TechnologyStack {
  frontend: string[];
  backend: string[];
  database: string[];
  infrastructure: string[];
  other: string[];
}

export interface Risk {
  title: string;
  description: string;
  severity: string;
}

export interface ArchitectureComponent {
  name: string;
  responsibility: string;
  technology: string;
}

export interface DataField {
  name: string;
  data_type: string;
  required: boolean;
  description: string;
}

export interface DataEntity {
  name: string;
  description: string;
  fields: DataField[];
  relationships: string[];
}

export interface ApiEndpoint {
  method: string;
  path: string;
  summary: string;
  authentication: string;
  request_fields: string[];
  response_description: string;
}

export interface ImplementationTask {
  id: string;
  title: string;
  description: string;
  priority: string;
  estimate: string;
  dependencies: string[];
  milestone: string;
}

export interface Milestone {
  name: string;
  outcome: string;
  tasks: string[];
}

export interface ProjectBlueprint {
  project_name: string;
  description: string;
  goals: string[];
  users: UserRole[];
  features: Feature[];
  functional_requirements: Requirement[];
  non_functional_requirements: Requirement[];
  constraints: string[];
  assumptions: string[];
  recommended_stack: TechnologyStack;
  risks: Risk[];
  open_questions: string[];
  architecture_summary: string;
  architecture_components: ArchitectureComponent[];
  data_entities: DataEntity[];
  api_endpoints: ApiEndpoint[];
  implementation_tasks: ImplementationTask[];
  milestones: Milestone[];
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectAnalyzeResponse {
  project: Project;
  blueprint: ProjectBlueprint;
}
