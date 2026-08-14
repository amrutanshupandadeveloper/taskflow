import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Board from './components/Board';

export default function App() {
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [boardName, setBoardName] = useState('TaskFlow Product Board');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white">
      <Navbar 
        onOpenCreateModal={() => setIsCreateModalOpen(true)} 
        boardName={boardName}
      />
      <main className="flex-1">
        <Board
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isCreateModalOpen={isCreateModalOpen}
          setIsCreateModalOpen={setIsCreateModalOpen}
          setBoardName={setBoardName}
        />
      </main>
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600">
        TaskFlow — Full-Stack Take-Home Assessment Project
      </footer>
    </div>
  );
}
