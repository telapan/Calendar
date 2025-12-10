# Skylight Family Hub

A modern, beautiful family hub web application inspired by Skylight Calendar. Built with Next.js 14, TypeScript, Tailwind CSS, and Framer Motion.

![Family Hub](https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200)

## Features

### Dashboard
- Beautiful widget-based home screen
- Real-time clock and weather
- Quick access to all features
- Family member display

### Shared Calendar
- Monthly, weekly, and daily views
- Color-coded events by category/person
- Add, edit, and delete events
- Event assignment to family members

### Photo Gallery & Slideshow
- Grid gallery view with hover effects
- Full-screen slideshow with Ken Burns effect
- Favorites and album organization
- Adjustable slideshow timing

### To-Do Lists & Chores
- Multiple customizable lists
- Priority levels (high, medium, low)
- Due dates with overdue tracking
- Task assignment to family members

### Meal Planning
- Weekly meal calendar grid
- Breakfast, lunch, dinner, and snack slots
- Recipe notes
- One-click add ingredients to grocery list

### Grocery Lists
- Categorized by store section
- Check-off functionality with progress tracking
- Quick-add common items
- Clear checked items

### Weather Widget
- Current conditions with location
- 5-day forecast
- Auto-detect location or manual entry
- Uses Open-Meteo API (free, no key required)

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **State Management:** Zustand with localStorage persistence
- **Icons:** Lucide React
- **Date Handling:** date-fns
- **Weather API:** Open-Meteo (free)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Calendar
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
Calendar/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Dashboard home
│   ├── calendar/page.tsx   # Calendar view
│   ├── photos/page.tsx     # Photo gallery
│   ├── todos/page.tsx      # To-do lists
│   ├── meals/page.tsx      # Meal planner
│   ├── grocery/page.tsx    # Grocery lists
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── weather/            # Weather widget
│   ├── Sidebar.tsx         # Navigation sidebar
│   └── Providers.tsx       # Theme provider
├── stores/                 # Zustand stores
│   ├── calendarStore.ts
│   ├── photoStore.ts
│   ├── todoStore.ts
│   ├── mealStore.ts
│   ├── groceryStore.ts
│   ├── familyStore.ts
│   ├── weatherStore.ts
│   └── themeStore.ts
├── lib/                    # Utilities
├── types/                  # TypeScript types
└── public/                 # Static assets
```

## Design Features

- **Dark/Light Mode:** Full theme support with system preference detection
- **Responsive:** Works on desktop, tablet, and mobile
- **Glassmorphism:** Modern glass-effect UI elements
- **Smooth Animations:** Page transitions and micro-interactions
- **Touch-Friendly:** Large touch targets for tablet/display use

## Data Persistence

All shared data (calendar events, todos, meals, grocery items, photos, and family members) is served through the built-in Next.js API and stored in `data/db.json`. The first time the app runs, a default dataset is seeded automatically; every subsequent change is written back to that file so every browser sees the same state.

- **Local dev:** keep `data/db.json` around (it's gitignored) to retain your data between restarts. Delete it if you want to reseed from the defaults.
- **Docker/Compose:** mount `./data:/app/data` (already included in `docker-compose.yml`) so the container can read/write the database file.
- **Deployment:** this file-backed store is great for demos and single-host setups. For production/multi-host scenarios, swap the read/write helpers in `lib/db.ts` for your preferred database.

## Google Calendar Import

Users can import events from Google Calendar directly into the shared Family Hub calendar.

1. Create a Google Cloud project and enable the **Google Calendar API**.
2. Configure an OAuth 2.0 client with the following settings:
   - **Authorized redirect URI:** `http://localhost:3000/api/google/callback` (update to your deployed domain in production).
3. Add these environment variables (e.g., in `.env.local`):
   ```
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback
   ```
4. Restart the dev server. On the calendar page, use the **Import Google** button to start the OAuth flow.

Imported events are merged into `data/db.json`. Re-running the import skips events that were already synced (based on Google’s event IDs).

## Customization

### Colors
Edit `tailwind.config.ts` to customize the color palette. The primary colors are set to a warm orange gradient.

### Fonts
The app uses:
- **Outfit** for body text
- **Clash Display** for headings

### Demo Data
The app seeds demo data the first time it runs. To reset everything, delete `data/db.json` (the next request will recreate it from the defaults in code).

## License

MIT License - feel free to use this for personal or commercial projects.

## Acknowledgments

- Inspired by [Skylight Calendar](https://www.skylightframe.com/)
- Icons by [Lucide](https://lucide.dev/)
- Weather data by [Open-Meteo](https://open-meteo.com/)

