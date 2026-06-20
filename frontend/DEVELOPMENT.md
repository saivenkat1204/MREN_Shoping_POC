# E-Commerce Frontend - Development Guide

## Project Structure

```
frontend/
├── index.html
├── vite.config.js
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── Dockerfile
├── nginx.conf
├── .env.example
├── .gitignore
└── src/
    ├── main.jsx              # React entry point
    ├── App.jsx               # Root component
    ├── index.css             # Global styles
    ├── components/           # Reusable components (TODO)
    │   ├── Header/
    │   ├── Footer/
    │   ├── Navigation/
    │   ├── ProductCard/
    │   ├── Cart/
    │   └── ...
    ├── pages/                # Page components (TODO)
    │   ├── Home.jsx
    │   ├── Products.jsx
    │   ├── ProductDetail.jsx
    │   ├── Cart.jsx
    │   ├── Checkout.jsx
    │   ├── Login.jsx
    │   ├── Register.jsx
    │   ├── Profile.jsx
    │   ├── Orders.jsx
    │   └── Admin/
    ├── hooks/                # Custom React hooks (TODO)
    │   ├── useAuth.js
    │   ├── useFetch.js
    │   └── useCart.js
    ├── store/                # State management
    │   ├── auth.store.js     # Zustand auth store
    │   ├── cart.store.js     # Shopping cart (TODO)
    │   └── product.store.js  # Products (TODO)
    ├── config/               # Configuration
    │   └── api.js            # Axios instance with interceptors
    ├── services/             # API service functions (TODO)
    │   ├── authService.js
    │   ├── productService.js
    │   ├── orderService.js
    │   └── userService.js
    ├── utils/                # Utility functions (TODO)
    │   ├── formatters.js
    │   ├── validators.js
    │   └── constants.js
    └── assets/               # Static assets
        ├── images/
        ├── icons/
        └── fonts/
```

## Key Features

### ✅ Implemented
- Vite development server with HMR
- React Router setup
- Axios HTTP client with interceptors
- Zustand auth store
- Tailwind CSS styling
- Global error handling
- Toast notifications
- Responsive design foundation
- Docker & Nginx configuration

### 🔄 Ready to Implement
- Authentication pages (Login, Register)
- Product listing and detail pages
- Shopping cart functionality
- Checkout process
- Order management
- User profile page
- Product search and filtering
- Reviews and ratings
- Admin dashboard
- Wishlist functionality
- Payment integration

## Component Architecture

### Atomic Design Pattern (Recommended)
```
components/
├── atoms/          # Basic building blocks (Button, Input, etc)
├── molecules/      # Simple component combinations
├── organisms/      # Complex component groups
└── templates/      # Page templates
```

### State Management with Zustand

```javascript
// Create a store
import { create } from 'zustand';

const useMyStore = create((set) => ({
  value: 0,
  increment: () => set((state) => ({ value: state.value + 1 }))
}));

// Use in component
function Component() {
  const { value, increment } = useMyStore();
  return <button onClick={increment}>{value}</button>;
}
```

## API Integration

### Axios Configuration
The axios instance in `src/config/api.js`:
- Automatically adds JWT token to requests
- Handles 401 responses by clearing token and redirecting to login
- Sets default base URL from environment

### API Service Pattern
```javascript
// src/services/productService.js
import api from '@/config/api';

export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProduct = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};
```

## Styling with Tailwind CSS

### Key Utility Classes
```html
<!-- Layout -->
<div class="flex items-center justify-between">
  <span class="text-lg font-bold">Title</span>
</div>

<!-- Spacing -->
<div class="p-4 mb-6">Content</div>

<!-- Colors -->
<button class="bg-blue-600 text-white hover:bg-blue-700">Button</button>

<!-- Responsive -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
  <!-- Grid items -->
</div>
```

## Environment Variables

```
VITE_API_URL=http://localhost:5000/api
VITE_API_TIMEOUT=10000
VITE_APP_NAME=E-Commerce Platform
VITE_ENABLE_DARK_MODE=true
```

## Running the Frontend

### Development
```bash
npm install
npm run dev
# Opens at http://localhost:3000 with HMR
```

### Build for Production
```bash
npm run build
# Output in dist/ folder
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

### Type Checking
```bash
npm run type-check
```

## Performance Optimization

### Code Splitting
Use dynamic imports for large components:
```javascript
const AdminPanel = React.lazy(() => import('./pages/Admin'));
```

### Image Optimization
```html
<!-- Use modern formats -->
<picture>
  <source srcSet="image.webp" type="image/webp" />
  <img src="image.jpg" alt="Description" />
</picture>
```

### Caching Strategies
- Static assets (CSS, JS) cached for 1 year
- API responses cached in Zustand stores
- LocalStorage for persisting auth tokens and cart

## Common Patterns

### Custom Hook Pattern
```javascript
// hooks/useFetch.js
export const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await api.get(url);
        setData(response.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [url]);

  return { data, loading, error };
};
```

### Protected Route Pattern
```javascript
// components/ProtectedRoute.jsx
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};
```

## Responsive Design Breakpoints

```
xs: 0px
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Dependencies

### Production
- **react**: UI library
- **react-dom**: React DOM rendering
- **react-router-dom**: Client-side routing
- **axios**: HTTP client
- **zustand**: State management
- **react-toastify**: Toast notifications
- **react-icons**: Icon library
- **tailwindcss**: Utility-first CSS
- **clsx**: Utility for conditional classNames
- **date-fns**: Date utilities

### Development
- **vite**: Build tool
- **typescript**: Type safety
- **tailwindcss**: CSS framework
- **eslint**: Linting
- **vitest**: Testing

## Next Steps

1. Create page components (Home, Products, etc)
2. Implement authentication pages
3. Create shopping cart functionality
4. Build checkout flow
5. Add product search and filtering
6. Create user profile page
7. Build admin dashboard
8. Add tests
9. Optimize performance
10. Deploy to production
