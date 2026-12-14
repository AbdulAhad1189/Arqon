import json
import logging
from abc import ABC, abstractmethod
from typing import Type, TypeVar, List, Dict, Any
from pydantic import BaseModel
from app.core.config import settings

logger = logging.getLogger("arqon")

T = TypeVar("T", bound=BaseModel)

class BaseLLMProvider(ABC):
    @abstractmethod
    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Type[T]
    ) -> T:
        """Generate a response structured according to the given Pydantic schema."""
        pass

class GeminiProvider(BaseLLMProvider):
    def __init__(self, api_key: str, model_name: str):
        self.api_key = api_key
        self.model_name = model_name
        import google.generativeai as genai
        genai.configure(api_key=self.api_key)

    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Type[T]
    ) -> T:
        import google.generativeai as genai
        
        logger.info(f"GeminiProvider: Sending request to model {self.model_name}")
        model = genai.GenerativeModel(
            model_name=self.model_name,
            system_instruction=system_prompt
        )
        
        # Build prompt with instructions to output matching schema
        full_user_prompt = (
            f"{user_prompt}\n\n"
            f"You MUST output raw JSON that conforms to this Pydantic/JSON schema:\n"
            f"{response_schema.model_json_schema()}\n"
        )
        
        # Call model asynchronously
        # Using a run_in_executor wrapper since genai async client can be flaky
        # or direct generate_content_async. Let's use the standard async methods.
        response = await model.generate_content_async(
            full_user_prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                # Note: we let pydantic validate rather than strict genai schema mapping 
                # as some older models or libraries may have minor schema incompatibilities
            )
        )
        
        text = response.text.strip()
        logger.info(f"GeminiProvider: Response received. Length: {len(text)}")
        
        # Parse and validate using Pydantic
        try:
            data = json.loads(text)
            return response_schema.model_validate(data)
        except json.JSONDecodeError as e:
            logger.error(f"GeminiProvider: Invalid JSON response from model: {text[:200]}...")
            raise ValueError(f"Model did not return valid JSON: {str(e)}")
        except Exception as e:
            logger.error(f"GeminiProvider: Schema validation failed. Response: {text[:200]}...")
            raise ValueError(f"Schema validation failed: {str(e)}")

class OpenAIProvider(BaseLLMProvider):
    def __init__(self, api_key: str, model_name: str):
        self.api_key = api_key
        self.model_name = model_name
        from openai import AsyncOpenAI
        self.client = AsyncOpenAI(api_key=self.api_key)

    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Type[T]
    ) -> T:
        logger.info(f"OpenAIProvider: Sending request to model {self.model_name}")
        
        # Use beta.chat.completions.parse for strict structured output support
        response = await self.client.beta.chat.completions.parse(
            model=self.model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format=response_schema
        )
        
        parsed = response.choices[0].message.parsed
        if parsed is None:
            raw_text = response.choices[0].message.content or ""
            logger.error(f"OpenAIProvider: Failed to parse response directly. Content: {raw_text[:200]}")
            # Try manual parsing fallback
            try:
                data = json.loads(raw_text)
                return response_schema.model_validate(data)
            except Exception as e:
                raise ValueError(f"Failed to parse structured model response: {str(e)}")
                
        logger.info("OpenAIProvider: Structured response parsed successfully.")
        return parsed

class MockProvider(BaseLLMProvider):
    """Fallback provider for testing or when credentials are not configured."""
    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Type[T]
    ) -> T:
        logger.info("MockProvider: Generating mock blueprint response")
        # Return a simple mock structure matching ProjectBlueprint
        mock_data = {
            "project_name": "Mock Project Analyzer",
            "description": f"Analyzed project idea: {user_prompt[:60]}...",
            "goals": ["Goal 1: Demonstrate a working prototype", "Goal 2: Establish the core architecture"],
            "users": [
                {"name": "Standard User", "description": "Interacts with the primary interface"},
                {"name": "Administrator", "description": "Manages configuration options"}
            ],
            "features": [
                {"name": "Blueprint Generator", "description": "Converts natural language into structured plans", "priority": "High"},
                {"name": "Interactive Dashboard", "description": "Visualizes requirements and stack decisions", "priority": "High"}
            ],
            "functional_requirements": [
                {"id": "REQ-001", "title": "Structured Input Form", "description": "Users must be able to input text descriptions of their ideas", "priority": "High"},
                {"id": "REQ-002", "title": "Dashboard Viewing", "description": "The frontend must display all sections of the blueprint in structured tabs", "priority": "High"}
            ],
            "non_functional_requirements": [
                {"id": "NFR-001", "title": "Sub-Second Loading Animation", "description": "Ensure loading states render immediately upon generation triggers", "priority": "Medium"}
            ],
            "constraints": ["Must not make actual external API calls if keys are absent"],
            "assumptions": ["The user has a modern browser with Javascript enabled"],
            "recommended_stack": {
                "frontend": ["React", "TypeScript", "Tailwind CSS"],
                "backend": ["FastAPI", "Pydantic", "SQLAlchemy"],
                "database": ["SQLite / PostgreSQL"],
                "infrastructure": ["Docker Compose"],
                "other": ["google-generativeai"]
            },
            "risks": [
                {"title": "Missing API Key", "description": "If LLM_API_KEY is not configured, fallback to Mock data will occur", "severity": "Medium"}
            ],
            "open_questions": ["Which user roles need access to administrative workflows?"] ,
            "architecture_summary": "A browser client communicates with a stateless API. The API validates requests, applies business rules, and persists domain data in a relational database. External integrations are isolated behind service adapters.",
            "architecture_components": [
                {"name": "Web application", "responsibility": "Collect user input and present project workflows", "technology": "React + TypeScript"},
                {"name": "Application API", "responsibility": "Validate requests and coordinate business workflows", "technology": "FastAPI"},
                {"name": "Relational database", "responsibility": "Persist users, domain records, and audit metadata", "technology": "PostgreSQL"}
            ],
            "data_entities": [
                {"name": "User", "description": "An authenticated account", "fields": [{"name": "id", "data_type": "UUID", "required": True, "description": "Primary identifier"}, {"name": "email", "data_type": "string", "required": True, "description": "Unique sign-in address"}], "relationships": ["A user owns project records"]},
                {"name": "Project", "description": "A project created from an idea", "fields": [{"name": "id", "data_type": "UUID", "required": True, "description": "Primary identifier"}, {"name": "name", "data_type": "string", "required": True, "description": "Project display name"}, {"name": "created_at", "data_type": "datetime", "required": True, "description": "Creation timestamp"}], "relationships": ["A project belongs to a user"]}
            ],
            "api_endpoints": [
                {"method": "POST", "path": "/api/projects", "summary": "Create a project from an idea", "authentication": "Required", "request_fields": ["idea"], "response_description": "Created project and structured blueprint"},
                {"method": "GET", "path": "/api/projects", "summary": "List the current user's projects", "authentication": "Required", "request_fields": [], "response_description": "Paginated project summaries"},
                {"method": "GET", "path": "/api/projects/{project_id}", "summary": "Retrieve a project blueprint", "authentication": "Required", "request_fields": [], "response_description": "Project and full blueprint"}
            ],
            "implementation_tasks": [
                {"id": "TASK-001", "title": "Define domain and API contracts", "description": "Confirm core entities, validation rules, and endpoint response shapes.", "priority": "High", "estimate": "1 day", "dependencies": [], "milestone": "Foundation"},
                {"id": "TASK-002", "title": "Implement persistence and API", "description": "Create database models and endpoints with ownership checks and validation.", "priority": "High", "estimate": "3 days", "dependencies": ["TASK-001"], "milestone": "Core workflows"},
                {"id": "TASK-003", "title": "Build the project experience", "description": "Implement responsive project creation, history, and blueprint views.", "priority": "High", "estimate": "3 days", "dependencies": ["TASK-001"], "milestone": "Core workflows"},
                {"id": "TASK-004", "title": "Harden and deploy", "description": "Configure production secrets, monitoring, backups, and deployment pipeline.", "priority": "Medium", "estimate": "2 days", "dependencies": ["TASK-002", "TASK-003"], "milestone": "Launch readiness"}
            ],
            "milestones": [
                {"name": "Foundation", "outcome": "Validated contracts and system boundaries are agreed.", "tasks": ["TASK-001"]},
                {"name": "Core workflows", "outcome": "A user can create and review a project blueprint.", "tasks": ["TASK-002", "TASK-003"]},
                {"name": "Launch readiness", "outcome": "The service is operationally ready for deployment.", "tasks": ["TASK-004"]}
            ]
        }
        return response_schema.model_validate(mock_data)

def get_llm_provider() -> BaseLLMProvider:
    """Factory to get the provider based on current settings."""
    if not settings.LLM_API_KEY:
        logger.warning("LLM_API_KEY is missing! Using MockProvider for fallback generation.")
        return MockProvider()

    provider_name = settings.LLM_PROVIDER.lower()
    if provider_name == "gemini":
        return GeminiProvider(api_key=settings.LLM_API_KEY, model_name=settings.LLM_MODEL)
    elif provider_name == "openai":
        return OpenAIProvider(api_key=settings.LLM_API_KEY, model_name=settings.LLM_MODEL)
    else:
        logger.warning(f"Unknown LLM_PROVIDER '{settings.LLM_PROVIDER}'. Using MockProvider.")
        return MockProvider()
