import React, { useState } from "react";
import {
  BookOpen,
  Briefcase,
  Columns3,
  HeartPulse,
  List,
  Rocket,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { IProjectPayload } from "@/services/projects/projects";
import { cn } from "@/lib/utils";

type TemplateCategory = "All" | "Study" | "Personal" | "Work";

interface ProjectTemplate {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, "All">;
  description: string;
  color: string;
  layout: "list" | "board";
  icon: React.ComponentType<{ size?: number; className?: string }>;
  starterTasks: string[];
}

const TEMPLATES: ProjectTemplate[] = [
  {
    id: "semester-coursework",
    name: "Semester Coursework",
    category: "Study",
    description: "Track lectures, readings, assignments, and project milestones.",
    color: "#007AFF",
    layout: "list",
    icon: BookOpen,
    starterTasks: [
      "Add syllabus deadlines for all courses",
      "Organize weekly reading list",
      "Plan first major assignment outline",
      "Schedule weekly study review block",
    ],
  },
  {
    id: "exam-prep",
    name: "Exam Prep Sprint",
    category: "Study",
    description: "Break exam prep into focused review topics and practice tests.",
    color: "#7C3AED",
    layout: "board",
    icon: Target,
    starterTasks: [
      "List all exam topics by confidence level",
      "Summarize key formulas and concepts",
      "Complete one timed practice set",
      "Review weak areas before exam day",
    ],
  },
  {
    id: "weekly-reset",
    name: "Weekly Reset",
    category: "Personal",
    description: "A calm weekend checklist to clear loose ends and plan ahead.",
    color: "#28C858",
    layout: "list",
    icon: Sparkles,
    starterTasks: [
      "Clear overdue tasks from last week",
      "Review upcoming deadlines for the next 7 days",
      "Pick top 3 priorities for Monday",
      "Tidy desk and inbox",
    ],
  },
  {
    id: "habit-wellness",
    name: "Habit & Wellness Routine",
    category: "Personal",
    description: "Stay consistent with movement, hydration, sleep, and meals.",
    color: "#0D9488",
    layout: "list",
    icon: HeartPulse,
    starterTasks: [
      "Plan 3 workouts for the week",
      "Prep groceries for healthy lunches",
      "Set a consistent weeknight bedtime",
      "Schedule one screen-free break",
    ],
  },
  {
    id: "side-project",
    name: "Portfolio / Side Project",
    category: "Work",
    description: "Ship a personal app, site, or creative build step by step.",
    color: "#F59E0B",
    layout: "board",
    icon: Rocket,
    starterTasks: [
      "Define core MVP scope and features",
      "Draft rough wireframes or layout notes",
      "Build the first working prototype",
      "Test on mobile and polish copy",
    ],
  },
  {
    id: "job-hunt",
    name: "Job & Internship Hunt",
    category: "Work",
    description: "Keep applications, resume updates, and interviews organized.",
    color: "#FF5E5B",
    layout: "board",
    icon: Briefcase,
    starterTasks: [
      "Update resume and portfolio links",
      "Shortlist 5 target roles to apply for",
      "Submit tailored applications",
      "Prepare answers for common interview questions",
    ],
  },
];

const CATEGORIES: TemplateCategory[] = ["All", "Study", "Personal", "Work"];

interface ProjectTemplatesModalProps {
  onClose: () => void;
  onUseTemplate: (payload: IProjectPayload) => void;
  isCreating?: boolean;
}

const ProjectTemplatesModal: React.FC<ProjectTemplatesModalProps> = ({
  onClose,
  onUseTemplate,
  isCreating = false,
}) => {
  const [category, setCategory] = useState<TemplateCategory>("All");
  const [query, setQuery] = useState("");

  const filtered = TEMPLATES.filter((t) => {
    const matchesCat = category === "All" || t.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div
      className="fixed inset-0 bg-black/35 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white border border-slate-200/80 rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row max-h-[90dvh] animate-in"
      >
        {/* Left Category Rail */}
        <aside className="w-full md:w-56 shrink-0 bg-slate-50/70 border-b md:border-b-0 md:border-r border-slate-200/80 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-[#252b42]">
              Templates
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close templates"
              className="md:hidden rounded-lg p-1 text-slate-400 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search templates..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-sm text-[#252b42] placeholder:text-slate-400 focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10"
            />
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-3 py-2 rounded-xl text-sm text-left whitespace-nowrap transition-colors",
                  category === cat
                    ? "bg-[#007AFF]/10 text-[#007AFF] font-semibold"
                    : "text-slate-600 font-medium hover:bg-slate-200/50 hover:text-[#252b42]"
                )}
              >
                {cat}
              </button>
            ))}
          </nav>
        </aside>

        {/* Right Template Grid */}
        <section className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/80 shrink-0 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-[#252b42]">
                Starter Templates
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick a ready-made project with starter tasks you can customize.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close templates"
              className="hidden md:inline-flex rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {filtered.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-12">
                No templates match your search.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map((template) => {
                  const Icon = template.icon;
                  return (
                    <div
                      key={template.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: template.color }}
                          >
                            <Icon size={20} />
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            {template.layout === "board" ? (
                              <Columns3 size={12} />
                            ) : (
                              <List size={12} />
                            )}
                            {template.layout === "board" ? "Board" : "List"}
                          </span>
                        </div>

                        <h4 className="mt-3 text-sm font-bold text-[#252b42]">
                          {template.name}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {template.description}
                        </p>
                        <p className="mt-3 text-[11px] font-medium text-slate-400">
                          Includes {template.starterTasks.length} starter tasks
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isCreating}
                        onClick={() =>
                          onUseTemplate({
                            name: template.name,
                            description: template.description,
                            color: template.color,
                            layout: template.layout,
                            starter_tasks: template.starterTasks,
                          })
                        }
                        className="mt-4 w-full rounded-xl bg-slate-100 hover:bg-[#007AFF] text-[#252b42] hover:text-white py-2 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        {isCreating ? "Creating..." : "Use template"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProjectTemplatesModal;
