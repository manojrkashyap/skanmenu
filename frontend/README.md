# SkanMenu Frontend

Frontend application for **SkanMenu** - The Menu, Sorted. A digital restaurant menu management system.

## Tech Stack

- **React** 19
- **React Router** 7
- **Bootstrap** 5
- **Vite** - Build tool
- **Axios** - API client
- **React Hook Form** - Form validation
- **React Query** - Data fetching
- **ApexCharts** - Data visualization

## Features

- Restaurant admin dashboard
- Super admin management panel
- Menu category and item management
- QR code generation and management
- User authentication and authorization
- Role-based access control
- Image upload with preview
- Drag-and-drop menu organization
- Responsive design

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Build output will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── app_views/          # Application pages
│   │   ├── auth/           # Authentication pages
│   │   ├── dashboard/      # Dashboard pages
│   │   ├── restaurants/    # Restaurant management
│   │   ├── users/          # User management
│   │   └── categories/     # Menu management
│   ├── components/         # Reusable components
│   ├── contexts/           # React contexts
│   ├── layouts/            # Layout components
│   ├── services/           # API services
│   ├── assets/             # Static assets
│   └── main.jsx            # Application entry
├── public/                 # Public assets
├── index.html              # HTML template
└── vite.config.js          # Vite configuration
```

## Environment Variables

Create a `.env` file in the frontend directory:

```
VITE_API_URL=http://localhost:8000/api
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Authentication

The application uses JWT token-based authentication. Tokens are stored in localStorage and included in API requests via Axios interceptors.

## Role-Based Access

- **Super Admin**: Full access to all restaurants, users, and system management
- **Restaurant Admin**: Access to assigned restaurant's menu and settings

---

**SkanMenu** - The Menu, Sorted
Visit us at: skanmenu.com
