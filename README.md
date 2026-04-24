# Classroom Frontend

A modern React frontend for the Classroom Learning Management System (LMS) built with Vite, Redux Toolkit, and Tailwind CSS.

## Features

- **User Authentication**: Secure login, registration, and password reset with JWT tokens
- **Role-Based Dashboards**: Separate interfaces for students, teachers, and admins
- **Course Management**: Browse, enroll, and manage courses with thumbnail previews
- **Content Access**: Stream video lessons, view notes, and access study materials
- **Live Classes**: Join scheduled live sessions with real-time interaction
- **Assignment System**: View assignments and submit work with file uploads
- **Progress Tracking**: Monitor learning progress with visual indicators
- **Form Validation**: Comprehensive validation with real-time feedback and error handling
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Real-time Notifications**: Toast notifications and live updates

## Tech Stack

- **React 18** - Component-based UI library with hooks
- **Vite** - Fast development server and build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Toolkit** - State management with RTK Query
- **React Router DOM** - Client-side routing
- **React Icons** - Icon components
- **React Toastify** - Toast notifications
- **Axios** - HTTP client (via RTK Query)

## Project Structure

```
src/
├── api/                 # API integration (RTK Query)
├── components/          # Reusable UI components
│   ├── Navbar.jsx       # Navigation bar
│   ├── Sidebar.jsx      # Side navigation
│   ├── Loader.jsx       # Loading spinner
│   ├── Modal.jsx        # Modal dialogs
│   ├── Toast.jsx        # Notification toasts
│   ├── EmptyState.jsx   # Empty state components
│   ├── Pagination.jsx   # Pagination controls
│   └── ...
├── context/             # React context providers
│   └── AuthContext.jsx  # Authentication state
├── layouts/             # Layout components
│   └── MainLayout.jsx   # Main app layout
├── pages/               # Page components
│   ├── Login.jsx        # Authentication page
│   ├── Register.jsx     # User registration
│   ├── StudentDashboard.jsx  # Student dashboard
│   ├── TeacherDashboard.jsx  # Teacher dashboard
│   ├── AdminDashboard.jsx    # Admin dashboard
│   ├── StudentMyCourses.jsx  # Enrolled courses
│   ├── StudentCourses.jsx    # Course browsing
│   ├── StudentLesson.jsx     # Lesson viewer
│   └── ...
├── redux/               # Redux store configuration
│   ├── store.js         # Store setup
│   ├── baseApi.js       # Base API configuration
│   ├── coursesApi.js    # Course-related endpoints
│   ├── classesApi.js    # Classroom management
│   ├── profileApi.js    # User profile endpoints
│   ├── adminApi.js      # Admin operations
│   └── ...
├── routes/              # Route definitions
│   └── index.js         # Route configuration
├── assets/              # Static assets
└── utils/               # Utility functions
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the frontend directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5174` (or the port shown in terminal)

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint for code quality

## Key Components

### Authentication
- **AuthContext**: Global authentication state management
- **ProtectedRoute**: Route guards for authenticated users
- **RoleProtectedRoute**: Role-based access control

### State Management
- **Redux Toolkit**: Centralized state management
- **RTK Query**: API data fetching and caching
- **baseApi**: Centralized API configuration with authentication

### UI Components
- **Toast**: Notification system with React Toastify
- **Modal**: Reusable modal dialogs
- **Loader**: Loading states and spinners
- **EmptyState**: Empty state placeholders
- **Pagination**: List pagination controls

### File Handling
- **UPLOADS_BASE_URL**: Proper URL construction for media files
- **FormData**: File upload handling for images and videos
- **Validation**: Client-side form validation with error feedback

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |

## Features Overview

### Student Features
- Course browsing and enrollment
- Video lesson streaming
- Assignment submission
- Progress tracking
- Live class participation

### Teacher Features
- Course creation and management
- Content upload (videos, notes)
- Assignment creation
- Student progress monitoring
- Live class scheduling

### Admin Features
- User management
- System analytics
- Content moderation
- Notification management

## Contributing

1. Follow the existing code structure and naming conventions
2. Use functional components with hooks
3. Implement proper error handling
4. Add form validation for user inputs
5. Test components across different screen sizes

## License

This project is licensed under the MIT License.
│   ├── apiSlice.js      # RTK Query API definitions
│   └── store.js         # Redux store setup
├── routes/              # Route definitions and constants
├── services/            # Service functions
└── utils/               # Utility functions
```

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Preview production build:**
   ```bash
   npm run preview
   ```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Key Components

### Authentication Flow
- Uses JWT tokens stored in localStorage
- Protected routes with role-based access
- Automatic token refresh and logout on expiry

### API Integration
- RTK Query for efficient API calls
- Automatic caching and invalidation
- Error handling and loading states

### State Management
- Redux Toolkit for global state
- RTK Query for server state
- Context API for authentication state

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Backend Integration

This frontend connects to the Classroom LMS backend API. Ensure the backend is running on the configured API base URL.

For backend setup instructions, see the main project README.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code style
2. Use meaningful component and file names
3. Add proper TypeScript types (if applicable)
4. Test components thoroughly
5. Update documentation as needed