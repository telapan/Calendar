'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, Button, Input, Select, Badge } from '@/components/ui';
import { useGroceryStore } from '@/stores/groceryStore';
import { GroceryCategory } from '@/types';
import { cn, groceryCategories } from '@/lib/utils';

const categoryOptions = Object.entries(groceryCategories).map(([value, { label }]) => ({
  value,
  label,
}));

export default function GroceryPage() {
  const {
    items,
    addItem,
    removeItem,
    toggleItem,
    updateItem,
    clearChecked,
    clearAll,
    initialize,
  } = useGroceryStore();
  
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<GroceryCategory>('other');
  const [newItemQuantity, setNewItemQuantity] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(Object.keys(groceryCategories))
  );
  const [showChecked, setShowChecked] = useState(true);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Group items by category
  const itemsByCategory = useMemo(() => {
    const grouped: Record<string, typeof items> = {};
    for (const category of Object.keys(groceryCategories)) {
      grouped[category] = items.filter((item) => item.category === category);
    }
    return grouped;
  }, [items]);

  // Stats
  const totalItems = items.length;
  const checkedItems = items.filter((i) => i.checked).length;
  const uncheckedItems = totalItems - checkedItems;

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    addItem({
      name: newItemName,
      category: newItemCategory,
      quantity: newItemQuantity || undefined,
    });

    setNewItemName('');
    setNewItemQuantity('');
  };

  const handleQuickAdd = (name: string, category: GroceryCategory) => {
    addItem({ name, category });
  };

  // Common items for quick add
  const quickAddItems = [
    { name: 'Milk', category: 'dairy' as const, emoji: '🥛' },
    { name: 'Eggs', category: 'dairy' as const, emoji: '🥚' },
    { name: 'Bread', category: 'bakery' as const, emoji: '🍞' },
    { name: 'Bananas', category: 'produce' as const, emoji: '🍌' },
    { name: 'Chicken', category: 'meat' as const, emoji: '🍗' },
    { name: 'Rice', category: 'pantry' as const, emoji: '🍚' },
    { name: 'Pasta', category: 'pantry' as const, emoji: '🍝' },
    { name: 'Butter', category: 'dairy' as const, emoji: '🧈' },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto page-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">Grocery List</h1>
            <p className="text-[var(--text-secondary)]">
              {uncheckedItems} items to get • {checkedItems} checked
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {checkedItems > 0 && (
            <Button variant="secondary" size="sm" onClick={clearChecked}>
              <Check className="w-4 h-4" />
              Clear Checked
            </Button>
          )}
          {totalItems > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <Trash2 className="w-4 h-4" />
              Clear All
            </Button>
          )}
        </div>
      </header>

      {/* Add Item Form */}
      <Card className="mb-6">
        <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Add an item..."
              icon={<Plus className="w-4 h-4" />}
            />
          </div>
          <div className="flex gap-3">
            <Select
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value as GroceryCategory)}
              options={categoryOptions}
              className="w-40"
            />
            <Input
              value={newItemQuantity}
              onChange={(e) => setNewItemQuantity(e.target.value)}
              placeholder="Qty"
              className="w-24"
            />
            <Button type="submit">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
        </form>
      </Card>

      {/* Quick Add */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">Quick Add</h3>
        <div className="flex flex-wrap gap-2">
          {quickAddItems.map((item) => {
            const exists = items.some((i) => i.name.toLowerCase() === item.name.toLowerCase());
            return (
              <button
                key={item.name}
                onClick={() => !exists && handleQuickAdd(item.name, item.category)}
                disabled={exists}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all',
                  exists
                    ? 'bg-[var(--surface-secondary)] text-[var(--text-muted)] cursor-not-allowed'
                    : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)] hover:scale-105'
                )}
              >
                <span>{item.emoji}</span>
                <span>{item.name}</span>
                {exists && <Check className="w-3 h-3 text-green-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      {totalItems > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-[var(--text-secondary)]">Shopping Progress</span>
            <span className="font-medium">{Math.round((checkedItems / totalItems) * 100)}%</span>
          </div>
          <div className="h-2 bg-[var(--surface-secondary)] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(checkedItems / totalItems) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
            />
          </div>
        </div>
      )}

      {/* Show/Hide Checked Toggle */}
      {checkedItems > 0 && (
        <button
          onClick={() => setShowChecked(!showChecked)}
          className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-4 hover:text-[var(--text-primary)]"
        >
          {showChecked ? (
            <>
              <ChevronDown className="w-4 h-4" />
              Hide checked items
            </>
          ) : (
            <>
              <ChevronRight className="w-4 h-4" />
              Show {checkedItems} checked items
            </>
          )}
        </button>
      )}

      {/* Grocery List by Category */}
      {totalItems > 0 ? (
        <div className="space-y-4">
          {Object.entries(groceryCategories).map(([category, { label, icon }]) => {
            const categoryItems = itemsByCategory[category] || [];
            const uncheckedCount = categoryItems.filter((i) => !i.checked).length;
            const checkedCount = categoryItems.filter((i) => i.checked).length;
            
            if (categoryItems.length === 0) return null;
            if (!showChecked && uncheckedCount === 0) return null;

            const isExpanded = expandedCategories.has(category);

            return (
              <Card key={category} padding="none">
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between p-4 hover:bg-[var(--surface-secondary)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{icon}</span>
                    <span className="font-medium">{label}</span>
                    <Badge variant="default" size="sm">
                      {uncheckedCount}
                    </Badge>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[var(--text-muted)]" />
                  )}
                </button>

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
                        {/* Unchecked items */}
                        {categoryItems
                          .filter((i) => !i.checked)
                          .map((item) => (
                            <GroceryItem
                              key={item.id}
                              item={item}
                              onToggle={() => toggleItem(item.id)}
                              onRemove={() => removeItem(item.id)}
                            />
                          ))}
                        
                        {/* Checked items */}
                        {showChecked &&
                          categoryItems
                            .filter((i) => i.checked)
                            .map((item) => (
                              <GroceryItem
                                key={item.id}
                                item={item}
                                onToggle={() => toggleItem(item.id)}
                                onRemove={() => removeItem(item.id)}
                              />
                            ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="py-16 text-center">
          <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)] opacity-50" />
          <h3 className="font-display text-xl font-semibold mb-2">Your list is empty</h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Add items to start your grocery list
          </p>
        </Card>
      )}

      {/* Completion celebration */}
      <AnimatePresence>
        {totalItems > 0 && checkedItems === totalItems && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <Card className="flex items-center gap-3 px-6 py-4 shadow-2xl">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              <span className="font-medium">All done! Great job!</span>
              <Button size="sm" onClick={clearAll}>
                Clear List
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Grocery Item Component
function GroceryItem({
  item,
  onToggle,
  onRemove,
}: {
  item: { id: string; name: string; checked: boolean; quantity?: string };
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl transition-all group',
        item.checked
          ? 'bg-green-500/10'
          : 'bg-[var(--surface-secondary)]'
      )}
    >
      <button
        onClick={onToggle}
        className={cn(
          'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
          item.checked
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-[var(--border-color)] hover:border-green-500'
        )}
      >
        {item.checked && <Check className="w-4 h-4" />}
      </button>
      
      <span className={cn(
        'flex-1',
        item.checked && 'line-through text-[var(--text-muted)]'
      )}>
        {item.name}
      </span>

      {item.quantity && (
        <span className="text-sm text-[var(--text-muted)]">{item.quantity}</span>
      )}

      <button
        onClick={onRemove}
        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-500 transition-all"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

