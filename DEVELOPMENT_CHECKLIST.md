# Restaurant Menu System - Development Checklist

## Phase 1: Project Setup

### Backend Setup
- [ ] Initialize FastAPI project structure
- [ ] Create virtual environment
- [ ] Install dependencies (requirements.txt)
- [ ] Configure environment variables (.env)
- [ ] Set up PostgreSQL database
- [ ] Configure database connection
- [ ] Set up Alembic for migrations
- [ ] Create initial project structure (folders)

### Frontend Setup
- [ ] Initialize React project (Vite or CRA)
- [ ] Install dependencies (package.json)
- [ ] Set up React Router
- [ ] Configure Axios for API calls
- [ ] Set up Tailwind CSS / Material-UI
- [ ] Create folder structure (components, pages, utils)

### Development Environment
- [ ] Create Docker Compose file (PostgreSQL)
- [ ] Set up local development workflow
- [ ] Create .gitignore files
- [ ] Initialize Git repository

---

## Phase 2: Database Layer

### Models Creation
- [ ] Create Restaurant model
  - [ ] Fields: id, name, slug, logo_url, restaurant_type, qr_code_url, is_active
  - [ ] Timestamps: created_at, updated_at
  - [ ] Validations and constraints

- [ ] Create User model
  - [ ] Fields: id, email, password_hash, role, restaurant_id
  - [ ] Timestamp: created_at
  - [ ] Relationship with Restaurant

- [ ] Create Category model
  - [ ] Fields: id, restaurant_id, name, description, display_order, is_active
  - [ ] Timestamps: created_at, updated_at
  - [ ] Relationship with Restaurant

- [ ] Create MenuItem model
  - [ ] Fields: id, category_id, name, description, price, image_url
  - [ ] Fields: food_type, allergens, is_available, display_order
  - [ ] Timestamps: created_at, updated_at
  - [ ] Relationship with Category

### Database Setup
- [ ] Create initial migration
- [ ] Add indexes (slug, email, restaurant_id, category_id)
- [ ] Create enums (restaurant_type, role, food_type)
- [ ] Test migrations (up and down)
- [ ] Create database initialization script

---

## Phase 3: Pydantic Schemas

### Request/Response Schemas
- [ ] Restaurant schemas
  - [ ] RestaurantCreate
  - [ ] RestaurantUpdate
  - [ ] RestaurantResponse
  - [ ] RestaurantList

- [ ] User schemas
  - [ ] UserCreate
  - [ ] UserLogin
  - [ ] UserResponse
  - [ ] Token

- [ ] Category schemas
  - [ ] CategoryCreate
  - [ ] CategoryUpdate
  - [ ] CategoryResponse
  - [ ] CategoryReorder

- [ ] MenuItem schemas
  - [ ] MenuItemCreate
  - [ ] MenuItemUpdate
  - [ ] MenuItemResponse
  - [ ] MenuItemReorder

- [ ] Public Menu schemas
  - [ ] PublicMenuResponse (full menu structure)
  - [ ] PublicCategoryResponse
  - [ ] PublicMenuItemResponse

---

## Phase 4: Authentication System

- [ ] Set up JWT configuration (secret key, algorithm)
- [ ] Create password hashing utilities (passlib/bcrypt)
- [ ] Implement create_access_token function
- [ ] Implement verify_token function
- [ ] Create get_current_user dependency
- [ ] Create role-based authorization dependencies
  - [ ] require_super_admin
  - [ ] require_restaurant_admin
- [ ] Build auth endpoints
  - [ ] POST /api/auth/register
  - [ ] POST /api/auth/login
  - [ ] GET /api/auth/me
- [ ] Test authentication flow

---

## Phase 5: Restaurant API

- [ ] Create restaurant CRUD operations
  - [ ] Create restaurant (super admin only)
  - [ ] List all restaurants (super admin)
  - [ ] Get restaurant by ID
  - [ ] Update restaurant
  - [ ] Soft delete restaurant
- [ ] Implement slug generation from name
- [ ] Implement slug uniqueness validation
- [ ] Create QR code generation function
- [ ] Build QR code endpoints
  - [ ] POST /api/restaurants/{id}/generate-qr
  - [ ] GET /api/restaurants/{id}/qr-download
- [ ] Test all restaurant endpoints

---

## Phase 6: Category API

- [ ] Create category CRUD operations
  - [ ] Create category
  - [ ] List categories by restaurant
  - [ ] Get category by ID
  - [ ] Update category
  - [ ] Delete category
- [ ] Implement display_order logic
- [ ] Create reorder endpoint (bulk update)
- [ ] Add authorization checks (restaurant ownership)
- [ ] Test all category endpoints

---

## Phase 7: Menu Item API

- [ ] Create menu item CRUD operations
  - [ ] Create menu item
  - [ ] List items by category
  - [ ] Get item by ID
  - [ ] Update menu item
  - [ ] Delete menu item
- [ ] Implement image upload endpoint
  - [ ] File validation (type, size)
  - [ ] Save to storage (Cloudinary or local)
  - [ ] Generate unique filename
  - [ ] Update image_url in database
- [ ] Create reorder endpoint (bulk update)
- [ ] Create availability toggle endpoint
- [ ] Add authorization checks (restaurant ownership)
- [ ] Test all menu item endpoints

---

## Phase 8: Public Menu API

- [ ] Create public menu endpoint (GET /api/menu/{slug})
  - [ ] Fetch restaurant by slug
  - [ ] Fetch all active categories
  - [ ] Fetch all available menu items
  - [ ] Return nested structure
- [ ] Implement search functionality
  - [ ] Search by item name
  - [ ] Search in description
  - [ ] Case-insensitive search
- [ ] Implement filtering
  - [ ] Filter by food_type
  - [ ] Filter by allergens (exclude)
- [ ] Add caching layer
  - [ ] Cache menu data (5-10 minutes)
  - [ ] Cache invalidation on updates
- [ ] Test public endpoints (no auth)

---

## Phase 9: Frontend - Admin Dashboard

### Authentication UI
- [ ] Login page
  - [ ] Email/password form
  - [ ] JWT token storage (localStorage)
  - [ ] Redirect on success
- [ ] Protected route wrapper
- [ ] Logout functionality

### Restaurant Management (Super Admin)
- [ ] Restaurant list page
- [ ] Create restaurant form
  - [ ] Name, slug, type fields
  - [ ] Logo upload
  - [ ] Form validation
- [ ] Edit restaurant page
- [ ] Delete restaurant confirmation
- [ ] QR code display and download

### User Management (Super Admin)
- [ ] Create restaurant admin form
- [ ] Assign admin to restaurant

### Category Management (Restaurant Admin)
- [ ] Category list view
- [ ] Create category form
- [ ] Edit category inline or modal
- [ ] Delete category confirmation
- [ ] Drag-and-drop reordering (or manual order)

### Menu Item Management (Restaurant Admin)
- [ ] Menu item list (grouped by category)
- [ ] Create item form
  - [ ] Name, description, price
  - [ ] Image upload with preview
  - [ ] Food type selector (if non-veg restaurant)
  - [ ] Allergen input (multi-select or tags)
  - [ ] Availability toggle
- [ ] Edit item form
- [ ] Delete item confirmation
- [ ] Drag-and-drop reordering
- [ ] Quick availability toggle (checkbox)

### Dashboard Home
- [ ] Restaurant info card
- [ ] Quick stats (category count, item count)
- [ ] QR code download button

---

## Phase 10: Frontend - Public Menu Viewer

### Menu Display
- [ ] Restaurant header (logo, name)
- [ ] Search bar
- [ ] Filter buttons
  - [ ] Food type filters (veg/non-veg/egg) - only if non-veg restaurant
  - [ ] Allergen filters (optional)
- [ ] Category sections
  - [ ] Category name and description
  - [ ] Menu items grid/list
- [ ] Menu item card
  - [ ] Image (if available)
  - [ ] Name, description
  - [ ] Price
  - [ ] Veg/non-veg icon
  - [ ] Allergen badges
  - [ ] "Not available" badge (if not available)
- [ ] Item detail modal/page (click to expand)
- [ ] Responsive design (mobile-first)
- [ ] Loading states
- [ ] Error handling (restaurant not found)

### Search & Filter
- [ ] Implement real-time search
- [ ] Implement filter checkboxes
- [ ] Show filtered results
- [ ] Clear filters button

---

## Phase 11: Image Management

- [ ] Choose storage solution
  - [ ] Cloudinary setup (recommended)
  - [ ] OR local filesystem with static serving
- [ ] Implement image upload in backend
  - [ ] File validation (size, type)
  - [ ] Image optimization/resize
  - [ ] Generate unique filename
- [ ] Implement image upload in frontend
  - [ ] File input with preview
  - [ ] Upload progress indicator
  - [ ] Error handling
- [ ] Image deletion (when item/restaurant deleted)

---

## Phase 12: QR Code Generation

- [ ] Install qrcode library
- [ ] Create QR generation utility
  - [ ] Generate QR with restaurant URL
  - [ ] Save as PNG file
  - [ ] Return URL or file path
- [ ] Integrate with restaurant creation
  - [ ] Auto-generate on create
  - [ ] Store qr_code_url in database
- [ ] Create download endpoint
- [ ] Test QR codes (scan with phone)

---

## Phase 13: Caching & Performance

- [ ] Implement caching strategy
  - [ ] In-memory cache (cachetools or simple dict)
  - [ ] Cache menu data by slug
  - [ ] TTL: 5-10 minutes
- [ ] Cache invalidation
  - [ ] Clear on category create/update/delete
  - [ ] Clear on menu item create/update/delete
- [ ] Add database indexes (already in Phase 2)
- [ ] Optimize queries (select specific fields, joins)
- [ ] Test performance with sample data

---

## Phase 14: Testing

### Backend Testing
- [ ] Test authentication endpoints
- [ ] Test restaurant CRUD
- [ ] Test category CRUD
- [ ] Test menu item CRUD
- [ ] Test public menu endpoint
- [ ] Test search and filters
- [ ] Test authorization (role-based access)
- [ ] Test file upload
- [ ] Test QR generation

### Frontend Testing
- [ ] Test login flow
- [ ] Test restaurant management (super admin)
- [ ] Test category management
- [ ] Test menu item management
- [ ] Test public menu viewing
- [ ] Test search and filters
- [ ] Test responsive design (mobile/tablet/desktop)
- [ ] Test image upload
- [ ] Cross-browser testing

### Integration Testing
- [ ] End-to-end user flows
  - [ ] Super admin creates restaurant
  - [ ] Restaurant admin adds menu
  - [ ] Customer views menu
- [ ] Test with realistic data

---

## Phase 15: Documentation

- [ ] API documentation (FastAPI auto-docs)
- [ ] Setup instructions (README.md)
  - [ ] Backend setup
  - [ ] Frontend setup
  - [ ] Database setup
  - [ ] Environment variables
- [ ] Deployment guide
  - [ ] Railway.app deployment
  - [ ] Render.com deployment
  - [ ] Environment configuration
- [ ] User manual
  - [ ] Super admin guide
  - [ ] Restaurant admin guide
- [ ] Code comments (where necessary)

---

## Phase 16: Deployment Preparation

- [ ] Environment configuration
  - [ ] Production environment variables
  - [ ] Database connection string
  - [ ] Secret keys (JWT, etc.)
- [ ] Database migration on production
- [ ] Static file serving (images)
- [ ] CORS configuration
- [ ] Security headers
- [ ] Rate limiting (optional)
- [ ] Logging setup
- [ ] Error monitoring (optional: Sentry)

### Deployment
- [ ] Deploy backend to Railway/Render
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Configure custom domain
- [ ] Set up SSL certificate
- [ ] Test production deployment
- [ ] Create initial super admin user

---

## Phase 17: Final Testing & Launch

- [ ] Full system test on production
- [ ] Load testing (optional)
- [ ] Security audit
- [ ] Create demo restaurant
- [ ] Test QR code scanning
- [ ] Backup database
- [ ] Launch!

---

## Post-Launch Maintenance

- [ ] Monitor error logs
- [ ] Database backups
- [ ] Performance monitoring
- [ ] Security updates
- [ ] User support

---

## Optional Enhancements (Future)

- [ ] Multi-language support
- [ ] Menu PDF export
- [ ] Bulk import (CSV/Excel)
- [ ] Analytics dashboard
- [ ] Custom themes per restaurant
- [ ] Daily specials
- [ ] Nutritional information
- [ ] Combo meals
