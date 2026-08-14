import React from 'react';
import { Search, Filter, RefreshCw, BarChart2 } from 'lucide-react';

export default function FilterBar({ 
  priorityFilter, 
  setPriorityFilter, 
  searchQuery, 
  setSearchQuery, 
  totalTasks, 
  onRefresh, 
  isLoading 
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-sm mb-6">
      
      {/* Left: Search input & Priority filter */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter tasks by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium hidden md:inline">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="All" className="bg-slate-900 text-slate-200">All Priorities</option>
            <option value="High" className="bg-slate-900 text-slate-200">🔴 High Priority</option>
            <option value="Medium" className="bg-slate-900 text-slate-200">🟡 Medium Priority</option>
            <option value="Low" className="bg-slate-900 text-slate-200">🟢 Low Priority</option>
          </select>
        </div>
      </div>

      {/* Right: Task Count Badge & Refresh */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-xl text-xs font-medium">
          <BarChart2 className="w-3.5 h-3.5" />
          <span>Total Tasks: <strong>{totalTasks}</strong></span>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="p-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-slate-200 transition-all active:scale-95 disabled:opacity-50"
          title="Refresh board data"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

    </div>
  );
}
