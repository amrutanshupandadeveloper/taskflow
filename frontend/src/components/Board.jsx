import React, { useState, useEffect, useCallback } from 'react';
import Column from './Column';
import FilterBar from './FilterBar';
import TaskModal from './TaskModal';
import Toast from './Toast';
import { api } from '../services/api';
import { Loader2, AlertCircle } from 'lucide-react';

export default function Board({ priorityFilter, setPriorityFilter, searchQuery, setSearchQuery, isCreateModalOpen, setIsCreateModalOpen, setBoardName }) {
  const [board, setBoard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Modal State
  const [editingTask, setEditingTask] = useState(null);
  const [defaultColumnId, setDefaultColumnId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch Board Data
  const loadBoardData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await api.getBoard(priorityFilter, searchQuery);
      setBoard(data.board);
      if (data.board?.name && setBoardName) {
        setBoardName(data.board.name);
      }
    } catch (err) {
      console.error('Failed to load board:', err);
      setError(err.message || 'Failed to load task board');
      showToast(err.message || 'Unable to connect to server', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [priorityFilter, searchQuery, setBoardName]);

  useEffect(() => {
    loadBoardData();
  }, [loadBoardData]);

  // Task Actions
  const handleCreateTask = async (taskData) => {
    try {
      await api.createTask(taskData);
      showToast('Task created successfully');
      await loadBoardData();
    } catch (err) {
      showToast(err.message || 'Could not create task', 'error');
      throw err;
    }
  };

  const handleUpdateTask = async (taskData) => {
    try {
      if (!editingTask) return;
      await api.updateTask(editingTask.id, taskData);
      showToast('Task updated successfully');
      setEditingTask(null);
      await loadBoardData();
    } catch (err) {
      showToast(err.message || 'Could not update task', 'error');
      throw err;
    }
  };

  const handleMoveTask = async (taskId, targetColumnId) => {
    try {
      // Optimistic UI update
      setBoard((prevBoard) => {
        if (!prevBoard) return prevBoard;
        let movedTaskObj = null;

        const updatedColumns = prevBoard.columns.map((col) => {
          const task = col.tasks?.find((t) => t.id === taskId);
          if (task) {
            movedTaskObj = { ...task, column_id: targetColumnId };
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== taskId)
            };
          }
          return col;
        });

        if (movedTaskObj) {
          return {
            ...prevBoard,
            columns: updatedColumns.map((col) =>
              col.id === targetColumnId
                ? { ...col, tasks: [...col.tasks, movedTaskObj] }
                : col
            )
          };
        }
        return prevBoard;
      });

      await api.moveTask(taskId, targetColumnId);
      showToast('Task moved');
    } catch (err) {
      showToast(err.message || 'Failed to move task', 'error');
      await loadBoardData(); // Rollback on failure
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(taskId);
      showToast('Task deleted');
      await loadBoardData();
    } catch (err) {
      showToast(err.message || 'Failed to delete task', 'error');
    }
  };

  const handleOpenAddForColumn = (columnId) => {
    setDefaultColumnId(columnId);
    setIsCreateModalOpen(true);
  };

  const totalTasksCount = board
    ? board.columns.reduce((acc, col) => acc + (col.tasks ? col.tasks.length : 0), 0)
    : 0;

  if (isLoading && !board) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-sm text-slate-400 font-medium">Loading TaskFlow Board...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Toast Feedback Banner */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Filter Bar */}
      <FilterBar
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        totalTasks={totalTasksCount}
        onRefresh={loadBoardData}
        isLoading={isLoading}
      />

      {/* Backend Error Banner */}
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-950/50 border border-rose-800/80 text-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-sm">Server Connection Failed</h4>
              <p className="text-xs text-rose-300/80">{error}</p>
            </div>
          </div>
          <button
            onClick={loadBoardData}
            className="px-3 py-1.5 bg-rose-900 hover:bg-rose-800 text-xs font-semibold rounded-xl transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Columns Grid */}
      {board && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {board.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              columns={board.columns}
              onEditTask={(task) => setEditingTask(task)}
              onDeleteTask={handleDeleteTask}
              onMoveTask={handleMoveTask}
              onAddTask={handleOpenAddForColumn}
            />
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      <TaskModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setDefaultColumnId(null);
        }}
        onSubmit={handleCreateTask}
        columns={board?.columns || []}
        initialTask={defaultColumnId ? { column_id: defaultColumnId } : null}
      />

      {/* Edit Task Modal */}
      <TaskModal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={handleUpdateTask}
        columns={board?.columns || []}
        initialTask={editingTask}
      />
    </div>
  );
}
