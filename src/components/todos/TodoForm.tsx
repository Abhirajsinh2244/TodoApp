import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { todoSchema, type TodoFormValues } from '../../lib/validation';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';

interface TodoFormProps {
  onSuccess?: () => void;
}

export function TodoForm({ onSuccess }: TodoFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TodoFormValues>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      due_date: '',
      is_completed: false,
    },
  });

  const onSubmit = async (data: TodoFormValues) => {
    try {
      // We removed the auth check and user_id requirement
      const { error } = await supabase.from('todos').insert({
        ...data,
        due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
      });

      if (error) throw error;
      toast.success('Task created successfully!');
      reset();
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Failed to create task.');
      console.error(error);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit(onSubmit)} 
      className="w-full space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="space-y-4">
        <Input label="Task Title" placeholder="What needs to be done?" {...register('title')} error={errors.title?.message} />
        <Input label="Details (Optional)" placeholder="Add some extra context..." {...register('description')} error={errors.description?.message} />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Priority Level" {...register('priority')} error={errors.priority?.message}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="very high">Very High</option>
          </Select>
          <Input type="date" label="Due Date" {...register('due_date')} error={errors.due_date?.message} />
        </div>
      </div>

      <div className="pt-2">
        <Button type="submit" className="w-full sm:w-auto sm:min-w-35" isLoading={isSubmitting}>
          Create Task
        </Button>
      </div>
    </form>
  );
}