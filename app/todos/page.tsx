'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Flag,
  User,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { Card, CardHeader, CardTitle, Button, Modal, Input, Select, Avatar, Badge } from '@/components/ui';
import { useTodoStore } from '@/stores/todoStore';
import { useFamilyStore } from '@/stores/familyStore';
import { Todo, TodoList } from '@/types';
import { cn, memberColors } from '@/lib/utils';

const priorityOptions = [
  { value: 'low', label: 'Low Priority' },
  { value: 'medium', label: 'Medium Priority' },
  { value: 'high', label: 'High Priority' },
];

const priorityColors = {
  low: 'text-green-500',
  medium: 'text-yellow-500',
  high: 'text-red-500',
};

export default function TodosPage() {
  const {
    todos,
    lists,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    addList,
    deleteList,
    initialize: initializeTodos,
  } = useTodoStore();
  const { members, initialize: initializeFamily } = useFamilyStore();
  
  const [selectedList, setSelectedList] = useState<string>('all');
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [expandedLists, setExpandedLists] = useState<Set<string>>(new Set(lists.map((l) => l.id)));
  
  const [newTodo, setNewTodo] = useState({
    title: '',
    listId: 'default',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    assignedTo: '',
  });
  
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(memberColors[0]);

  useEffect(() => {
    initializeTodos();
    initializeFamily();
  }, [initializeTodos, initializeFamily]);

  // Filter todos
  const filteredTodos = selectedList === 'all'
    ? todos
    : todos.filter((t) => t.listId === selectedList);

  // Group todos by list
  const todosByList = lists.reduce((acc, list) => {
    acc[list.id] = filteredTodos.filter((t) => t.listId === list.id);
    return acc;
  }, {} as Record<string, Todo[]>);

  // Stats
  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.completed).length;
  const pendingTodos = totalTodos - completedTodos;
  const overdueTodos = todos.filter((t) => {
    if (t.completed || !t.dueDate) return false;
    return isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate));
  }).length;

  const toggleList = (listId: string) => {
    const newExpanded = new Set(expandedLists);
    if (newExpanded.has(listId)) {
      newExpanded.delete(listId);
    } else {
      newExpanded.add(listId);
    }
    setExpandedLists(newExpanded);
  };

  const handleSaveTodo = () => {
    if (!newTodo.title.trim()) return;

    const todoData = {
      title: newTodo.title,
      listId: newTodo.listId,
      priority: newTodo.priority,
      dueDate: newTodo.dueDate || undefined,
      assignedTo: newTodo.assignedTo || undefined,
      completed: editingTodo?.completed || false,
    };

    if (editingTodo) {
      updateTodo(editingTodo.id, todoData);
    } else {
      addTodo(todoData);
    }

    resetTodoForm();
  };

  const resetTodoForm = () => {
    setShowTodoModal(false);
    setEditingTodo(null);
    setNewTodo({
      title: '',
      listId: selectedList === 'all' ? 'default' : selectedList,
      priority: 'medium',
      dueDate: '',
      assignedTo: '',
    });
  };

  const openEditModal = (todo: Todo) => {
    setEditingTodo(todo);
    setNewTodo({
      title: todo.title,
      listId: todo.listId,
      priority: todo.priority,
      dueDate: todo.dueDate || '',
      assignedTo: todo.assignedTo || '',
    });
    setShowTodoModal(true);
  };

  const handleAddList = () => {
    if (!newListName.trim()) return;
    addList({ name: newListName, color: newListColor, icon: '📋' });
    setNewListName('');
    setNewListColor(memberColors[0]);
    setShowListModal(false);
  };

  const getDueDateLabel = (dueDate: string) => {
    const date = parseISO(dueDate);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isPast(date)) return 'Overdue';
    return format(date, 'MMM d');
  };

  const getDueDateColor = (dueDate: string, completed: boolean) => {
    if (completed) return 'text-[var(--text-muted)]';
    const date = parseISO(dueDate);
    if (isPast(date) && !isToday(date)) return 'text-red-500';
    if (isToday(date)) return 'text-primary-500';
    if (isTomorrow(date)) return 'text-yellow-500';
    return 'text-[var(--text-secondary)]';
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto page-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
            <CheckSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">To-Do Lists</h1>
            <p className="text-[var(--text-secondary)]">
              {pendingTodos} pending • {completedTodos} completed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => setShowListModal(true)}>
            <Plus className="w-4 h-4" />
            New List
          </Button>
          <Button onClick={() => {
            setNewTodo((prev) => ({ ...prev, listId: selectedList === 'all' ? 'default' : selectedList }));
            setShowTodoModal(true);
          }}>
            <Plus className="w-4 h-4" />
            Add Task
          </Button>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <div className="text-2xl font-bold">{totalTodos}</div>
              <div className="text-sm text-[var(--text-secondary)]">Total</div>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <Flag className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <div className="text-2xl font-bold">{pendingTodos}</div>
              <div className="text-sm text-[var(--text-secondary)]">Pending</div>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <div className="text-2xl font-bold">{completedTodos}</div>
              <div className="text-sm text-[var(--text-secondary)]">Completed</div>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <div className="text-2xl font-bold">{overdueTodos}</div>
              <div className="text-sm text-[var(--text-secondary)]">Overdue</div>
            </div>
          </div>
        </Card>
      </div>

      {/* List tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedList('all')}
          className={cn(
            'px-4 py-2 rounded-xl whitespace-nowrap transition-colors',
            selectedList === 'all'
              ? 'bg-primary-500 text-white'
              : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
          )}
        >
          All Tasks
        </button>
        {lists.map((list) => (
          <button
            key={list.id}
            onClick={() => setSelectedList(list.id)}
            className={cn(
              'px-4 py-2 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2',
              selectedList === list.id
                ? 'text-white'
                : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
            )}
            style={{
              backgroundColor: selectedList === list.id ? list.color : undefined,
            }}
          >
            <span>{list.icon}</span>
            {list.name}
            <Badge size="sm" variant="default">
              {todosByList[list.id]?.filter((t) => !t.completed).length || 0}
            </Badge>
          </button>
        ))}
      </div>

      {/* Todo lists */}
      <div className="space-y-4">
        {lists.map((list) => {
          const listTodos = todosByList[list.id] || [];
          if (selectedList !== 'all' && selectedList !== list.id) return null;
          if (listTodos.length === 0 && selectedList !== 'all') return null;

          const isExpanded = expandedLists.has(list.id);
          const pendingCount = listTodos.filter((t) => !t.completed).length;
          const completedCount = listTodos.filter((t) => t.completed).length;

          return (
            <Card key={list.id} padding="none">
              {/* List header */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors"
                onClick={() => toggleList(list.id)}
              >
                <div className="flex items-center gap-3">
                  <button className="p-1">
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-[var(--text-muted)]" />
                    )}
                  </button>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="text-lg mr-1">{list.icon}</span>
                  <span className="font-medium">{list.name}</span>
                  <span className="text-sm text-[var(--text-muted)]">
                    {pendingCount} pending, {completedCount} done
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (list.id !== 'default') deleteList(list.id);
                  }}
                  className={cn(
                    'p-2 rounded-lg hover:bg-[var(--surface-secondary)] text-[var(--text-muted)]',
                    list.id === 'default' && 'invisible'
                  )}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Todos */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-2">
                      {listTodos.length === 0 ? (
                        <p className="text-center py-8 text-[var(--text-muted)]">
                          No tasks in this list
                        </p>
                      ) : (
                        <>
                          {/* Pending todos first */}
                          {listTodos
                            .filter((t) => !t.completed)
                            .map((todo) => (
                              <TodoItem
                                key={todo.id}
                                todo={todo}
                                members={members}
                                onToggle={() => toggleTodo(todo.id)}
                                onEdit={() => openEditModal(todo)}
                                onDelete={() => deleteTodo(todo.id)}
                                getDueDateLabel={getDueDateLabel}
                                getDueDateColor={getDueDateColor}
                              />
                            ))}
                          
                          {/* Completed todos */}
                          {listTodos
                            .filter((t) => t.completed)
                            .map((todo) => (
                              <TodoItem
                                key={todo.id}
                                todo={todo}
                                members={members}
                                onToggle={() => toggleTodo(todo.id)}
                                onEdit={() => openEditModal(todo)}
                                onDelete={() => deleteTodo(todo.id)}
                                getDueDateLabel={getDueDateLabel}
                                getDueDateColor={getDueDateColor}
                              />
                            ))}
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      {/* Todo Modal */}
      <Modal
        isOpen={showTodoModal}
        onClose={resetTodoForm}
        title={editingTodo ? 'Edit Task' : 'New Task'}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Task"
            value={newTodo.title}
            onChange={(e) => setNewTodo((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="What needs to be done?"
          />

          <Select
            label="List"
            value={newTodo.listId}
            onChange={(e) => setNewTodo((prev) => ({ ...prev, listId: e.target.value }))}
            options={lists.map((l) => ({ value: l.id, label: `${l.icon} ${l.name}` }))}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              value={newTodo.priority}
              onChange={(e) => setNewTodo((prev) => ({ ...prev, priority: e.target.value as 'low' | 'medium' | 'high' }))}
              options={priorityOptions}
            />
            <Input
              label="Due Date"
              type="date"
              value={newTodo.dueDate}
              onChange={(e) => setNewTodo((prev) => ({ ...prev, dueDate: e.target.value }))}
            />
          </div>

          {members.length > 0 && (
            <Select
              label="Assign to"
              value={newTodo.assignedTo}
              onChange={(e) => setNewTodo((prev) => ({ ...prev, assignedTo: e.target.value }))}
              options={[
                { value: '', label: 'No assignment' },
                ...members.map((m) => ({ value: m.id, label: `${m.avatar} ${m.name}` })),
              ]}
            />
          )}

          <div className="flex justify-between pt-4">
            {editingTodo && (
              <Button
                variant="danger"
                onClick={() => {
                  deleteTodo(editingTodo.id);
                  resetTodoForm();
                }}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="secondary" onClick={resetTodoForm}>
                Cancel
              </Button>
              <Button onClick={handleSaveTodo}>
                {editingTodo ? 'Save Changes' : 'Add Task'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* New List Modal */}
      <Modal
        isOpen={showListModal}
        onClose={() => setShowListModal(false)}
        title="Create List"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="List Name"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="Enter list name"
          />
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Color
            </label>
            <div className="flex gap-2">
              {memberColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewListColor(color)}
                  className={cn(
                    'w-8 h-8 rounded-full transition-transform',
                    newListColor === color && 'ring-2 ring-offset-2 ring-primary-500 scale-110'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowListModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddList}>
              Create List
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Todo Item Component
function TodoItem({
  todo,
  members,
  onToggle,
  onEdit,
  onDelete,
  getDueDateLabel,
  getDueDateColor,
}: {
  todo: Todo;
  members: any[];
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  getDueDateLabel: (date: string) => string;
  getDueDateColor: (date: string, completed: boolean) => string;
}) {
  const assignedMember = members.find((m) => m.id === todo.assignedTo);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl transition-colors group',
        todo.completed ? 'bg-[var(--surface-secondary)]/50' : 'bg-[var(--surface-secondary)]'
      )}
    >
      <input
        type="checkbox"
        className="checkbox-custom"
        checked={todo.completed}
        onChange={onToggle}
      />
      
      <div className="flex-1 min-w-0">
        <p className={cn(
          'font-medium truncate',
          todo.completed && 'line-through text-[var(--text-muted)]'
        )}>
          {todo.title}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <Flag className={cn('w-3 h-3', priorityColors[todo.priority])} />
          {todo.dueDate && (
            <span className={cn('text-xs', getDueDateColor(todo.dueDate, todo.completed))}>
              {getDueDateLabel(todo.dueDate)}
            </span>
          )}
        </div>
      </div>

      {assignedMember && (
        <Avatar
          emoji={assignedMember.avatar}
          color={assignedMember.color}
          size="sm"
        />
      )}

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="p-2 rounded-lg hover:bg-[var(--border-color)] text-[var(--text-muted)]"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-500"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

