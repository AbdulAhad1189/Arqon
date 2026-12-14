import logging
from app.schemas.blueprint import ProjectBlueprint
from app.services.ai_service import get_llm_provider

logger = logging.getLogger("arqon")

SYSTEM_PROMPT = """
You are Arqon, an elite AI Software Architect and Senior Systems Engineer.
Your task is to analyze the user's software idea and convert it into a structured, production-grade Project Blueprint.

Adhere strictly to the following architectural guidelines:
1. Act as a pragmatic, professional engineer. Avoid marketing buzzwords and hand-waving explanations. Provide clear, concise, and actionable software-engineering details.
2. Distinguish functional requirements (what the system MUST do) from assumptions (what you are inferring to fill minor gaps).
3. Do NOT invent unnecessary requirements or features. Focus on what is core to the user's stated idea and standard best practices for similar systems.
4. Identify real technical risks (e.g., race conditions, scalability bottlenecks, security, third-party API dependencies).
5. Identify open questions and ambiguities that a product manager or developer would need resolved before starting.
6. Prioritize features and requirements strictly (High, Medium, Low).
7. Recommend a tailored technology stack based on the requirements. Do not just blindly output the same stack for every project. Justify selection implicitly.
8. Provide an architecture, logical data model, REST API outline, dependency-aware implementation tasks, and milestones. Keep these at design level: do not generate source code, SQL, or config files.
9. Make tasks small enough to implement, give each a stable ID, estimate, priority, milestone, and only dependencies that refer to other task IDs. Keep milestone task IDs consistent with the task list.
10. Design APIs and entities specifically for the supplied idea. Avoid generic placeholder outputs.

You must output JSON matching the requested schema exactly.
"""

class ProjectAnalyzer:
    def __init__(self):
        self.provider = get_llm_provider()

    async def analyze_project(self, idea: str) -> ProjectBlueprint:
        logger.info(f"ProjectAnalyzer: Beginning analysis for idea of length {len(idea)}")
        
        user_prompt = (
            f"Analyze the following idea and generate the complete blueprint, including requirements, architecture components, data entities and fields, API endpoints, ordered implementation tasks, and milestones.\n\n"
            f"\"\"\"\n{idea}\n\"\"\""
        )
        
        try:
            blueprint = await self.provider.generate_structured(
                system_prompt=SYSTEM_PROMPT,
                user_prompt=user_prompt,
                response_schema=ProjectBlueprint
            )
            logger.info("ProjectAnalyzer: Successfully generated ProjectBlueprint.")
            return blueprint
        except Exception as e:
            logger.error(f"ProjectAnalyzer: Error generating blueprint: {str(e)}")
            raise e
