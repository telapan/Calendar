'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  Trash2,
  Edit2,
  CloudDownload,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  parseISO,
} from 'date-fns';
import { Card, Button, Modal, Input, Textarea, Select, Badge } from '@/components/ui';
import { useCalendarStore } from '@/stores/calendarStore';
import { useFamilyStore } from '@/stores/familyStore';
import { CalendarEvent } from '@/types';
import { cn, memberColors } from '@/lib/utils';

const viewOptions = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
];

export default function CalendarPage() {
  const {
    events,
    selectedDate,
    view,
    addEvent,
    updateEvent,
    deleteEvent,
    setSelectedDate,
    setView,
    initialize,
    refresh,
  } = useCalendarStore();
  const { members, initialize: initializeFamily } = useFamilyStore();
  
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    start: '',
    end: '',
    allDay: false,
    color: memberColors[0],
    assignedTo: '',
  });

  const currentDate = parseISO(selectedDate);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Navigation functions
  const navigate = (direction: 'prev' | 'next') => {
    let newDate: Date;
    if (view === 'month') {
      newDate = direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1);
    } else if (view === 'week') {
      newDate = direction === 'prev' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1);
    } else {
      newDate = direction === 'prev' ? subDays(currentDate, 1) : addDays(currentDate, 1);
    }
    setSelectedDate(format(newDate, 'yyyy-MM-dd'));
  };

  const goToToday = () => {
    setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
  };

  // Calendar days for month view
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentDate]);

  // Week days for week view
  const weekDays = useMemo(() => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [currentDate]);

  // Get events for a specific day
  const getEventsForDay = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return events.filter((event) => event.start.startsWith(dayStr));
  };

  // Handle event creation/editing
  const handleSaveEvent = () => {
    if (!newEvent.title.trim()) return;

    const eventData = {
      title: newEvent.title,
      description: newEvent.description,
      start: newEvent.start || new Date().toISOString(),
      end: newEvent.end || new Date().toISOString(),
      allDay: newEvent.allDay,
      color: newEvent.color,
      assignedTo: newEvent.assignedTo || undefined,
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, eventData);
    } else {
      addEvent(eventData);
    }

    resetEventForm();
  };

  const resetEventForm = () => {
    setShowEventModal(false);
    setEditingEvent(null);
    setNewEvent({
      title: '',
      description: '',
      start: '',
      end: '',
      allDay: false,
      color: memberColors[0],
      assignedTo: '',
    });
  };

  const openEditModal = (event: CalendarEvent) => {
    setEditingEvent(event);
    setNewEvent({
      title: event.title,
      description: event.description || '',
      start: event.start.slice(0, 16),
      end: event.end.slice(0, 16),
      allDay: event.allDay,
      color: event.color,
      assignedTo: event.assignedTo || '',
    });
    setShowEventModal(true);
  };

  const openNewEventModal = (date?: Date) => {
    const startDate = date || currentDate;
    const startStr = format(startDate, "yyyy-MM-dd'T'09:00");
    const endStr = format(startDate, "yyyy-MM-dd'T'10:00");
    setNewEvent((prev) => ({ ...prev, start: startStr, end: endStr }));
    setShowEventModal(true);
  };

  useEffect(() => {
    initialize();
    initializeFamily();
  }, [initialize, initializeFamily]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'google-import-success') {
        const imported = event.data.imported ?? 0;
        setImportStatus(`Imported ${imported} Google event${imported === 1 ? '' : 's'}.`);
        refresh();
      } else if (event.data.type === 'google-import-error') {
        setImportStatus(`Google import failed: ${event.data.message || 'Unknown error'}`);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [refresh]);

  const handleGoogleImport = () => {
    setImportStatus(null);
    window.open('/api/google/auth', 'google-calendar-import', 'width=500,height=700');
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto page-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center">
            <CalendarIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">Calendar</h1>
            <p className="text-[var(--text-secondary)]">
              {view === 'month' && format(currentDate, 'MMMM yyyy')}
              {view === 'week' && `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`}
              {view === 'day' && format(currentDate, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={goToToday}>
            Today
          </Button>
          
          <div className="flex items-center border border-[var(--border-color)] rounded-xl overflow-hidden">
            <button
              onClick={() => navigate('prev')}
              className="p-2 hover:bg-[var(--surface-secondary)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('next')}
              className="p-2 hover:bg-[var(--surface-secondary)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <Select
            value={view}
            onChange={(e) => setView(e.target.value as 'month' | 'week' | 'day')}
            options={viewOptions}
            className="w-28"
          />

          <Button onClick={() => openNewEventModal()}>
            <Plus className="w-4 h-4" />
            Add Event
          </Button>

          <Button variant="secondary" onClick={handleGoogleImport} className="flex items-center gap-2">
            <CloudDownload className="w-4 h-4" />
            Import Google
          </Button>
        </div>
      </header>

      {importStatus && (
        <div className="mb-4">
          <p className="text-sm px-4 py-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)]">
            {importStatus}
          </p>
        </div>
      )}

      {/* Calendar Grid */}
      <Card padding="none" className="overflow-hidden">
        {view === 'month' && (
          <>
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-[var(--border-color)]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="py-3 text-center text-sm font-medium text-[var(--text-secondary)]"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day, i) => {
                const dayEvents = getEventsForDay(day);
                const isToday = isSameDay(day, new Date());
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isSelected = isSameDay(day, currentDate);

                return (
                  <motion.div
                    key={day.toISOString()}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.01 }}
                    onClick={() => setSelectedDate(format(day, 'yyyy-MM-dd'))}
                    className={cn(
                      'min-h-[100px] lg:min-h-[120px] p-2 border-b border-r border-[var(--border-color)] cursor-pointer transition-colors',
                      !isCurrentMonth && 'bg-[var(--surface-secondary)]/50',
                      isSelected && 'bg-primary-500/10',
                      'hover:bg-[var(--surface-secondary)]'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          'w-7 h-7 flex items-center justify-center rounded-full text-sm',
                          isToday && 'bg-primary-500 text-white font-medium',
                          !isToday && !isCurrentMonth && 'text-[var(--text-muted)]'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-xs text-[var(--text-muted)]">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(event);
                          }}
                          className="px-2 py-1 rounded text-xs truncate text-white"
                          style={{ backgroundColor: event.color }}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-[var(--text-muted)] pl-2">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        {view === 'week' && (
          <>
            {/* Day headers */}
            <div className="grid grid-cols-8 border-b border-[var(--border-color)]">
              <div className="py-3 text-center text-sm font-medium text-[var(--text-muted)]" />
              {weekDays.map((day) => {
                const isToday = isSameDay(day, new Date());
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      'py-3 text-center',
                      isToday && 'bg-primary-500/10'
                    )}
                  >
                    <div className="text-sm text-[var(--text-secondary)]">{format(day, 'EEE')}</div>
                    <div className={cn(
                      'text-lg font-medium',
                      isToday && 'text-primary-500'
                    )}>
                      {format(day, 'd')}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-8 max-h-[600px] overflow-y-auto">
              {Array.from({ length: 24 }, (_, hour) => (
                <div key={hour} className="contents">
                  <div className="py-4 px-2 text-xs text-[var(--text-muted)] text-right border-r border-[var(--border-color)]">
                    {format(new Date().setHours(hour, 0), 'h a')}
                  </div>
                  {weekDays.map((day) => {
                    const dayEvents = getEventsForDay(day).filter((event) => {
                      const eventHour = new Date(event.start).getHours();
                      return eventHour === hour;
                    });
                    return (
                      <div
                        key={day.toISOString()}
                        className="border-b border-r border-[var(--border-color)] min-h-[48px] p-1"
                        onClick={() => openNewEventModal(day)}
                      >
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(event);
                            }}
                            className="px-2 py-1 rounded text-xs truncate text-white cursor-pointer"
                            style={{ backgroundColor: event.color }}
                          >
                            {event.title}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        )}

        {view === 'day' && (
          <div className="p-6">
            <div className="space-y-4">
              {Array.from({ length: 24 }, (_, hour) => {
                const dayEvents = getEventsForDay(currentDate).filter((event) => {
                  const eventHour = new Date(event.start).getHours();
                  return eventHour === hour;
                });

                return (
                  <div key={hour} className="flex gap-4">
                    <div className="w-16 text-sm text-[var(--text-muted)] text-right py-2">
                      {format(new Date().setHours(hour, 0), 'h:mm a')}
                    </div>
                    <div
                      className="flex-1 min-h-[48px] border-l-2 border-[var(--border-color)] pl-4 hover:border-primary-500 transition-colors cursor-pointer"
                      onClick={() => {
                        const date = new Date(currentDate);
                        date.setHours(hour);
                        openNewEventModal(date);
                      }}
                    >
                      {dayEvents.map((event) => (
                        <div
                          key={event.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(event);
                          }}
                          className="p-3 rounded-lg text-white mb-2 cursor-pointer"
                          style={{ backgroundColor: event.color }}
                        >
                          <div className="font-medium">{event.title}</div>
                          {event.description && (
                            <div className="text-sm opacity-90 mt-1">{event.description}</div>
                          )}
                          <div className="text-xs opacity-75 mt-1">
                            {format(new Date(event.start), 'h:mm a')} - {format(new Date(event.end), 'h:mm a')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Event Modal */}
      <Modal
        isOpen={showEventModal}
        onClose={resetEventForm}
        title={editingEvent ? 'Edit Event' : 'New Event'}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Event Title"
            value={newEvent.title}
            onChange={(e) => setNewEvent((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Enter event title"
          />

          <Textarea
            label="Description"
            value={newEvent.description}
            onChange={(e) => setNewEvent((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Add description..."
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start"
              type="datetime-local"
              value={newEvent.start}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, start: e.target.value }))}
            />
            <Input
              label="End"
              type="datetime-local"
              value={newEvent.end}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, end: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Color
            </label>
            <div className="flex gap-2">
              {memberColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewEvent((prev) => ({ ...prev, color }))}
                  className={cn(
                    'w-8 h-8 rounded-full transition-transform',
                    newEvent.color === color && 'ring-2 ring-offset-2 ring-primary-500 scale-110'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {members.length > 0 && (
            <Select
              label="Assign to"
              value={newEvent.assignedTo}
              onChange={(e) => setNewEvent((prev) => ({ ...prev, assignedTo: e.target.value }))}
              options={[
                { value: '', label: 'No assignment' },
                ...members.map((m) => ({ value: m.id, label: m.name })),
              ]}
            />
          )}

          <div className="flex justify-between pt-4">
            {editingEvent && (
              <Button
                variant="danger"
                onClick={() => {
                  deleteEvent(editingEvent.id);
                  resetEventForm();
                }}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="secondary" onClick={resetEventForm}>
                Cancel
              </Button>
              <Button onClick={handleSaveEvent}>
                {editingEvent ? 'Save Changes' : 'Create Event'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

