# Faculty Leave Management System (FLMS)

A premium, production-quality frontend-only Faculty Leave Management System built with Next.js, TypeScript, and modern UI components.

## Features

### Landing Page
- Premium marketing page with hero section, features grid, pricing, testimonials, and FAQ
- Fully responsive design with smooth animations
- Dark/light mode support

### Faculty Dashboard
- **Overview**: Quick stats, leave balances, mini calendar, and recent activity
- **Apply Leave**: Comprehensive form with conflict detection, policy details, and validation
- **My Requests**: Table view with filtering, sorting, and detailed request sheets
- **Calendar**: Full calendar view with color-coded leave types
- **Profile**: Personal information and leave balance tracking

### Admin Dashboard
- **Overview**: KPI cards, charts (pie, area, bar), and key metrics
- **Requests Inbox**: Kanban board and table view with bulk actions
- **Faculty Directory**: Searchable directory with department filters
- **Policies**: View-only leave policy cards
- **Calendar**: Organization-wide calendar with department filters
- **Reports**: Date range reports with charts and CSV export

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui (Radix-based)
- **Icons**: lucide-react
- **State Management**: React Query (mock APIs) + Zustand (global state)
- **Forms & Validation**: React Hook Form + Zod
- **Tables**: TanStack Table
- **Charts**: Recharts
- **Calendar**: FullCalendar
- **Animations**: Framer Motion
- **Theming**: next-themes (light/dark mode)

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Clone the repository:
```bash
cd "faculty leave management system"
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

5. To open the project click : https://faculty-leave-management-system.vercel.app/

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── (auth)/            # Auth pages
│   ├── (faculty)/         # Faculty dashboard pages
│   ├── (admin)/           # Admin dashboard pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components (sidebar, topbar)
│   ├── faculty/          # Faculty-specific components
│   └── admin/            # Admin-specific components
├── contexts/             # React contexts (auth, theme)
├── lib/                  # Utilities and stores
├── _mocks/               # Mock data and API layer
│   ├── data.ts          # Mock data definitions
│   └── api.ts           # Mock API functions
└── public/              # Static assets
    └── images/
        └── flms-icon.png  # Place your FLMS icon here (from the prompt image)
```

## Mock Data & API

All data is stored client-side using localStorage and mock API functions. The mock API layer simulates real API calls with delays and provides:

- User authentication (role-based)
- Leave request CRUD operations
- Leave balance management
- Policy and department data
- Conflict detection

### Switching to Real APIs

To connect to real backend APIs:

1. Replace functions in `_mocks/api.ts` with actual API calls
2. Update the base URL and authentication headers
3. Adjust data structures to match your backend schema
4. Remove localStorage usage and use server-side state management

## Authentication

The app uses a mock authentication system:

- **Login**: Select role (Faculty or Admin) at `/auth/login`
- **Session**: Stored in localStorage
- **Protection**: Route guards redirect unauthorized users

To implement real authentication:

1. Replace `contexts/auth-context.tsx` with your auth provider
2. Add JWT token management
3. Implement refresh token logic
4. Add server-side session validation

## Key Features

### Role-Based Access
- Faculty users can apply for leave, view their requests, and manage their profile
- Admin users can approve/reject requests, view reports, and manage faculty

### Conflict Detection
- Checks for overlapping leave dates when submitting requests
- Highlights conflicts before submission

### Responsive Design
- Mobile-first approach
- Collapsible sidebar for mobile
- Touch-friendly interactions

### Accessibility
- ARIA labels and roles
- Keyboard navigation
- Focus management
- Color contrast compliance

### Dark Mode
- System-aware theme detection
- Manual toggle in navigation
- Persistent theme preference

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Customization

### Theming
Edit `app/globals.css` to customize color scheme and design tokens.

### Adding Components
Use shadcn/ui CLI to add new components:
```bash
npx shadcn-ui@latest add [component-name]
```

### Mock Data
Modify `_mocks/data.ts` to add more sample data or adjust existing data.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is for demonstration purposes.

## Notes

- This is a **frontend-only** implementation
- All data is stored in localStorage (cleared on browser clear)
- No backend or database is required
- Perfect for prototyping and UI/UX demonstration
- Easy to integrate with real backend APIs

## Support

For issues or questions, please refer to the codebase documentation or create an issue in the repository.

