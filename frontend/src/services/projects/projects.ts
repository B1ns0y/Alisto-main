import api from "@/middleware/api";
import { IProject } from "@/interface/interfaces";

export interface IProjectPayload {
  name: string;
  description?: string;
  color?: string;
  layout?: "list" | "board";
  starter_tasks?: string[];
}

export const fetchProjects = async (): Promise<IProject[]> => {
  const response = await api.get("/projects/");
  return response.data;
};

export const createProject = async (payload: IProjectPayload): Promise<IProject> => {
  const response = await api.post("/projects/", payload);
  return response.data;
};

export const updateProject = async (
  id: number,
  payload: Partial<IProjectPayload>
): Promise<IProject> => {
  const response = await api.patch(`/projects/${id}/`, payload);
  return response.data;
};

export const deleteProject = async (id: number): Promise<void> => {
  await api.delete(`/projects/${id}/`);
};
