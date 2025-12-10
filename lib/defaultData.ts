import { AppData } from '@/types';
import { memberColors } from '@/lib/utils';

const DAY_IN_MS = 86_400_000;

const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY_IN_MS);

const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const withTime = (date: Date, hours: number, minutes = 0) => {
  const copy = new Date(date);
  copy.setHours(hours, minutes, 0, 0);
  return copy;
};

export function createDefaultData(): AppData {
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const twoDaysOut = addDays(today, 2);
  const threeDaysOut = addDays(today, 3);

  const todayStr = today.toISOString().split('T')[0];
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const dayAfterStr = twoDaysOut.toISOString().split('T')[0];

  return {
    calendarEvents: [
      {
        id: 'demo-1',
        title: 'Family Dinner',
        description: "Weekly family dinner at grandma's house",
        start: withTime(tomorrow, 18).toISOString(),
        end: withTime(tomorrow, 20).toISOString(),
        allDay: false,
        color: '#f97316',
      },
      {
        id: 'demo-2',
        title: 'Soccer Practice',
        description: 'Kids soccer practice at the park',
        start: withTime(twoDaysOut, 16, 30).toISOString(),
        end: withTime(twoDaysOut, 17, 30).toISOString(),
        allDay: false,
        color: '#22c55e',
      },
      {
        id: 'demo-3',
        title: 'Piano Lessons',
        description: 'Emma piano lesson with Mr. Smith',
        start: withTime(threeDaysOut, 15, 0).toISOString(),
        end: withTime(threeDaysOut, 16, 0).toISOString(),
        allDay: false,
        color: '#3b82f6',
      },
    ],
    todos: [
      {
        id: 'demo-1',
        listId: 'default',
        title: 'Schedule dentist appointment',
        completed: false,
        priority: 'high',
        dueDate: addDays(today, 3).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-2',
        listId: 'default',
        title: 'Pay utility bills',
        completed: true,
        priority: 'medium',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-3',
        listId: 'chores',
        title: 'Vacuum living room',
        completed: false,
        priority: 'medium',
        assignedTo: 'member-1',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-4',
        listId: 'chores',
        title: 'Do laundry',
        completed: false,
        priority: 'low',
        assignedTo: 'member-2',
        createdAt: new Date().toISOString(),
      },
    ],
    todoLists: [
      { id: 'default', name: 'Tasks', color: '#3b82f6', icon: '📋' },
      { id: 'chores', name: 'Chores', color: '#22c55e', icon: '🧹' },
      { id: 'shopping', name: 'Shopping', color: '#f97316', icon: '🛒' },
    ],
    meals: [
      {
        id: 'demo-1',
        date: todayStr,
        type: 'breakfast',
        name: 'Pancakes & Eggs',
        ingredients: ['Pancake mix', 'Eggs', 'Maple syrup', 'Butter'],
      },
      {
        id: 'demo-2',
        date: todayStr,
        type: 'dinner',
        name: 'Spaghetti Bolognese',
        recipe: 'Brown ground beef, add marinara sauce, simmer for 20 mins. Serve over spaghetti.',
        ingredients: ['Ground beef', 'Spaghetti', 'Marinara sauce', 'Parmesan cheese', 'Garlic bread'],
      },
      {
        id: 'demo-3',
        date: tomorrowStr,
        type: 'lunch',
        name: 'Chicken Salad',
        ingredients: ['Chicken breast', 'Mixed greens', 'Cherry tomatoes', 'Cucumber', 'Ranch dressing'],
      },
      {
        id: 'demo-4',
        date: tomorrowStr,
        type: 'dinner',
        name: 'Taco Night',
        ingredients: ['Ground beef', 'Taco shells', 'Cheese', 'Lettuce', 'Tomatoes', 'Sour cream', 'Salsa'],
      },
      {
        id: 'demo-5',
        date: dayAfterStr,
        type: 'dinner',
        name: 'Grilled Salmon',
        recipe: 'Season salmon with lemon, dill, and garlic. Grill for 4-5 mins per side.',
        ingredients: ['Salmon fillets', 'Lemon', 'Dill', 'Asparagus', 'Rice'],
      },
    ],
    groceryItems: [
      { id: 'demo-1', name: 'Milk', category: 'dairy', checked: false, quantity: '1 gallon' },
      { id: 'demo-2', name: 'Eggs', category: 'dairy', checked: false, quantity: '1 dozen' },
      { id: 'demo-3', name: 'Bread', category: 'bakery', checked: true },
      { id: 'demo-4', name: 'Apples', category: 'produce', checked: false, quantity: '6' },
      { id: 'demo-5', name: 'Chicken Breast', category: 'meat', checked: false, quantity: '2 lbs' },
      { id: 'demo-6', name: 'Pasta', category: 'pantry', checked: false },
      { id: 'demo-7', name: 'Tomato Sauce', category: 'pantry', checked: false, quantity: '2 jars' },
    ],
    photos: [
      {
        id: 'demo-1',
        url: 'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=1200',
        title: 'Family Beach Day',
        uploadedAt: new Date().toISOString(),
        favorite: true,
      },
      {
        id: 'demo-2',
        url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200',
        title: 'Holiday Gathering',
        uploadedAt: new Date().toISOString(),
        favorite: false,
      },
      {
        id: 'demo-3',
        url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1200',
        title: 'Autumn Walk',
        uploadedAt: new Date().toISOString(),
        favorite: true,
      },
      {
        id: 'demo-4',
        url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1200',
        title: 'Garden Party',
        uploadedAt: new Date().toISOString(),
        favorite: false,
      },
    ],
    albums: [
      { id: 'favorites', name: 'Favorites', createdAt: new Date().toISOString() },
    ],
    familyMembers: [
      { id: 'member-1', name: 'Mom', avatar: '👩', color: memberColors[0] },
      { id: 'member-2', name: 'Dad', avatar: '👨', color: memberColors[1] },
      { id: 'member-3', name: 'Emma', avatar: '👧', color: memberColors[4] },
      { id: 'member-4', name: 'Jack', avatar: '👦', color: memberColors[2] },
    ],
  };
}


