# Restaurant Menu QR System - Project Specification

## Project Overview
A multi-tenant restaurant menu system where restaurants can manage their digital menus and generate QR codes for customers to scan and view menus. No ordering functionality - pure menu viewing experience.

## Core Features

### 1. Multi-Restaurant Support
- Multiple restaurants can use the same platform
- Each restaurant gets unique slug/subdomain
- Isolated data per restaurant

### 2. Restaurant Types
- **Veg Restaurant**: All items default to veg, no food type filter shown
- **Non-Veg Restaurant**: Items can be veg/non-veg/egg, filter shown to customers

### 3. User Roles
- **Super Admin**: Can create restaurants and restaurant admins
- **Restaurant Admin**: Can manage only their restaurant's menu

### 4. Menu Management
- Categories (sections like Appetizers, Main Course, Desserts)
- Menu Items with:
  - Name, description, price
  - Images
  - Food type (veg/non-veg/egg)
  - Allergen information
  - Availability status
  - Display ordering

### 5. Customer Features
- View menu via QR code scan
- Search menu items
- Filter by food type (if non-veg restaurant)
- Filter by allergens
- Mobile-responsive design

### 6. QR Code Generation
- Auto-generate QR code on restaurant creation
- QR points to: `domain.com/{slug}` or `{slug}.domain.com`
- Downloadable by restaurant admin

## Technical Architecture

### Backend: FastAPI
- REST API
- JWT authentication
- PostgreSQL database
- SQLAlchemy ORM
- Alembic migrations
- Image upload handling
- In-memory caching for performance

### Frontend: React
- Single Page Application (SPA)
- Admin Dashboard
- Public Menu Viewer
- Responsive design (mobile-first)
- Modern UI components

### Database: PostgreSQL
- Relational database
- Proper foreign keys and indexes
- ACID compliance

## Database Schema

### Tables

#### restaurants
```
id (UUID, primary key)
name (varchar, not null)
slug (varchar, unique, indexed, not null)
logo_url (varchar, nullable)
restaurant_type (enum: 'veg', 'non-veg', not null)
qr_code_url (varchar, nullable)
is_active (boolean, default true)
created_at (timestamp)
updated_at (timestamp)
```

#### users
```
id (UUID, primary key)
email (varchar, unique, indexed, not null)
password_hash (varchar, not null)
role (enum: 'super_admin', 'restaurant_admin', not null)
restaurant_id (UUID, foreign key to restaurants, nullable)
created_at (timestamp)
```

#### categories
```
id (integer, primary key)
restaurant_id (UUID, foreign key to restaurants, indexed, not null)
name (varchar, not null)
description (text, nullable)
display_order (integer, not null)
is_active (boolean, default true)
created_at (timestamp)
updated_at (timestamp)
```

#### menu_items
```
id (integer, primary key)
category_id (integer, foreign key to categories, indexed, not null)
name (varchar, not null)
description (text, nullable)
price (decimal(10,2), not null)
image_url (varchar, nullable)
food_type (enum: 'veg', 'non-veg', 'egg', not null)
allergens (text, nullable) # JSON array stored as text
is_available (boolean, default true)
display_order (integer, not null)
created_at (timestamp)
updated_at (timestamp)
```

### Indexes
- restaurants: slug
- users: email, restaurant_id
- categories: restaurant_id, display_order
- menu_items: category_id, display_order

### Relationships
- User -> Restaurant (many-to-one)
- Category -> Restaurant (many-to-one)
- MenuItem -> Category (many-to-one)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (super admin only)
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info

### Restaurants (Protected)
- `GET /api/restaurants` - List all restaurants (super admin)
- `POST /api/restaurants` - Create restaurant (super admin)
- `GET /api/restaurants/{id}` - Get restaurant details
- `PUT /api/restaurants/{id}` - Update restaurant
- `DELETE /api/restaurants/{id}` - Soft delete restaurant
- `POST /api/restaurants/{id}/generate-qr` - Generate QR code
- `GET /api/restaurants/{id}/qr-download` - Download QR code image

### Categories (Protected)
- `GET /api/restaurants/{restaurant_id}/categories` - List categories
- `POST /api/restaurants/{restaurant_id}/categories` - Create category
- `GET /api/categories/{id}` - Get category details
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category
- `PUT /api/categories/reorder` - Reorder categories (bulk)

### Menu Items (Protected)
- `GET /api/categories/{category_id}/items` - List items in category
- `POST /api/categories/{category_id}/items` - Create menu item
- `GET /api/items/{id}` - Get item details
- `PUT /api/items/{id}` - Update menu item
- `DELETE /api/items/{id}` - Delete menu item
- `PUT /api/items/reorder` - Reorder items (bulk)
- `POST /api/items/{id}/upload-image` - Upload item image
- `PATCH /api/items/{id}/availability` - Toggle availability

### Public Menu (No Auth)
- `GET /api/menu/{slug}` - Get full menu with categories and items
- `GET /api/menu/{slug}/search?q={query}` - Search menu items
- `GET /api/menu/{slug}/categories/{category_id}` - Get category with items

## User Flows

### Super Admin Flow
1. Login to admin dashboard
2. Create new restaurant (name, slug, type, logo)
3. System auto-generates QR code
4. Create restaurant admin user with credentials
5. Send credentials to restaurant owner

### Restaurant Admin Flow
1. Login with credentials
2. View dashboard with restaurant info
3. Create categories (Starters, Main Course, etc.)
4. Add menu items to categories
5. Upload item images
6. Set prices and descriptions
7. Mark food type (veg/non-veg/egg)
8. Add allergen information if needed
9. Reorder categories/items as desired
10. Toggle item availability (for out of stock)
11. Download QR code for printing

### Customer Flow
1. Scan QR code at restaurant table
2. Browser opens: `domain.com/{restaurant-slug}`
3. See restaurant name and logo
4. View menu organized by categories
5. Use search to find specific items
6. Apply filters (food type, allergens)
7. Click item to see full details/image
8. Browse freely, no login required

## Non-Functional Requirements

### Performance
- Menu page load: < 2 seconds
- API response time: < 200ms for cached data
- Support concurrent users: 1000+ simultaneous views
- Image optimization for fast loading

### Security
- JWT token authentication
- Password hashing (bcrypt)
- SQL injection prevention (ORM)
- XSS prevention
- CORS configuration
- Input validation (Pydantic)
- File upload validation (size, type)

### Scalability
- Caching layer for frequent reads
- Database indexing for fast queries
- Stateless API (horizontal scaling possible)
- CDN-ready for images

### Usability
- Mobile-first responsive design
- Intuitive admin interface
- Fast menu browsing
- Clear visual indicators (veg/non-veg icons)

## Image Management
- Storage: Cloudinary or local filesystem
- Supported formats: JPG, PNG, WEBP
- Max size: 5MB per image
- Auto-resize/optimize on upload
- Unique filenames to prevent conflicts

## QR Code Generation
- Library: `qrcode` (Python)
- Format: PNG
- Size: 512x512 pixels
- Error correction: Medium
- Contains URL: `https://domain.com/{slug}`

## Development Stack

### Backend
- Python 3.10+
- FastAPI 0.100+
- SQLAlchemy 2.0+
- Alembic (migrations)
- Pydantic (validation)
- python-jose (JWT)
- passlib (password hashing)
- python-multipart (file uploads)
- qrcode (QR generation)
- uvicorn (ASGI server)

### Frontend
- React 18+
- React Router (routing)
- Axios (API calls)
- Tailwind CSS or Material-UI (styling)
- React Query (state management)
- React Hook Form (form handling)

### Database
- PostgreSQL 14+

### Development Tools
- Docker & Docker Compose
- Alembic (migrations)
- pytest (testing)
- black (code formatting)
- flake8 (linting)

## Deployment Options

### Low Cost Options
- **Railway.app**: Free tier → $5-10/month
- **Render.com**: Free PostgreSQL + Web Service
- **Digital Ocean**: $6/month droplet

### Production Ready
- Railway Pro or Render
- PostgreSQL managed instance
- Cloudinary for images
- Cloudflare CDN (optional)

## Future Enhancements (Not in MVP)
- Multi-language support
- Daily specials/time-based menu
- Nutritional information
- Combo/meal deals
- Menu themes/customization
- Analytics dashboard
- Bulk import via CSV/Excel
- Menu PDF export
- WhatsApp integration for updates

## Success Metrics
- Restaurant onboarding time: < 30 minutes
- Menu page load time: < 2 seconds
- Zero downtime deployment
- Support 100+ restaurants on single instance
- Customer satisfaction with menu browsing

## Project Timeline Estimate
- Backend API: Core functionality
- Frontend Admin: Full dashboard
- Frontend Public: Menu viewer
- Testing & Bug Fixes: Thorough testing
- Documentation: Complete setup guides
- Deployment Setup: Ready to deploy

**Note**: No specific timeline - build complete, deploy once, maintain minimally.
