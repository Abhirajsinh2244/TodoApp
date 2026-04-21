import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import type { Todo } from '../../lib/validation';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

export function TodoList({ refreshTrigger }: { refreshTrigger: number }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTodos = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.from('todos').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTodos(data || []);
    } catch (error) {
      toast.error('Failed to load tasks.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchTodos(); }, [refreshTrigger]);

  const toggleTodo = async (id: string, currentStatus: boolean) => {
    setTodos((c) => c.map((t) => (t.id === id ? { ...t, is_completed: !currentStatus } : t)));
    const { error } = await supabase.from('todos').update({ is_completed: !currentStatus }).eq('id', id);
    if (error) { toast.error('Update failed.'); fetchTodos(); }
  };

  const deleteTodo = async (id: string) => {
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (error) toast.error('Failed to delete.');
    else { setTodos((c) => c.filter((t) => t.id !== id)); toast.success('Task deleted'); }
  };
  
  // ... (keep the existing fetch, toggle, and delete logic)

  if (isLoading) return (
    <div className="flex justify-center p-12">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
    </div>
  );
  
  if (todos.length === 0) return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <p className="text-sm font-medium text-slate-900">No tasks found</p>
      <p className="mt-1 text-sm text-slate-500">Get started by creating a new task above.</p>
    </div>
  );

  return (
    <div className="w-full space-y-4">
      {todos.map((todo) => (
        <div 
          key={todo.id} 
          className={cn(
            "group flex items-start gap-4 rounded-xl border p-5 transition-all duration-200 hover:shadow-md", 
            todo.is_completed 
              ? "bg-slate-50 border-slate-200 opacity-75" 
              : "bg-white border-slate-200 shadow-sm"
          )}
        >
          <input 
            type="checkbox" 
            checked={todo.is_completed} 
            onChange={() => toggleTodo(todo.id, todo.is_completed)} 
            className="mt-1 h-5 w-5 cursor-pointer rounded border-slate-300 text-blue-600 transition-colors focus:ring-blue-600" 
          />
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-3">
              <p className={cn(
                "font-semibold text-slate-900 transition-all", 
                todo.is_completed && "line-through text-slate-500"
              )}>
                {todo.title}
              </p>
              {todo.priority === 'high' && !todo.is_completed && (
                <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600 ring-1 ring-inset ring-red-500/10">
                  High Priority
                </span>
              )}
            </div>
            {todo.description && (
              <p className={cn("text-sm", todo.is_completed ? "text-slate-400" : "text-slate-600")}>
                {todo.description}
              </p>
            )}
            {todo.due_date && (
              <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                {new Date(todo.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            onClick={() => deleteTodo(todo.id)}
            className="opacity-0 transition-opacity group-hover:opacity-100 text-slate-400 hover:text-red-600 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      ))}
    </div>
  );
}