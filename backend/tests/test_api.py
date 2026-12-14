import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient):
    response = await client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

@pytest.mark.asyncio
async def test_analyze_request_validation(client: AsyncClient):
    # Test empty request body
    response = await client.post("/api/projects/analyze", json={})
    assert response.status_code == 422  # Pydantic validation error
    
    # Test empty string idea
    response = await client.post("/api/projects/analyze", json={"idea": ""})
    assert response.status_code == 422  # Pydantic validation error (idea length >= 10)

    # Test extremely short idea (less than 10 characters)
    response = await client.post("/api/projects/analyze", json={"idea": "Short"})
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_project_analysis_and_retrieval(client: AsyncClient):
    idea_text = "Build a custom online shopping app for local grocery stores."
    
    # 1. Test Project Creation
    response = await client.post("/api/projects/analyze", json={"idea": idea_text})
    assert response.status_code == 201
    
    data = response.json()
    assert "project" in data
    assert "blueprint" in data
    
    project = data["project"]
    blueprint = data["blueprint"]
    
    assert project["id"] is not None
    assert project["name"] == "Mock Project Analyzer"
    assert blueprint["project_name"] == "Mock Project Analyzer"
    assert len(blueprint["goals"]) > 0
    assert len(blueprint["features"]) > 0
    assert len(blueprint["functional_requirements"]) > 0
    
    project_id = project["id"]
    
    # 2. Test Listing Projects
    list_response = await client.get("/api/projects")
    assert list_response.status_code == 200
    projects_list = list_response.json()
    assert len(projects_list) == 1
    assert projects_list[0]["id"] == project_id
    assert projects_list[0]["name"] == "Mock Project Analyzer"
    
    # 3. Test Retrieving Single Project Details
    details_response = await client.get(f"/api/projects/{project_id}")
    assert details_response.status_code == 200
    details_data = details_response.json()
    assert details_data["project"]["id"] == project_id
    assert details_data["blueprint"]["project_name"] == "Mock Project Analyzer"
    
    # 4. Test Retrieving Non-Existent Project Details
    fake_id = 9999
    not_found_response = await client.get(f"/api/projects/{fake_id}")
    assert not_found_response.status_code == 404
    assert not_found_response.json()["detail"] == f"Project with ID {fake_id} not found."
