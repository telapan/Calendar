'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  Image,
  CheckSquare,
  UtensilsCrossed,
  ShoppingCart,
  Clock,
  ChevronRight,
  Plus,
  Sparkles,
} from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent, Avatar, Badge, Modal, Input, Button } from '@/components/ui';
import { WeatherWidget } from '@/components/weather/WeatherWidget';
import { useCalendarStore } from '@/stores/calendarStore';
import { useTodoStore } from '@/stores/todoStore';
import { useMealStore } from '@/stores/mealStore';
import { useGroceryStore } from '@/stores/groceryStore';
import { useFamilyStore } from '@/stores/familyStore';
import { usePhotoStore } from '@/stores/photoStore';
import { useSectionStore, DashboardSection } from '@/stores/sectionStore';
import { getGreeting, cn, memberColors, avatarEmojis } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const sectionOptions: { key: DashboardSection; label: string; description: string }[] = [
  { key: 'events', label: "Today's Events", description: 'Show upcoming calendar items' },
  { key: 'tasks', label: 'Tasks', description: 'Show the pending to-dos summary' },
  { key: 'weather', label: 'Weather', description: 'Display the current forecast' },
  { key: 'meals', label: "Today's Meals", description: 'Show meal planner overview' },
  { key: 'grocery', label: 'Grocery List', description: 'Show unchecked items' },
  { key: 'photos', label: 'Recent Photos', description: 'Show latest gallery items' },
  { key: 'family', label: 'Family Members', description: 'Show family avatars' },
];

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    avatar: avatarEmojis[0],
    color: memberColors[0],
  });
  
  const { events, initialize: initializeCalendar } = useCalendarStore((state) => ({
    events: state.events,
    initialize: state.initialize,
  }));
  const { todos, initialize: initializeTodos } = useTodoStore((state) => ({
    todos: state.todos,
    initialize: state.initialize,
  }));
  const { meals, initialize: initializeMeals } = useMealStore((state) => ({
    meals: state.meals,
    initialize: state.initialize,
  }));
  const { items: groceryItems, initialize: initializeGrocery } = useGroceryStore((state) => ({
    items: state.items,
    initialize: state.initialize,
  }));
  const { members, initialize: initializeFamily, addMember, removeMember } = useFamilyStore((state) => ({
    members: state.members,
    initialize: state.initialize,
    addMember: state.addMember,
    removeMember: state.removeMember,
  }));
  const { photos, initialize: initializePhotos } = usePhotoStore((state) => ({
    photos: state.photos,
    initialize: state.initialize,
  }));
  const { visibility, setSectionVisibility, resetSections } = useSectionStore();

  const isSectionVisible = useMemo(
    () => (section: DashboardSection) => visibility[section] !== false,
    [visibility]
  );

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    initializeCalendar();
    initializeTodos();
    initializeMeals();
    initializeGrocery();
    initializeFamily();
    initializePhotos();
  }, [
    initializeCalendar,
    initializeTodos,
    initializeMeals,
    initializeGrocery,
    initializeFamily,
    initializePhotos,
  ]);

  const handleAddMember = () => {
    if (!newMember.name.trim()) return;

    addMember({
      name: newMember.name.trim(),
      avatar: newMember.avatar,
      color: newMember.color,
    });

    setNewMember({
      name: '',
      avatar: avatarEmojis[0],
      color: memberColors[0],
    });
    setShowMemberModal(false);
  };

  if (!mounted) {
    return null;
  }

  const today = format(currentTime, 'yyyy-MM-dd');
  const todayEvents = events.filter((e) => e.start.startsWith(today)).slice(0, 3);
  const pendingTodos = todos.filter((t) => !t.completed).slice(0, 4);
  const todayMeals = meals.filter((m) => m.date === today);
  const uncheckedGroceries = groceryItems.filter((i) => !i.checked).length;

  const quickLinks = [
    { href: '/calendar', icon: Calendar, label: 'Calendar', color: 'from-orange-500 to-red-500' },
    { href: '/photos', icon: Image, label: 'Photos', color: 'from-pink-500 to-purple-500' },
    { href: '/todos', icon: CheckSquare, label: 'To-Do', color: 'from-green-500 to-emerald-500' },
    { href: '/meals', icon: UtensilsCrossed, label: 'Meals', color: 'from-yellow-500 to-orange-500' },
    { href: '/grocery', icon: ShoppingCart, label: 'Grocery', color: 'from-blue-500 to-cyan-500', badge: uncheckedGroceries > 0 ? uncheckedGroceries : undefined },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-4 lg:p-8 max-w-7xl mx-auto"
    >
      {/* Header */}
      <motion.header variants={itemVariants} className="mb-8 pt-12 lg:pt-0">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold mb-1">
              {getGreeting()}! <Sparkles className="inline w-8 h-8 text-yellow-500" />
            </h1>
            <p className="text-[var(--text-secondary)]">
              {format(currentTime, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          
          {/* Clock & Weather */}
          <div className="flex flex-wrap items-center gap-3 justify-end">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Clock className="w-5 h-5" />
              <span className="font-mono text-2xl font-medium">
                {format(currentTime, 'h:mm')}
                <span className="text-sm ml-1">{format(currentTime, 'a')}</span>
              </span>
            </div>
            {isSectionVisible('weather') && <WeatherWidget compact />}
            <Button variant="secondary" size="sm" onClick={() => setShowCustomizeModal(true)}>
              Customize
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Quick Links */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card hoverable padding="sm" className="relative overflow-hidden group">
              <div className={cn(
                'absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity',
                `bg-gradient-to-br ${link.color}`
              )} />
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center text-white',
                  `bg-gradient-to-br ${link.color}`
                )}>
                  <link.icon className="w-5 h-5" />
                </div>
                <span className="font-medium">{link.label}</span>
                {link.badge && (
                  <Badge variant="danger" size="sm" className="ml-auto">
                    {link.badge}
                  </Badge>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </motion.div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Events */}
        {isSectionVisible('events') && (
          <motion.div variants={itemVariants}>
            <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-500" />
                Today's Events
              </CardTitle>
              <Link href="/calendar" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {todayEvents.length > 0 ? (
                <div className="space-y-3">
                  {todayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-secondary)]"
                    >
                      <div
                        className="w-1 h-12 rounded-full"
                        style={{ backgroundColor: event.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{event.title}</p>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {format(new Date(event.start), 'h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <Calendar className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No events today</p>
                </div>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}

        {/* To-Do List */}
        {isSectionVisible('tasks') && (
          <motion.div variants={itemVariants}>
            <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-green-500" />
                Tasks
              </CardTitle>
              <Link href="/todos" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {pendingTodos.length > 0 ? (
                <div className="space-y-2">
                  {pendingTodos.map((todo) => {
                    const assignedMember = members.find((m) => m.id === todo.assignedTo);
                    return (
                      <div
                        key={todo.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-secondary)]"
                      >
                        <input
                          type="checkbox"
                          className="checkbox-custom"
                          checked={todo.completed}
                          readOnly
                        />
                        <span className="flex-1 truncate">{todo.title}</span>
                        {assignedMember && (
                          <Avatar emoji={assignedMember.avatar} size="sm" color={assignedMember.color} />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <CheckSquare className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>All caught up!</p>
                </div>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Weather */}
        {isSectionVisible('weather') && (
          <motion.div variants={itemVariants}>
            <WeatherWidget className="h-full" />
          </motion.div>
        )}

        {/* Today's Meals */}
        {isSectionVisible('meals') && (
          <motion.div variants={itemVariants}>
            <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-yellow-500" />
                Today's Meals
              </CardTitle>
              <Link href="/meals" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
                Plan <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {todayMeals.length > 0 ? (
                <div className="space-y-3">
                  {['breakfast', 'lunch', 'dinner'].map((type) => {
                    const meal = todayMeals.find((m) => m.type === type);
                    return (
                      <div key={type} className="flex items-center gap-3">
                        <span className="w-20 text-sm text-[var(--text-muted)] capitalize">{type}</span>
                        {meal ? (
                          <span className="font-medium">{meal.name}</span>
                        ) : (
                          <span className="text-[var(--text-muted)] italic">Not planned</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <UtensilsCrossed className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No meals planned</p>
                  <Link href="/meals" className="text-primary-500 text-sm hover:underline mt-2 inline-block">
                    Plan meals
                  </Link>
                </div>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Grocery List */}
        {isSectionVisible('grocery') && (
          <motion.div variants={itemVariants}>
            <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-500" />
                Grocery List
              </CardTitle>
              <Link href="/grocery" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {uncheckedGroceries > 0 ? (
                <div className="space-y-2">
                  {groceryItems
                    .filter((i) => !i.checked)
                    .slice(0, 5)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2 rounded-lg"
                      >
                        <input
                          type="checkbox"
                          className="checkbox-custom"
                          checked={item.checked}
                          readOnly
                        />
                        <span className="flex-1">{item.name}</span>
                        {item.quantity && (
                          <span className="text-sm text-[var(--text-muted)]">{item.quantity}</span>
                        )}
                      </div>
                    ))}
                  {uncheckedGroceries > 5 && (
                    <p className="text-sm text-[var(--text-muted)] text-center pt-2">
                      +{uncheckedGroceries - 5} more items
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>List is empty</p>
                </div>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Recent Photos */}
        {isSectionVisible('photos') && (
          <motion.div variants={itemVariants}>
            <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5 text-pink-500" />
                Recent Photos
              </CardTitle>
              <Link href="/photos" className="text-primary-500 text-sm hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {photos.slice(0, 6).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded-xl overflow-hidden bg-[var(--surface-secondary)]"
                    >
                      <img
                        src={photo.url}
                        alt={photo.title || 'Photo'}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)]">
                  <Image className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No photos yet</p>
                </div>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Family Members */}
        {isSectionVisible('family') && (
          <motion.div variants={itemVariants} className="lg:col-span-3">
            <Card>
            <CardHeader>
              <CardTitle>Family Members</CardTitle>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowMemberModal(true)}
                className="flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Member
              </Button>
            </CardHeader>
            <CardContent>
              {members.length > 0 ? (
                <div className="flex flex-wrap gap-4">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-secondary)]"
                    >
                      <Avatar emoji={member.avatar} color={member.color} size="lg" />
                      <span className="font-medium pr-2">{member.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMember(member.id)}
                        className="text-[var(--text-secondary)] hover:text-red-500 ml-auto"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[var(--text-muted)]">No family members yet.</p>
              )}
            </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        title="Add Family Member"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newMember.name}
            onChange={(e) => setNewMember((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Enter name"
          />

          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)] mb-2">Avatar</p>
            <div className="grid grid-cols-6 gap-2">
              {avatarEmojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setNewMember((prev) => ({ ...prev, avatar: emoji }))}
                  className={cn(
                    'p-2 rounded-lg text-lg transition-all',
                    newMember.avatar === emoji
                      ? 'bg-primary-500/20 text-primary-500'
                      : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)] mb-2">Color</p>
            <div className="flex flex-wrap gap-2">
              {memberColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewMember((prev) => ({ ...prev, color }))}
                  className={cn(
                    'w-8 h-8 rounded-full border-2 transition-transform',
                    newMember.color === color
                      ? 'ring-2 ring-primary-500 scale-110 border-transparent'
                      : 'border-[var(--border-color)]'
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowMemberModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddMember} disabled={!newMember.name.trim()}>
              Save Member
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        title="Customize Dashboard"
        size="md"
      >
        <div className="space-y-4">
          {sectionOptions.map((section) => (
            <label
              key={section.key}
              className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-secondary)] cursor-pointer"
            >
              <div>
                <p className="font-medium">{section.label}</p>
                <p className="text-sm text-[var(--text-muted)]">{section.description}</p>
              </div>
              <input
                type="checkbox"
                className="checkbox-custom"
                checked={!!visibility[section.key]}
                onChange={(e) => setSectionVisibility(section.key, e.target.checked)}
              />
            </label>
          ))}
          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost" onClick={resetSections}>
              Reset to defaults
            </Button>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setShowCustomizeModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowCustomizeModal(false)}>Done</Button>
            </div>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}

