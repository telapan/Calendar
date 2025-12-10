'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  BookOpen,
  Coffee,
  Sun,
  Moon,
  Cookie,
} from 'lucide-react';
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addWeeks,
  subWeeks,
  isToday,
} from 'date-fns';
import { Card, CardHeader, CardTitle, Button, Modal, Input, Textarea, Badge } from '@/components/ui';
import { useMealStore } from '@/stores/mealStore';
import { useGroceryStore } from '@/stores/groceryStore';
import { Meal } from '@/types';
import { cn } from '@/lib/utils';

const mealTypes = [
  { value: 'breakfast', label: 'Breakfast', icon: Coffee, color: 'from-yellow-400 to-orange-400' },
  { value: 'lunch', label: 'Lunch', icon: Sun, color: 'from-green-400 to-emerald-400' },
  { value: 'dinner', label: 'Dinner', icon: Moon, color: 'from-blue-400 to-purple-400' },
  { value: 'snack', label: 'Snack', icon: Cookie, color: 'from-pink-400 to-rose-400' },
];

export default function MealsPage() {
  const { meals, addMeal, updateMeal, deleteMeal, initialize: initializeMeals } = useMealStore();
  const { addFromMeal, initialize: initializeGrocery } = useGroceryStore();
  
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date()));
  const [showMealModal, setShowMealModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedType, setSelectedType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('dinner');
  
  const [newMeal, setNewMeal] = useState({
    name: '',
    recipe: '',
    ingredients: '',
  });

  useEffect(() => {
    initializeMeals();
    initializeGrocery();
  }, [initializeMeals, initializeGrocery]);

  // Get days of the week
  const weekDays = useMemo(() => {
    const weekEnd = endOfWeek(currentWeekStart);
    return eachDayOfInterval({ start: currentWeekStart, end: weekEnd });
  }, [currentWeekStart]);

  // Get meals for a specific day and type
  const getMealForSlot = (date: string, type: string) => {
    return meals.find((m) => m.date === date && m.type === type);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart(
      direction === 'prev' ? subWeeks(currentWeekStart, 1) : addWeeks(currentWeekStart, 1)
    );
  };

  const goToThisWeek = () => {
    setCurrentWeekStart(startOfWeek(new Date()));
  };

  const openMealModal = (date: string, type: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    const existingMeal = getMealForSlot(date, type);
    if (existingMeal) {
      setEditingMeal(existingMeal);
      setNewMeal({
        name: existingMeal.name,
        recipe: existingMeal.recipe || '',
        ingredients: existingMeal.ingredients.join(', '),
      });
    } else {
      setEditingMeal(null);
      setNewMeal({ name: '', recipe: '', ingredients: '' });
    }
    setSelectedDate(date);
    setSelectedType(type);
    setShowMealModal(true);
  };

  const handleSaveMeal = () => {
    if (!newMeal.name.trim()) return;

    const mealData = {
      date: selectedDate,
      type: selectedType,
      name: newMeal.name,
      recipe: newMeal.recipe || undefined,
      ingredients: newMeal.ingredients
        .split(',')
        .map((i) => i.trim())
        .filter((i) => i),
    };

    if (editingMeal) {
      updateMeal(editingMeal.id, mealData);
    } else {
      addMeal(mealData);
    }

    resetMealForm();
  };

  const resetMealForm = () => {
    setShowMealModal(false);
    setEditingMeal(null);
    setSelectedDate('');
    setNewMeal({ name: '', recipe: '', ingredients: '' });
  };

  const handleAddToGrocery = (meal: Meal) => {
    if (meal.ingredients.length > 0) {
      addFromMeal(meal.ingredients);
    }
  };

  // Count meals for the week
  const weekMealCount = weekDays.reduce((count, day) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return count + meals.filter((m) => m.date === dayStr).length;
  }, 0);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto page-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">Meal Planner</h1>
            <p className="text-[var(--text-secondary)]">
              Week of {format(currentWeekStart, 'MMM d, yyyy')} • {weekMealCount} meals planned
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goToThisWeek}>
            This Week
          </Button>
          
          <div className="flex items-center border border-[var(--border-color)] rounded-xl overflow-hidden">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 hover:bg-[var(--surface-secondary)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 hover:bg-[var(--surface-secondary)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Meal Type Legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {mealTypes.map((type) => (
          <div key={type.value} className="flex items-center gap-2">
            <div className={cn('w-6 h-6 rounded-lg bg-gradient-to-br flex items-center justify-center', type.color)}>
              <type.icon className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm text-[var(--text-secondary)]">{type.label}</span>
          </div>
        ))}
      </div>

      {/* Weekly Grid */}
      <Card padding="none" className="overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-[var(--border-color)]">
          {weekDays.map((day) => {
            const isCurrentDay = isToday(day);
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'p-3 text-center border-r border-[var(--border-color)] last:border-r-0',
                  isCurrentDay && 'bg-primary-500/10'
                )}
              >
                <div className="text-sm text-[var(--text-secondary)]">{format(day, 'EEE')}</div>
                <div className={cn(
                  'text-lg font-semibold',
                  isCurrentDay && 'text-primary-500'
                )}>
                  {format(day, 'd')}
                </div>
              </div>
            );
          })}
        </div>

        {/* Meal slots */}
        {mealTypes.map((type) => (
          <div key={type.value} className="grid grid-cols-7 border-b border-[var(--border-color)] last:border-b-0">
            {weekDays.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const meal = getMealForSlot(dateStr, type.value);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={`${dateStr}-${type.value}`}
                  className={cn(
                    'min-h-[100px] p-2 border-r border-[var(--border-color)] last:border-r-0 cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors',
                    isCurrentDay && 'bg-primary-500/5'
                  )}
                  onClick={() => openMealModal(dateStr, type.value as any)}
                >
                  {meal ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={cn(
                        'h-full p-2 rounded-lg bg-gradient-to-br text-white',
                        type.color
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <type.icon className="w-4 h-4 opacity-75" />
                        <div className="flex gap-1">
                          {meal.ingredients.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddToGrocery(meal);
                              }}
                              className="p-1 rounded hover:bg-white/20"
                              title="Add to grocery list"
                            >
                              <ShoppingCart className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMeal(meal.id);
                            }}
                            className="p-1 rounded hover:bg-white/20"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="font-medium text-sm mt-1 line-clamp-2">{meal.name}</p>
                      {meal.recipe && (
                        <BookOpen className="w-3 h-3 mt-1 opacity-75" />
                      )}
                    </motion.div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-[var(--text-muted)] opacity-0 hover:opacity-100 transition-opacity">
                      <Plus className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </Card>

      {/* Quick Meal Ideas */}
      <div className="mt-8">
        <h2 className="font-display text-xl font-semibold mb-4">Quick Meal Ideas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Pasta Night', type: 'dinner', emoji: '🍝' },
            { name: 'Taco Tuesday', type: 'dinner', emoji: '🌮' },
            { name: 'Smoothie Bowl', type: 'breakfast', emoji: '🥣' },
            { name: 'Grilled Cheese', type: 'lunch', emoji: '🧀' },
            { name: 'Stir Fry', type: 'dinner', emoji: '🥘' },
            { name: 'Pancakes', type: 'breakfast', emoji: '🥞' },
            { name: 'Salad', type: 'lunch', emoji: '🥗' },
            { name: 'Pizza', type: 'dinner', emoji: '🍕' },
          ].map((idea) => (
            <Card
              key={idea.name}
              hoverable
              padding="sm"
              className="cursor-pointer"
              onClick={() => {
                const today = format(new Date(), 'yyyy-MM-dd');
                setSelectedDate(today);
                setSelectedType(idea.type as any);
                setNewMeal({ name: idea.name, recipe: '', ingredients: '' });
                setShowMealModal(true);
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{idea.emoji}</span>
                <div>
                  <p className="font-medium">{idea.name}</p>
                  <p className="text-xs text-[var(--text-muted)] capitalize">{idea.type}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Meal Modal */}
      <Modal
        isOpen={showMealModal}
        onClose={resetMealForm}
        title={editingMeal ? 'Edit Meal' : 'Add Meal'}
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="info">
              {selectedDate && format(new Date(selectedDate), 'EEE, MMM d')}
            </Badge>
            <Badge variant="default" className="capitalize">
              {selectedType}
            </Badge>
          </div>

          <Input
            label="Meal Name"
            value={newMeal.name}
            onChange={(e) => setNewMeal((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="What are you having?"
          />

          <Textarea
            label="Recipe Notes (optional)"
            value={newMeal.recipe}
            onChange={(e) => setNewMeal((prev) => ({ ...prev, recipe: e.target.value }))}
            placeholder="Add cooking instructions..."
            rows={3}
          />

          <Input
            label="Ingredients (comma separated)"
            value={newMeal.ingredients}
            onChange={(e) => setNewMeal((prev) => ({ ...prev, ingredients: e.target.value }))}
            placeholder="Chicken, rice, broccoli..."
          />

          <div className="flex justify-between pt-4">
            {editingMeal && (
              <Button
                variant="danger"
                onClick={() => {
                  deleteMeal(editingMeal.id);
                  resetMealForm();
                }}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="secondary" onClick={resetMealForm}>
                Cancel
              </Button>
              <Button onClick={handleSaveMeal}>
                {editingMeal ? 'Save Changes' : 'Add Meal'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

