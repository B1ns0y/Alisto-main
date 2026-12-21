import { IAddTaskModalProps, IUpdateTask } from "@/interface/interfaces";
import api from "@/middleware/api";

// Fetch all todos
export const fetchTodos = async () => {
  try {
    console.log("Fetching todos...");
    const response = await api.get(`/todos/`);
    console.log("Todos API response:", response.status, response.data);
    return response.data;
  } catch (error: any) {
    console.error("Error fetching todos:", error.response?.status, error.response?.data || error.message);
    throw new Error("Failed to fetch todos");
  }
};

// Add a new todo
export const addTodo = async (todoData: IAddTaskModalProps) => {
  try {
    const response = await api.post(`/todos/create_task/`, todoData);
    return response.data;
  } catch (error: any) {
    console.error("Error adding todo:", error.response?.data);
    throw error;
  }
};

// Delete a todo
export const deleteTodo = async (id: string) => {
  try {
    console.log(`Attempting to delete task with ID: ${id}`);

    const response = await api.delete(`/todos/delete_task/${id}/`);

    console.log("Delete response status:", response.status);
    return response.data;
  } catch (error: any) {
    console.error("Delete error:", error.response?.status, error.response?.data);
    throw error;
  }
};

// Clear all completed todos
export const clearCompletedTodos = async (): Promise<{ deleted_count: number }> => {
  const response = await api.delete(`/todos/clear_completed/`);
  return response.data;
};

//Update a todo
export const updateTodo = async (todoData: any) => {
  try {
    const { id, ...updateData } = todoData;

    // Ensure project is correctly formatted
    if (updateData.project) {
      if (Array.isArray(updateData.project)) {
        updateData.project = updateData.project[0];
      }
      if (typeof updateData.project === "string" && !isNaN(parseInt(updateData.project, 10))) {
        updateData.project = parseInt(updateData.project, 10);
      }
    }

    const response = await api.put(`/todos/update_task/${id}/`, updateData);

    return response.data;
  } catch (error: any) {
    console.error("Update API error details:", error.response?.data);
    throw error;
  }
};


export const updateTaskTitle = (data: IUpdateTask) => {
  try {
    const response = api.put(`/todos/update_task/${data.id}/`, data);
    return response;
  } catch (error) {
    console.error(error);
  }
};