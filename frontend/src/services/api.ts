import axios from 'axios';
import type { Project, ProjectAnalyzeResponse } from '../types/blueprint';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  async getHealth(): Promise<{ status: string }> {
    const response = await client.get('/health');
    return response.data;
  },

  async analyzeProject(idea: string): Promise<ProjectAnalyzeResponse> {
    const response = await client.post<ProjectAnalyzeResponse>('/projects/analyze', { idea });
    return response.data;
  },

  async listProjects(): Promise<Project[]> {
    const response = await client.get<Project[]>('/projects');
    return response.data;
  },

  async getProject(id: number): Promise<ProjectAnalyzeResponse> {
    const response = await client.get<ProjectAnalyzeResponse>(`/projects/${id}`);
    return response.data;
  },
};
export default api;
