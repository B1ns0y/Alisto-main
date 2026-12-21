import React, { useState } from "react";
import { Columns3, List, X } from "lucide-react";
import { IProject } from "@/interface/interfaces";
import { IProjectPayload } from "@/services/projects/projects";
import { cn } from "@/lib/utils";

const PROJECT_COLORS = [
  { label: "Blue", value: "#007AFF" },
  { label: "Green", value: "#28C858" },
  { label: "Coral", value: "#FF5E5B" },
  { label: "Amber", value: "#F59E0B" },
  { label: "Violet", value: "#7C3AED" },
  { label: "Teal", value: "#0D9488" },
  { label: "Slate", value: "#64748B" },
] as const;

interface ProjectModalProps {
  project?: IProject | null;
  onClose: () => void;
  onSave: (payload: IProjectPayload) => void;
  isSaving?: boolean;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onSave,
  isSaving = false,
}) => {
  const [name, setName] = useState(project?.name || "");
  const [description, setDescription] = useState(project?.description || "");
  const [color, setColor] = useState(project?.color || PROJECT_COLORS[0].value);
  const [layout, setLayout] = useState<"list" | "board">(project?.layout || "list");

  const isEditMode = Boolean(project);
  const canSubmit = name.trim().length > 0 && !isSaving;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      color,
      layout,
    });
  };

  return (
    <div
      className="fixed inset-0 bg-black/35 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xl max-h-[92dvh] flex flex-col overflow-hidden animate-in"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 shrink-0 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-[#252b42]">
            {isEditMode ? "Edit project" : "New project"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Name */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="project-name"
                className="text-sm font-medium text-[#252b42]"
              >
                Name
              </label>
              <span className="text-xs text-slate-400">{name.length}/120</span>
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <input
                id="project-name"
                type="text"
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Semester Coursework"
                autoFocus
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2.5 text-sm text-[#252b42] placeholder:text-slate-400 focus:bg-white focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="project-description"
              className="block text-sm font-medium text-[#252b42] mb-1.5"
            >
              Description <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="project-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-[#252b42] placeholder:text-slate-400 focus:bg-white focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors resize-none"
            />
          </div>

          {/* Color */}
          <div>
            <span className="block text-sm font-medium text-[#252b42] mb-2">
              Color
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {PROJECT_COLORS.map((swatch) => {
                const isSelected = color === swatch.value;
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    aria-label={swatch.label}
                    onClick={() => setColor(swatch.value)}
                    className={cn(
                      "w-7 h-7 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#007AFF]",
                      isSelected && "ring-2 ring-offset-2 ring-slate-400 scale-105"
                    )}
                    style={{ backgroundColor: swatch.value }}
                  />
                );
              })}
            </div>
          </div>

          {/* Layout */}
          <div>
            <span className="block text-sm font-medium text-[#252b42] mb-2">
              Default layout
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setLayout("list")}
                className={cn(
                  "flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors",
                  layout === "list"
                    ? "bg-white text-[#252b42] shadow-sm"
                    : "text-slate-500 hover:text-[#252b42]"
                )}
              >
                <List size={16} />
                List
              </button>
              <button
                type="button"
                onClick={() => setLayout("board")}
                className={cn(
                  "flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors",
                  layout === "board"
                    ? "bg-white text-[#252b42] shadow-sm"
                    : "text-slate-500 hover:text-[#252b42]"
                )}
              >
                <Columns3 size={16} />
                Board
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {isSaving ? "Saving..." : isEditMode ? "Save changes" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectModal;
