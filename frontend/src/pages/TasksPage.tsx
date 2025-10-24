/**
 * Tasks Page - Task management and checklist
 */

import { useState } from 'react';
import { CheckCircle2, Circle, Calendar, Flag, Plus, Filter } from 'lucide-react';

const SAMPLE_TASKS = [
  {
    id: 1,
    title: 'Book IELTS exam',
    description: 'Schedule your English proficiency test',
    priority: 'high' as const,
    dueDate: '2025-11-15',
    completed: false,
    category: 'Tests',
  },
  {
    id: 2,
    title: 'Request official transcripts',
    description: 'From your undergraduate institution',
    priority: 'medium' as const,
    dueDate: '2025-11-20',
    completed: false,
    category: 'Documents',
  },
  {
    id: 3,
    title: 'Identify LOR writers',
    description: 'Choose 3 professors or supervisors',
    priority: 'medium' as const,
    dueDate: '2025-11-25',
    completed: true,
    category: 'Documents',
  },
  {
    id: 4,
    title: 'Shortlist 10-12 universities',
    description: 'Based on your profile and preferences',
    priority: 'high' as const,
    dueDate: '2025-11-30',
    completed: false,
    category: 'Applications',
  },
  {
    id: 5,
    title: 'Draft Statement of Purpose',
    description: 'Write first version for review',
    priority: 'medium' as const,
    dueDate: '2025-12-05',
    completed: false,
    category: 'Documents',
  },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const toggleTask = (id: number) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const filteredTasks = filterCategory === 'all'
    ? tasks
    : tasks.filter(task => task.category === filterCategory);

  const categories = ['all', ...Array.from(new Set(tasks.map(t => t.category)))];
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E3F2FD] via-white to-[#F5F5F5] p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1A237E] mb-2">Your Tasks</h1>
          <p className="text-gray-600">
            {completedCount} of {tasks.length} tasks completed
          </p>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-medium text-[#1A237E]">
              {Math.round((completedCount / tasks.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-[#1A237E] to-[#3949AB] h-3 rounded-full transition-all"
              style={{ width: `${(completedCount / tasks.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-4 mb-6">
          <Filter className="w-5 h-5 text-gray-500" />
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterCategory === cat
                    ? 'bg-[#1A237E] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {cat === 'all' ? 'All Tasks' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`bg-white rounded-xl p-5 shadow-sm border transition-all hover:shadow-md ${
                task.completed ? 'border-green-200 bg-green-50/30' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Checkbox */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className="mt-1 flex-shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-400 hover:text-[#1A237E]" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3
                    className={`font-semibold mb-1 ${
                      task.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">{task.description}</p>

                  <div className="flex items-center gap-4 text-xs">
                    {/* Category */}
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {task.category}
                    </span>

                    {/* Due Date */}
                    <div className="flex items-center gap-1 text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>

                    {/* Priority */}
                    <div className="flex items-center gap-1">
                      <Flag
                        className={`w-3 h-3 ${
                          task.priority === 'high'
                            ? 'text-red-500'
                            : 'text-yellow-500'
                        }`}
                      />
                      <span
                        className={
                          task.priority === 'high'
                            ? 'text-red-600'
                            : 'text-yellow-600'
                        }
                      >
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Task Button */}
        <button className="mt-6 w-full bg-white border-2 border-dashed border-gray-300 rounded-xl p-4 text-gray-600 hover:border-[#1A237E] hover:text-[#1A237E] transition-colors flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" />
          Add New Task
        </button>
      </div>
    </div>
  );
}
