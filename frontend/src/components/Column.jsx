import React, { useState } from 'react';
import TaskCard from './TaskCard';
import { Plus, CircleDot } from 'lucide-react';

const COLUMN_COLORS = {
  'To Do': 'border-t-amber-500 text-amber-400',
  'In Progress': 'border-t-blue-500 text-blue-400',
  'Done': 'border-t-emerald-500 text-emerald-400'
};

export default function Column({ column, columns, onEditTask, onDeleteTask, onMoveTask, onAddTask }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (dataStr) {
        const { taskId, sourceColumnId } = JSON.parse(dataStr);
        if (sourceColumnId !== column.id) {
          onMoveTask(taskId, column.id);
        }
      }
    } catch (err) {
      console.error('Failed to handle drop event:', err);
    }
  };

  const colorClass = COLUMN_COLORS[column.name] || 'border-t-slate-500 text-slate-400';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-full min-w-[280px] max-w-sm bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 transition-all duration-200 ${
        isDragOver ? 'bg-slate-800/80 border-blue-500/50 ring-2 ring-blue-500/20' : ''
      }`}
    >
      {/* Column Header */}
      <div className={`flex items-center justify-between pb-3 border-b border-slate-800 mb-4 border-t-2 pt-2 rounded-t-lg ${colorClass}`}>
        <div className="flex items-center gap-2">
          <CircleDot className="w-4 h-4" />
          <h2 className="font-semibold text-slate-200 text-sm tracking-wide">
            {column.name}
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/50">
            {column.tasks ? column.tasks.length : 0}
          </span>
        </div>

        <button
          onClick={() => onAddTask(column.id)}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title="Add task to column"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Task Cards Container */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[150px]">
        {column.tasks && column.tasks.length > 0 ? (
          column.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              columns={columns}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onMove={onMoveTask}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-32 border border-dashed border-slate-800 rounded-xl p-4 text-center">
            <p className="text-xs text-slate-500">No tasks in this column</p>
            <button
              onClick={() => onAddTask(column.id)}
              className="mt-2 text-xs text-blue-400 hover:text-blue-300 font-medium hover:underline"
            >
              + Create a task
            </button>
          </div>
        )}
      </div>

      {/* Add Task Quick Action Footer */}
      <button
        onClick={() => onAddTask(column.id)}
        className="mt-3 w-full py-2 px-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-xl transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Task
      </button>
    </div>
  );
}
