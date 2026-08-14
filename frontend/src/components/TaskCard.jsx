import React from 'react';
import { GripVertical, Edit2, Trash2, ArrowRightLeft, Calendar } from 'lucide-react';

const PRIORITY_STYLES = {
  High: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
};

export default function TaskCard({ task, columns, onEdit, onDelete, onMove }) {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ taskId: task.id, sourceColumnId: task.column_id }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="group relative bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing hover:-translate-y-0.5"
    >
      {/* Top row: Priority badge & action icons */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium}`}>
          {task.priority} Priority
        </span>

        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            title="Edit task"
            className="p-1 rounded-md text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            title="Delete task"
            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <div className="p-1 text-slate-600 group-hover:text-slate-400">
            <GripVertical className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Task Title */}
      <h3 className="font-medium text-slate-100 text-sm leading-snug mb-1.5 break-words">
        {task.title}
      </h3>

      {/* Task Description */}
      {task.description && (
        <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Card Footer: Date & Accessible Column Selector */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/80">
        <span className="flex items-center gap-1 text-[11px]">
          <Calendar className="w-3 h-3 text-slate-500" />
          {formatDate(task.created_at)}
        </span>

        {/* Dropdown Quick Move (Alternative to drag-and-drop) */}
        <div className="flex items-center gap-1">
          <ArrowRightLeft className="w-3 h-3 text-slate-500" />
          <select
            value={task.column_id}
            onChange={(e) => onMove(task.id, Number(e.target.value))}
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus:border-blue-500 cursor-pointer hover:border-slate-700"
            title="Move column"
          >
            {columns.map((col) => (
              <option key={col.id} value={col.id}>
                Move to {col.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
