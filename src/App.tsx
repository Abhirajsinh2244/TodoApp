// src/App.tsx
import { useState } from 'react';
import { Toaster } from 'sonner';
import { TodoForm } from './components/todos/TodoForm';
import { TodoList } from './components/todos/TodoList';

export default function App() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="mx-auto max-w-2xl space-y-10">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            My Tasks
          </h1>
          <p className="text-base text-slate-500">
            Organize your day and stay productive.
          </p>
        </header>
        
        <div className="space-y-8">
          <TodoForm onSuccess={() => setRefresh(prev => prev + 1)} />
          <TodoList refreshTrigger={refresh} />
        </div>
      </div>
      
      <Toaster position="top-center" richColors />
    </div>
  );
}