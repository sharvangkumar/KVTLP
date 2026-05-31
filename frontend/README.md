# Learning Platform Frontend

React + TypeScript + Vite frontend for the Learning Management Platform.

## Technology Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Material UI (MUI)** - UI component library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Query** - Server state management
- **Emotion** - CSS-in-JS styling

## Project Structure

```
src/
├── components/          # Reusable React components
│   └── layout/         # Layout components
├── context/            # React Context providers
├── hooks/              # Custom React hooks (to be added)
├── pages/              # Page components
├── routes/             # Route configuration
├── services/           # API services
├── theme/              # Material UI theme configuration
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── config/             # Configuration files
├── App.tsx             # Root component
└── main.tsx            # Entry point
```

## Setup Instructions

### Prerequisites

- Node.js 16+ and npm/yarn
- Backend running on `http://localhost:8080`

### Installation

1. Clone the repository

```bash
cd frontend
```

2. Install dependencies

```bash
npm install
```

3. Create `.env` file from `.env.example`

```bash
cp .env.example .env
```

4. Configure API base URL in `.env` if different from default

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Build

Build for production:

```bash
npm run build
```

### Preview

Preview production build locally:

```bash
npm run preview
```

### Type Checking

Check TypeScript types without building:

```bash
npm run type-check
```

## Features

### Authentication

- Login page with validation
- Registration page with role selection
- JWT token management
- Session persistence

### Authorization

- Role-based access control (RBAC)
- Protected routes
- Role-specific navigation

### Layout

- Responsive dashboard layout
- Material UI components
- Role-based sidebar navigation
- Mobile-friendly drawer menu

### API Integration

- Axios HTTP client with interceptors
- Token auto-injection in requests
- Error handling and redirect on 401
- React Query for server state management

### Theme

- Material UI theme configuration
- Custom color palette
- Typography settings
- Component customization

## Key Components

### DashboardLayout

Main application layout with:

- App bar with user menu
- Responsive sidebar navigation
- Role-based menu items
- Main content area

### LoginPage

User authentication with:

- Form validation
- Error handling
- Loading state
- Link to registration

### RegisterPage

User registration with:

- Multiple role selection
- Password confirmation
- Form validation
- Link to login

## API Services

### authService

- `login()` - Authenticate user
- `register()` - Create new account
- `logout()` - Clear authentication
- `getCurrentUser()` - Get stored user
- `isAuthenticated()` - Check auth status

## Environment Variables

```
VITE_API_BASE_URL=http://localhost:8080/api
```

## Common Tasks

### Add a new page

1. Create component in `src/pages/`
2. Add route in `src/routes/index.tsx`
3. Import in routing file

### Add a new API service

1. Create service file in `src/services/`
2. Use `apiClient` for requests
3. Export service methods

### Add a new component

1. Create component in `src/components/`
2. Use TypeScript for props typing
3. Export from component file

### Use React Query

```typescript
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@config/queryClient";

// Example
const { data, isLoading } = useQuery({
  queryKey: ["programs"],
  queryFn: () => apiClient.get("/programs"),
});
```

## Performance Optimization

- React Query caching configuration
- Vite code splitting
- Lazy loading for routes
- Material UI component optimization

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### CORS errors

- Ensure backend is running on `http://localhost:8080`
- Check proxy configuration in `vite.config.ts`
- Verify backend CORS settings

### Token not persisting

- Check localStorage in browser DevTools
- Verify token is being set after login
- Check interceptor logic in `src/services/api.ts`

### 404 errors on routes

- Ensure routes are defined in `src/routes/index.tsx`
- Check route path format
- Verify component imports

## Next Steps

1. Implement program list and management pages
2. Add student enrollment features
3. Add session management pages
4. Implement quiz and assessment features
5. Add user profile and settings
6. Implement notifications
7. Add role-specific dashboards

## Contributing

Follow the project structure and component patterns when adding new features.

## License

Learning Platform © 2026
