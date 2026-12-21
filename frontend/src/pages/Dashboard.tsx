import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { IProject, ITask } from '@/interface/interfaces';
import Sidebar from '@/components/ui/sidebar';
import AddTaskModal from '../components/modals/AddTaskModal';
import ProjectModal from '@/components/modals/ProjectModal';
import ProjectTemplatesModal from '@/components/modals/ProjectTemplatesModal';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import TaskList from '../components/dashboard/TaskList';
import TaskItem from '@/components/TaskItem';
import { useToast } from '@/hooks/use-toast';
import useMutationTodo from '@/hooks/tanstack/todos/useQueryTodos';
import { useQueryUser } from '@/hooks/tanstack/getUser/useQueryUser';
import {
  useCreateProject,
  useDeleteProject,
  useProjectsQuery,
  useUpdateProject,
} from '@/hooks/tanstack/projects/useProjects';
import { IProjectPayload } from '@/services/projects/projects';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: userData } = useQueryUser();
  
  // Todo operations with TanStack Query
  const { useTodos, useUpdateTodo, useDeleteTodo, useClearCompletedTodos } = useMutationTodo();
  const { data, isLoading, isError } = useTodos();
  const { mutate: updateTaskMutation } = useUpdateTodo();
  const { mutate: deleteTaskMutation } = useDeleteTodo();
  const { mutate: clearCompletedMutation, isPending: isClearingCompleted } = useClearCompletedTodos();
  const { data: projectsData = [] } = useProjectsQuery();
  const { mutate: createProjectMutation, isPending: isCreatingProject } = useCreateProject();
  const { mutate: updateProjectMutation, isPending: isUpdatingProject } = useUpdateProject();
  const { mutate: deleteProjectMutation, isPending: isDeletingProject } = useDeleteProject();
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState<IProject | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<IProject | null>(null);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Add user data state as fallback
  const [userDataState, setUserDataState] = useState(() => {
    const savedUserData = localStorage.getItem('user_data');
    return savedUserData ? JSON.parse(savedUserData) : {
      username: '',
      profilePicture: ''
    };
  });

  // Update local user data when query data changes
  useEffect(() => {
    if (userData) {
      setUserDataState(userData);
    }
  }, [userData]);

  // State management
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [activeTab, setActiveTab] = useState<string>(() => {
    const savedTab = localStorage.getItem('activeTab');
    return savedTab || 'today';
  });
  
  const [taskData, setTaskData] = useState<any>({
    title: '',
    description: '',
    dueDate: null as Date | null,
    dueTime: '',
    important: false,
    priority: 1,
    userId: localStorage.getItem("user_id") || '',
    project: null as number | null,
  });
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showTaskMenu, setShowTaskMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showClearCompletedModal, setShowClearCompletedModal] = useState(false);

  // Process todos data when it arrives
  useEffect(() => {
    if (data) {
      const formattedTasks = data.map((task: any) => {
        let dueDate = null;
        let dueTime = '';
        
        if (task.deadline) {
          const deadlineDate = new Date(task.deadline);
          dueDate = deadlineDate;
          
          const hours = deadlineDate.getHours();
          const minutes = deadlineDate.getMinutes();
          if (hours !== 0 || minutes !== 0) {
            dueTime = deadlineDate.toLocaleTimeString('en-US', { 
              hour: 'numeric', 
              minute: '2-digit', 
              hour12: true 
            });
          }
        }
        
        return {
          ...task,
          dueDate: dueDate,
          dueTime: dueTime,
          completed: task.is_completed,
          important: task.is_important,
          project: task.project ?? null,
        };
      });
      
      setTasks(formattedTasks);
    }
  }, [data]);

  // Save active tab to localStorage
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  // Dashboard keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || showTaskModal) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'n') {
        event.preventDefault();
        const activeProj = activeTab.startsWith('project:')
          ? projectsData.find((p) => p.id === Number(activeTab.slice('project:'.length))) || null
          : null;
        setTaskData({
          title: '',
          description: '',
          dueDate: activeTab === 'today' ? new Date() : null,
          dueTime: '',
          important: activeTab === 'important',
          priority: 1,
          userId: localStorage.getItem('user_id') || '',
          project: activeProj?.id ?? null,
        });
        setIsEditMode(false);
        setShowTaskModal(true);
        setErrorMessage(null);
      } else if (event.key === '/') {
        event.preventDefault();
        document.getElementById('dashboard-search-input')?.focus();
      } else if (key === 's') {
        event.preventDefault();
        navigate('/settings');
      } else if (key === '1') {
        setActiveTab('tasks');
      } else if (key === '2') {
        setActiveTab('today');
      } else if (key === '3') {
        setActiveTab('upcoming');
      } else if (key === '4') {
        setActiveTab('important');
      } else if (key === '5') {
        setActiveTab('completed');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, showTaskModal, activeTab, projectsData]);

  // Delete task handler
  const deleteTask = (id: string) => {
    console.log("deleteTask called with ID:", `${id}`);
  
    if (!id) {
      toast({
        title: "Error",
        description: "Cannot delete task: Invalid ID",
        variant: "destructive",
      });
      return;
    }
  
    const taskToDelete = tasks.find(task => task.id === id);
    if (!taskToDelete) {
      console.error("Task not found with ID:", id);
      return;
    }
  
    setShowTaskMenu(null);
  
    toast({
      title: "Deleting task...",
      description: `"${taskToDelete.title}" is being removed.`,
    });
  
    // Call the delete mutation
    deleteTaskMutation(id, {
      
      onSuccess: () => {
        console.log("Task successfully deleted from backend");
  
        setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
  
        toast({
          title: "Task deleted",
          description: `"${taskToDelete.title}" has been removed successfully.`,
        });

      },
      onError: (error) => {
        console.error("Failed to delete task:", error, `${id}`);
        
        toast({
          title: "Deletion failed",
          description: "Failed to delete task. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  const handleClearCompleted = () => {
    clearCompletedMutation(undefined, {
      onSuccess: (res) => {
        setTasks((prev) => prev.filter((task) => !task.completed));
        setShowClearCompletedModal(false);
        const count = res?.deleted_count ?? completedTasksCount;
        toast({
          title: 'Completed tasks cleared',
          description: `Removed ${count} completed ${count === 1 ? 'task' : 'tasks'}.`,
        });
      },
      onError: () => {
        toast({
          title: 'Clear failed',
          description: 'Could not clear completed tasks. Please try again.',
          variant: 'destructive',
        });
      },
    });
  };

  // Add/Edit task handler
  const handleAddTask = () => {
    if (taskData.title.trim() === '') return;
    if (taskData.dueTime) {
      const [hours, minutes] = taskData.dueTime.split(':').map(Number);
      if (minutes > 59) {
        setErrorMessage('Minutes cannot exceed 59.');
        return;
      }
    }

    console.log(`${taskData.id}`);
    
    if (isEditMode && taskData.id) {
      // Update existing task
      const updatedTasks = tasks.map(task => 
        task.id === taskData.id ? { ...taskData, completed: task.completed } : task
      );
      setTasks(updatedTasks);
      
      toast({
        title: "Task updated",
        description: `"${taskData.title}" has been updated.`,
      });
    } else {
      // Add new task
      const newTaskItem: ITask = { 
        ...taskData, 
        id: Date.now().toString(), 
        completed: false 
      };
      
      const updatedTasks = [...tasks, newTaskItem];
      setTasks(updatedTasks);
      
      toast({
        title: "Task added",
        description: `"${taskData.title}" has been added to your tasks.`,
        
      });
    }
    
    
    // Reset form and close modal
    resetTaskForm();
  };

  const activeProject: IProject | null = activeTab.startsWith('project:')
    ? projectsData.find((p) => p.id === Number(activeTab.slice('project:'.length))) || null
    : null;

  // Reset task form
  const resetTaskForm = () => {
    setTaskData({
      title: '',
      description: '',
      dueDate: null,
      dueTime: '',
      important: false,
      priority: 1,
      userId: localStorage.getItem("user_id") || '',
      project: activeProject?.id ?? null,
    });

    setIsEditMode(false);
    setShowTaskModal(false);
    setErrorMessage(null);
  };

  // Open modal for adding a task (context-aware defaults)
  const startAddTask = () => {
    setTaskData({
      title: '',
      description: '',
      dueDate: activeTab === 'today' ? new Date() : null,
      dueTime: '',
      important: activeTab === 'important',
      priority: 1,
      userId: localStorage.getItem("user_id") || '',
      project: activeProject?.id ?? null,
    });
    setIsEditMode(false);
    setShowTaskModal(true);
    setErrorMessage(null);
  };

  // Open modal for editing a task
  const startEditTask = (task: ITask) => {
    setTaskData({
      id: task.id,
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || null,
      dueTime: task.dueTime || '',
      important: task.important || false,
      userId: localStorage.getItem("user_id") || '',
      project: task.project ?? null,
    });
    setIsEditMode(true);
    setShowTaskModal(true);
    setShowTaskMenu(null);
  };

  const handleSaveProject = (payload: IProjectPayload) => {
    if (editingProject) {
      updateProjectMutation(
        { id: editingProject.id, payload },
        {
          onSuccess: () => {
            setShowProjectModal(false);
            setEditingProject(null);
            toast({ title: 'Project updated', description: `"${payload.name}" saved.` });
          },
          onError: () => {
            toast({ title: 'Update failed', description: 'Could not update project.', variant: 'destructive' });
          },
        }
      );
    } else {
      createProjectMutation(payload, {
        onSuccess: (created) => {
          setShowProjectModal(false);
          setActiveTab(`project:${created.id}`);
          toast({ title: 'Project created', description: `"${created.name}" is ready.` });
        },
        onError: () => {
          toast({ title: 'Creation failed', description: 'Could not create project.', variant: 'destructive' });
        },
      });
    }
  };

  const handleUseTemplate = (payload: IProjectPayload) => {
    createProjectMutation(payload, {
      onSuccess: (created) => {
        setShowTemplatesModal(false);
        setActiveTab(`project:${created.id}`);
        toast({
          title: 'Template added',
          description: `Created "${created.name}" with starter tasks.`,
        });
      },
      onError: () => {
        toast({ title: 'Creation failed', description: 'Could not apply template.', variant: 'destructive' });
      },
    });
  };

  const handleChangeProjectLayout = (layout: 'list' | 'board') => {
    if (!activeProject || activeProject.layout === layout) return;
    updateProjectMutation({ id: activeProject.id, payload: { layout } });
  };

  const handleDeleteProject = (project: IProject) => {
    deleteProjectMutation(project.id, {
      onSuccess: () => {
        setProjectToDelete(null);
        if (activeTab === `project:${project.id}`) {
          setActiveTab('today');
        }
        toast({
          title: 'Project deleted',
          description: `"${project.name}" was removed. Its tasks remain in All Tasks.`,
        });
      },
      onError: () => {
        toast({ title: 'Deletion failed', description: 'Could not delete project.', variant: 'destructive' });
      },
    });
  };

  // Toggle task completion
  const toggleTaskCompletion = (id: string) => {
    const taskToUpdate = tasks.find(task => task.id === id);
    if (!taskToUpdate) return;
  
    // Make sure to include the deadline in the update data
    const updateData = {
      id: id,
      is_completed: !taskToUpdate.completed,
      title: taskToUpdate.title,
      description: taskToUpdate.description || "",
      deadline: taskToUpdate.dueDate ? new Date(taskToUpdate.dueDate).toISOString() : null,
      is_important: taskToUpdate.important || false,
      project: taskToUpdate.project ?? null,
    };
  
    console.log("Sending update data:", updateData);
  
    updateTaskMutation(updateData, {
      onSuccess: () => {
        const updatedTasks = tasks.map(task => 
          task.id === id ? { ...task, completed: !task.completed } : task
        );
        console.log(`${id}`);
        
        setTasks(updatedTasks);
        
        if (!taskToUpdate.completed) {
          toast({
            title: "Task completed",
            description: `"${taskToUpdate.title}" has been marked as completed.`,
          });
        } else {
          toast({
            title: "Task reopened",
            description: `"${taskToUpdate.title}" has been marked as incomplete.`,
          });
        }
      },
      onError: (error) => {
        toast({
          title: "Update failed",
          description: "Failed to update task status. Please try again.",
          variant: "destructive",
        });
        console.error("Failed to update task:", error);
      }
    });
  };
  
  // Toggle task importance
  const toggleTaskImportance = (id: string) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, important: !task.important } : task
    );
    
    setTasks(updatedTasks);
  };

  // Calculate task statistics
  const completedTasksCount = tasks.filter(task => task.completed).length;
  const totalTasksCount = tasks.length;
  const uncompletedTasksCount = totalTasksCount - completedTasksCount;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTasksCount = tasks.filter(task => {
    if (!task.dueDate || task.completed) return false;
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() === today.getTime();
  }).length;

  const upcomingTasksCount = tasks.filter(task => 
    task.dueDate && new Date(task.dueDate).getTime() > Date.now() && !task.completed
  ).length;
  const importantTasksCount = tasks.filter(task => task.important && !task.completed).length;

  const getFilteredTasks = () => {
    let filtered = tasks;
    
    // Apply search filter if query exists
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(query) || 
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // Apply tab filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const now = new Date();

    const overdueTasks = [];
    const upcomingTasks = [];

    filtered.forEach(task => {
      // First, check if the task is overdue
      const isOverdue = task.dueDate && 
                      (task.dueTime ? 
                        (new Date(`${task.dueDate.toDateString()} ${task.dueTime}`).getTime() < now.getTime()) :
                        (new Date(task.dueDate).getTime() < today.getTime()));
      
      // Assign overdue property to the task
      const taskWithOverdueStatus = { ...task, isOverdue: isOverdue && !task.completed };
      
      const taskDate = task.dueDate ? new Date(task.dueDate) : null;
      if (taskDate) {
        taskDate.setHours(0, 0, 0, 0);
      }

      if (activeProject) {
        if (task.project === activeProject.id) {
          upcomingTasks.push(taskWithOverdueStatus);
        }
        return;
      }

      switch (activeTab) {
        case 'today':
          if (taskDate && taskDate.getTime() === today.getTime() && !task.completed) {
            upcomingTasks.push(taskWithOverdueStatus);
          }
          break;
        case 'upcoming':
          if (taskDate && taskDate.getTime() >= today.getTime() && !task.completed) {
            upcomingTasks.push(taskWithOverdueStatus);
          } else if (taskDate && taskDate.getTime() < today.getTime() && !task.completed) {
            overdueTasks.push(taskWithOverdueStatus);
          }
          break;
        case 'completed':
          if (task.completed) {
            upcomingTasks.push(taskWithOverdueStatus);
          }
          break;
        case 'important':
          if (task.important && !task.completed) {
            upcomingTasks.push(taskWithOverdueStatus);
          }
          break;
        default:
          if (!task.completed) {
            upcomingTasks.push(taskWithOverdueStatus);
          }
          break;
      }
    });

    return { overdueTasks, upcomingTasks };
  };
  const showOverviewStrip =
    Boolean(activeProject) || activeTab === 'tasks' || activeTab === 'today';

  const scopedTasks = activeProject
    ? tasks.filter((task) => task.project === activeProject.id)
    : tasks;
  const stripCompleted = scopedTasks.filter((task) => task.completed).length;
  const stripTotal = scopedTasks.length;
  const stripRemaining = stripTotal - stripCompleted;
  const stripDueToday = scopedTasks.filter((task) => {
    if (!task.dueDate || task.completed) return false;
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() === today.getTime();
  }).length;
  const stripPct = stripTotal > 0 ? Math.round((stripCompleted / stripTotal) * 100) : 0;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#F6F9FC] font-sans">
        <div className="bg-white border border-slate-200/80 rounded-2xl px-8 py-6 shadow-sm flex items-center gap-3">
          <div className="h-5 w-5 rounded-full border-2 border-[#007AFF] border-t-transparent animate-spin" />
          <span className="text-sm font-medium text-slate-600">Loading tasks...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#F6F9FC] px-4 font-sans">
        <div className="bg-white border border-red-200 rounded-2xl px-8 py-6 shadow-sm max-w-sm text-center">
          <h2 className="text-base font-bold text-[#252b42]">Couldn&apos;t load tasks</h2>
          <p className="text-sm text-slate-500 mt-1">
            Please refresh the page or check your connection.
          </p>
        </div>
      </div>
    );
  }

  const { overdueTasks, upcomingTasks } = getFilteredTasks();

  return (
    <div className="flex h-dvh bg-[#F6F9FC] overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setShowAddTaskModal={startAddTask}
        completedTasksCount={completedTasksCount}
        totalTasksCount={totalTasksCount}
        uncompletedTasksCount={uncompletedTasksCount}
        upcomingTasksCount={upcomingTasksCount}
        importantTasksCount={importantTasksCount}
        todayTasksCount={todayTasksCount}
        userData={userData || userDataState}
        projects={projectsData}
        onOpenNewProject={() => {
          setEditingProject(null);
          setShowProjectModal(true);
        }}
        onOpenTemplates={() => setShowTemplatesModal(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <DashboardHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeTab={activeTab}
          activeProject={activeProject}
          onChangeProjectLayout={handleChangeProjectLayout}
          onEditProject={(proj) => {
            setEditingProject(proj);
            setShowProjectModal(true);
          }}
          onDeleteProject={(proj) => setProjectToDelete(proj)}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          completedCount={completedTasksCount}
          onClearCompleted={() => setShowClearCompletedModal(true)}
        />

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 animate-fade-in">
          <div className="max-w-4xl mx-auto w-full space-y-6">
            {/* Compact Scoped Overview Strip */}
            {showOverviewStrip && (
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="bg-white border border-slate-200/80 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3.5 shadow-sm flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                  <span className="text-xs font-medium text-slate-500">Remaining</span>
                  <span className="text-base sm:text-lg font-extrabold text-[#252b42] tabular-nums">
                    {stripRemaining}
                  </span>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3.5 shadow-sm flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                  <span className="text-xs font-medium text-slate-500">Due Today</span>
                  <span className="text-base sm:text-lg font-extrabold text-[#007AFF] tabular-nums">
                    {stripDueToday}
                  </span>
                </div>
                <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3.5 shadow-sm flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                  <span className="text-xs font-medium text-slate-500">Completed</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base sm:text-lg font-extrabold text-[#252b42] tabular-nums">
                      {stripCompleted}
                    </span>
                    <span className="text-[11px] font-semibold text-[#28C858] tabular-nums">
                      {stripPct}%
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-1 bg-[#28C858] transition-[width] duration-300"
                    style={{ width: `${stripPct}%` }}
                  />
                </div>
              </div>
            )}

            {activeProject && activeProject.layout === 'board' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                {/* To Do Column */}
                <div className="rounded-2xl bg-slate-100/80 border border-slate-200/80 p-4 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      To Do
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                      {upcomingTasks.filter((t) => !t.completed).length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {upcomingTasks
                      .filter((t) => !t.completed)
                      .map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          toggleTaskCompletion={toggleTaskCompletion}
                          toggleTaskImportance={toggleTaskImportance}
                          deleteTask={deleteTask}
                          editTask={startEditTask}
                          showTaskMenu={showTaskMenu}
                          setShowTaskMenu={setShowTaskMenu}
                          deadline={
                            task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : undefined
                          }
                          isOverdue={Boolean(task.isOverdue)}
                        />
                      ))}
                  </div>
                  <button
                    type="button"
                    onClick={startAddTask}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 hover:border-[#007AFF] hover:text-[#007AFF] py-2 text-xs font-semibold text-slate-500 transition-colors"
                  >
                    <Plus size={14} />
                    Add task
                  </button>
                </div>

                {/* Completed Column */}
                <div className="rounded-2xl bg-slate-100/80 border border-slate-200/80 p-4 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Completed
                    </h2>
                    <span className="text-xs font-semibold text-[#28C858] bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                      {upcomingTasks.filter((t) => t.completed).length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {upcomingTasks
                      .filter((t) => t.completed)
                      .map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          toggleTaskCompletion={toggleTaskCompletion}
                          toggleTaskImportance={toggleTaskImportance}
                          deleteTask={deleteTask}
                          editTask={startEditTask}
                          showTaskMenu={showTaskMenu}
                          setShowTaskMenu={setShowTaskMenu}
                          deadline={
                            task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : undefined
                          }
                          isOverdue={false}
                        />
                      ))}
                    {upcomingTasks.filter((t) => t.completed).length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-6">
                        Check off tasks to move them here.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <TaskList
                activeTab={activeTab}
                filteredTasks={upcomingTasks}
                showTaskMenu={showTaskMenu}
                setShowTaskMenu={setShowTaskMenu}
                toggleTaskCompletion={toggleTaskCompletion}
                toggleTaskImportance={toggleTaskImportance}
                deleteTask={deleteTask}
                editTask={startEditTask}
                onAddTask={startAddTask}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            )}

            {activeTab === 'upcoming' && overdueTasks.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center bg-red-50 text-red-600 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                    Overdue ({overdueTasks.length})
                  </span>
                  <div className="flex-1 h-px bg-red-200/70" />
                </div>
                <TaskList
                  activeTab={activeTab}
                  filteredTasks={overdueTasks}
                  showTaskMenu={showTaskMenu}
                  setShowTaskMenu={setShowTaskMenu}
                  toggleTaskCompletion={toggleTaskCompletion}
                  toggleTaskImportance={toggleTaskImportance}
                  deleteTask={deleteTask}
                  editTask={startEditTask}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      <button
        type="button"
        onClick={startAddTask}
        aria-label="Add task"
        className="md:hidden fixed bottom-5 right-5 z-30 h-14 w-14 rounded-full bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white shadow-lg shadow-blue-500/30 flex items-center justify-center transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
      >
        <Plus size={24} />
      </button>

      {showTaskModal && (
        <AddTaskModal
          isEditMode={isEditMode}
          taskData={taskData}
          setTaskData={setTaskData}
          handleSubmit={handleAddTask}
          closeModal={resetTaskForm}
          userId={localStorage.getItem("user_id") || ''}
          errorMessage={errorMessage}
          projects={projectsData}
        />
      )}

      {showProjectModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => {
            setShowProjectModal(false);
            setEditingProject(null);
          }}
          onSave={handleSaveProject}
          isSaving={isCreatingProject || isUpdatingProject}
        />
      )}

      {showTemplatesModal && (
        <ProjectTemplatesModal
          onClose={() => setShowTemplatesModal(false)}
          onUseTemplate={handleUseTemplate}
          isCreating={isCreatingProject}
        />
      )}

      {showClearCompletedModal && (
        <div
          className="fixed inset-0 bg-black/35 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => {
            if (!isClearingCompleted) setShowClearCompletedModal(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-completed-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white border border-slate-200/80 rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto animate-in font-sans"
          >
            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Trash2 size={20} aria-hidden="true" />
            </div>
            <h2
              id="clear-completed-title"
              className="mt-4 text-lg font-bold tracking-tight text-[#252b42]"
            >
              Clear {completedTasksCount} completed {completedTasksCount === 1 ? 'task' : 'tasks'}?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              All finished tasks will be permanently deleted. This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isClearingCompleted}
                onClick={() => setShowClearCompletedModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isClearingCompleted}
                onClick={handleClearCompleted}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isClearingCompleted ? 'Clearing...' : 'Clear all'}
              </button>
            </div>
          </div>
        </div>
      )}

      {projectToDelete && (
        <div
          className="fixed inset-0 bg-black/35 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => {
            if (!isDeletingProject) setProjectToDelete(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white border border-slate-200/80 rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto animate-in font-sans"
          >
            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Trash2 size={20} aria-hidden="true" />
            </div>
            <h2
              id="delete-project-title"
              className="mt-4 text-lg font-bold tracking-tight text-[#252b42] break-words"
            >
              Delete &ldquo;{projectToDelete.name}&rdquo;?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              This project will be permanently removed. Any tasks inside it will
              stay safe in All Tasks.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeletingProject}
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingProject}
                onClick={() => handleDeleteProject(projectToDelete)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isDeletingProject ? 'Deleting...' : 'Delete project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;