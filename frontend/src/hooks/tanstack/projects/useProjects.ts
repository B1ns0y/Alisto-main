import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  IProjectPayload,
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from "@/services/projects/projects";

export const useProjectsQuery = () => {
  return useQuery({
    queryKey: ["projects"],
    queryFn: fetchProjects,
    enabled: !!localStorage.getItem("access_token"),
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: IProjectPayload) => createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<IProjectPayload> }) =>
      updateProject(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};
