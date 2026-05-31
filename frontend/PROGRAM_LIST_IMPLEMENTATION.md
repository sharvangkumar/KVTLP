# Program List Page Implementation

## Overview

The Program List page allows users to browse available programs with search, pagination, and enrollment functionality. The page is role-aware and displays enrollment buttons only for students.

## Features

### 1. Display Programs

- Table view with program details (name, category, instructor, enrollment status)
- Shows current enrollment vs maximum capacity
- Displays enrollment percentage
- Date range for each program

### 2. Search Functionality

- Real-time search by program name, category, or instructor
- Search input with placeholder
- Resets pagination when searching
- Case-insensitive search

### 3. Pagination

- Configurable rows per page (5, 10, 25, 50)
- Navigate between pages
- Shows total number of programs
- Maintains search context across pages

### 4. Enrollment Button

- Visible only for students (ROLE_STUDENT)
- Disabled when program is full
- Confirmation dialog before enrollment
- Shows loading state during enrollment
- Automatically refetches program list after enrollment

### 5. User Experience

- Loading spinner during data fetch
- Error alerts with retry capability
- Empty state when no programs found
- Responsive design (mobile, tablet, desktop)
- Hover effects on table rows

## File Structure

```
frontend/src/
├── services/
│   └── programService.ts         # API service layer
├── hooks/
│   └── usePrograms.ts            # React Query hooks
├── pages/
│   ├── ProgramListPage.tsx       # Main page component
│   └── DashboardHomePage.tsx     # Dashboard home/welcome
├── routes/
│   └── index.tsx                 # Updated with new routes
└── components/layout/
    └── DashboardLayout.tsx       # Updated with Outlet
```

## API Service (programService.ts)

### Interfaces

```typescript
interface Program {
  id: number;
  name: string;
  description: string;
  category: string;
  instructor: string;
  startDate: string;
  endDate: string;
  maxEnrollment: number;
  currentEnrollment: number;
}

interface ProgramListResponse {
  content: Program[];
  pageable: {
    /* pagination info */
  };
  totalPages: number;
  totalElements: number;
}
```

### Methods

- `getPrograms(page, size, search)` - Fetch paginated programs
- `getProgramById(id)` - Get single program details
- `enrollInProgram(programId)` - Enroll student
- `checkEnrollment(programId)` - Check if student enrolled

## React Query Hooks (usePrograms.ts)

### Hooks

- `usePrograms(page, size, search)` - Fetch programs with caching
- `useProgramById(id)` - Fetch single program
- `useEnrollMutation()` - Enroll mutation with cache invalidation
- `useCheckEnrollment(programId)` - Check enrollment status

### Query Configuration

- `staleTime`: 5 minutes (data is fresh for 5 minutes)
- `gcTime`: 10 minutes (garbage collection time)
- `retry`: 1-2 attempts on failure

## Component Structure (ProgramListPage.tsx)

### State Management

```typescript
- page: current page number
- rowsPerPage: items per page
- search: search query
- selectedProgramId: for enrollment dialog
- enrollDialogOpen: confirmation dialog state
```

### Key Features

1. **Search Handler**
   - Debounce for performance
   - Resets to page 0
   - Updates query key for React Query

2. **Enrollment Flow**
   - Click enroll button
   - Open confirmation dialog
   - Confirm enrollment
   - Mutation sends request
   - Cache invalidated
   - List refreshed

3. **Role-Based Display**
   - Non-students don't see enroll button
   - Enrollment button only for ROLE_STUDENT

4. **Full Program Handling**
   - Disable enroll button when maxEnrollment reached
   - Show "Full" label
   - Reduce opacity for visual feedback

## Backend API Requirements

The following backend endpoints are required:

### GET /api/programs

```
Query Parameters:
- page (0-indexed)
- size (items per page)
- search (optional, searches name/category/instructor)

Response:
{
  "content": [ { Program objects } ],
  "totalPages": number,
  "totalElements": number,
  "number": number,
  "size": number
}
```

### POST /api/enrollments

```
Request Body:
{
  "programId": number
}

Response:
{
  "id": number,
  "studentId": number,
  "programId": number,
  "enrollmentDate": string,
  "status": string
}
```

### GET /api/enrollments/check/{programId}

```
Response:
{
  "enrolled": boolean
}
```

## Usage Example

```typescript
import ProgramListPage from '@pages/ProgramListPage';

// Route configuration
<Route path="/dashboard/programs" element={<ProgramListPage />} />

// Navigate to page
navigate('/dashboard/programs');
```

## Material UI Components Used

- `Container` - Layout container
- `TextField` - Search input
- `Table, TableHead, TableBody, TableRow, TableCell` - Program list
- `TablePagination` - Pagination controls
- `Button` - Enroll button
- `Dialog, DialogTitle, DialogContent, DialogActions` - Confirmation
- `Chip` - Category badge
- `CircularProgress` - Loading indicator
- `Alert` - Error message
- `Card, CardContent` - Empty state
- `Typography` - Text content
- `Box` - Layout utilities

## Performance Optimizations

1. **React Query Caching**
   - Prevents unnecessary API calls
   - Stale time: 5 minutes
   - Reuses data across pages

2. **Search Debouncing**
   - Reduces API calls during typing
   - Implemented via useCallback

3. **Pagination**
   - Reduces data transfer
   - Improves UI responsiveness

4. **Lazy Loading**
   - Only loads visible page data
   - Uses React Router lazy loading

## Error Handling

1. **API Errors**
   - Alert displayed with message
   - Users can retry by interacting with page

2. **Empty States**
   - Shows message when no programs found
   - Different message for search vs no data

3. **Enrollment Errors**
   - Dialog remains open
   - Error message displayed
   - Retry button enabled

## Responsive Design

| Breakpoint    | Behavior                         |
| ------------- | -------------------------------- |
| xs (mobile)   | Full width, stacked card view    |
| sm (tablet)   | Adjusted spacing, readable table |
| md+ (desktop) | Full table with all details      |

## Testing Considerations

### Unit Tests

- Search input handling
- Pagination logic
- Role-based rendering
- Enrollment button state

### Integration Tests

- API calls with mock data
- React Query integration
- Dialog interaction flow

### E2E Tests

- Full enrollment flow
- Search and pagination
- Navigation between pages

## Future Enhancements

1. **Advanced Filtering**
   - Filter by category
   - Filter by date range
   - Filter by instructor

2. **Program Details**
   - Modal with full program info
   - Syllabus, prerequisites
   - Student reviews

3. **My Enrollments**
   - View enrolled programs
   - Access course materials
   - Unenroll option

4. **Sorting**
   - Sort by name, date, availability
   - Save sorting preference

5. **Wishlist**
   - Add programs to wishlist
   - Get notifications on availability

## Troubleshooting

### Programs not loading

- Check backend is running on http://localhost:8080
- Verify API endpoint returns correct format
- Check network tab for errors

### Enrollment not working

- Verify authentication token is valid
- Check student role is set correctly
- Verify backend has POST /api/enrollments endpoint

### Search not responding

- Check search endpoint supports query parameter
- Verify backend filters correctly
- Check network latency

## Environment Variables

```
VITE_API_BASE_URL=http://localhost:8080/api
```

## Related Pages

- **DashboardHomePage** - Welcome page with quick links
- **LoginPage** - User authentication
- **RegisterPage** - New user registration
- **DashboardLayout** - Main layout with navigation
