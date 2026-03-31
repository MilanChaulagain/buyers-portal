# PropertyHub - Frontend

A modern, responsive React frontend for a property management portal built with **React 19**, **Vite**, and **React Router DOM**.

## 🎨 Features

- **Authentication Pages**: Professional Login and Registration forms
- **Property Dashboard**: Browse all properties with real-time favorite toggling
- **Favorites Management**: Dedicated tab to manage favorite properties
- **Responsive Design**: Mobile-first design that works on all devices
- **Real-time Updates**: Live updates of property information and favorites
- **JWT Authentication**: Secure token-based authentication
- **Error Handling**: User-friendly error messages and loading states
- **Navigation**: Sticky navbar with user information and logout

## 🏗️ Project Structure

```
src/
├── pages/
│   ├── Login.jsx          # Login page with form validation
│   ├── Register.jsx       # Registration page
│   ├── Dashboard.jsx      # Main dashboard with properties listing
│   ├── Auth.css           # Shared styling for auth pages
│   └── Dashboard.css      # Dashboard page styling
├── components/
│   ├── Navbar.jsx         # Top navigation component
│   └── Navbar.css         # Navbar styling
├── api/
│   └── api.js             # Axios instance with JWT interceptor
├── App.jsx                # Main app router
├── App.css                # Global app styles
├── main.jsx               # React entry point
└── index.css              # Global styles and CSS variables
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Backend API running on `http://localhost:3000`

### Installation

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

The frontend will be available at `http://localhost:5173`

## 📝 Pages

### Login Page (`/`)
- Email and password authentication
- Form validation
- Error handling
- Link to registration page

### Register Page (`/register`)
- User account creation
- Name, email, and password fields
- Password validation (min 6 characters)
- Error display
- Link back to login

### Dashboard Page (`/dashboard`)
- Protected route (requires authentication)
- Two tabs: All Properties & My Favorites
- Property cards with:
  - Property image placeholder
  - Title and location
  - Price in NR (Nepali Rupees)
  - Favorite toggle button
  - View Details button
- Real-time favorite management
- Loading states and error handling
- Responsive grid layout

## 🔐 Authentication

### JWT Token Management

The application uses JWT tokens for authentication:

```javascript
// Stored in localStorage
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "name": "John Doe",
    "email": "john@example.com",
    "role": "buyer"
  }
}
```

### Protected Routes

The `PrivateRoute` component ensures only authenticated users can access the dashboard:

```javascript
const PrivateRoute = ({ children }) => {
  return localStorage.getItem("token") ? children : <Navigate to="/" />;
};
```

## 🎯 API Integration

All API calls go through a configured Axios instance that automatically:
- Adds the JWT token to request headers
- Handles authentication errors
- Uses the correct base URL

```javascript
// API endpoints used:
POST   /api/register              # Create new account
POST   /api/login                 # Login user
GET    /api/me                    # Get current user info
GET    /api/properties            # Get all properties with favorites
POST   /api/favourites/:id        # Add to favorites
DELETE /api/favourites/:id        # Remove from favorites
```

## 🎨 Design System

### Color Palette

```css
--primary: #3b82f6           /* Blue */
--primary-dark: #1e40af      /* Dark Blue */
--primary-light: #dbeafe     /* Light Blue */
--text: #1f2937              /* Dark Gray */
--text-light: #6b7280        /* Medium Gray */
--bg: #ffffff                /* White */
--bg-light: #f9fafb          /* Off White */
--border: #e5e7eb            /* Border Gray */
--success: #10b981           /* Green */
--error: #ef4444             /* Red */
--warning: #f59e0b           /* Amber */
```

### Typography

- Sans-serif system font stack for better cross-platform consistency
- Base font size: 16px
- Line height: 1.5
- Responsive scaling for mobile devices

## 📱 Responsive Breakpoints

- **Desktop**: Full responsive grid (3 columns)
- **Tablet** (≤768px): 2-column grid
- **Mobile** (≤480px): Single column

## ⚡ Performance Features

- Code splitting with React Router
- Lazy loading of pages
- Optimized re-renders
- Efficient state management
- CSS variables for theme switching
- Hardware-accelerated animations

## 🔄 State Management

The app uses React hooks for state management:
- `useState`: Component-level state for forms, loading, errors
- `useEffect`: API data fetching on mount
- `useNavigate`: Client-side routing
- `useLocation`: Current page detection

## 🛠️ Development

### Available Scripts

```bash
npm run dev        # Start dev server with HMR
npm run build      # Production build
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
```

### Hot Module Replacement (HMR)

All changes to components automatically reflect in the browser without full page reload during development.

## 🚢 Deployment

### Build

```bash
npm run build
```

Creates an optimized production build in the `dist/` directory.

### Environment Variables

Update the API base URL for production:

```javascript
// In src/api/api.js
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
});
```

## 📦 Dependencies

- **react** (19.2.4): UI library
- **react-dom** (19.2.4): React DOM rendering
- **react-router-dom** (7.13.2): Client-side routing
- **axios** (1.13.6): HTTP client with interceptors
- **vite** (8.0.1): Build tool
- **eslint**: Code quality

## 🔒 Security Considerations

1. **JWT Storage**: Tokens stored in localStorage (consider httpOnly cookies for production)
2. **HTTPS**: Use HTTPS in production
3. **CORS**: Backend configured for frontend origin
4. **Input Validation**: Email and password validation on client-side
5. **Token Expiry**: Tokens expire after 7 days

## 🐛 Error Handling

- Network errors display user-friendly messages
- Form validation before submission
- Loading states during API calls
- Empty states when no data available
- Error alerts with dismissible options

## 🌙 Dark Mode Ready

The CSS uses CSS variables that adapt to system color scheme preference.

## 📄 License

ISC

## 👥 Author

Created as a full-stack property portal application.

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [React Router Documentation](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)

