# SkanMenu - The Menu, Sorted

A multi-tenant digital restaurant menu management system with QR code generation. Restaurants can manage their digital menus and customers can view them by scanning QR codes.

**Domain:** skanmenu.com

## Features

- Multi-restaurant support with unique slugs
- Restaurant type-based filtering (veg/non-veg)
- Category and menu item management
- Image upload for menu items
- QR code generation
- Search and filter functionality
- Role-based access control (Super Admin, Restaurant Admin)
- RESTful API with FastAPI
- PostgreSQL database

## Tech Stack

**Backend:**
- FastAPI
- PostgreSQL
- SQLAlchemy ORM
- Alembic (migrations)
- JWT Authentication
- Python 3.10+

**Frontend:** (Coming soon)
- React
- Tailwind CSS / Material-UI

## Project Structure

```
restaurant-menu/
├── app/
│   ├── api/
│   │   └── endpoints/      # API route handlers
│   ├── core/               # Core configurations
│   │   ├── config.py       # Settings
│   │   ├── database.py     # Database connection
│   │   └── security.py     # Auth utilities
│   ├── models/             # SQLAlchemy models
│   ├── schemas/            # Pydantic schemas
│   ├── utils/              # Utility functions
│   └── main.py             # FastAPI app
├── alembic/                # Database migrations
├── media/                  # Uploaded images
├── qr_codes/               # Generated QR codes
├── requirements.txt
└── .env                    # Environment variables
```

## Setup Instructions

### Prerequisites

- Python 3.10 or higher
- PostgreSQL database (running independently)
- Virtual environment (recommended)

### Installation

1. **Clone the repository** (or navigate to project directory):
   ```bash
   cd restaurant-menu
   ```

2. **Activate virtual environment**:
   ```bash
   source venv/bin/activate  # On Linux/Mac
   # or
   venv\Scripts\activate  # On Windows
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and update:
   ```
   DATABASE_URL=postgresql://username:password@host:port/database_name
   SECRET_KEY=your-secret-key-change-this
   BASE_URL=http://localhost:8000
   ```

5. **Create database** (if not exists):
   ```bash
   # Connect to your PostgreSQL server and create database
   createdb restaurant_menu
   ```

6. **Run database migrations**:
   ```bash
   alembic upgrade head
   ```

7. **Create necessary directories**:
   ```bash
   mkdir -p media qr_codes
   ```

8. **Run the application**:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

9. **Access the API**:
   - API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

## Database Migrations

### Create a new migration:
```bash
alembic revision --autogenerate -m "description of changes"
```

### Apply migrations:
```bash
alembic upgrade head
```

### Rollback migration:
```bash
alembic downgrade -1
```

### View migration history:
```bash
alembic history
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (super admin only)
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info

### Restaurants (Protected)
- `GET /api/restaurants` - List all restaurants
- `POST /api/restaurants` - Create restaurant
- `GET /api/restaurants/{id}` - Get restaurant details
- `PUT /api/restaurants/{id}` - Update restaurant
- `DELETE /api/restaurants/{id}` - Delete restaurant
- `POST /api/restaurants/{id}/generate-qr` - Generate QR code

### Categories (Protected)
- `GET /api/restaurants/{restaurant_id}/categories` - List categories
- `POST /api/restaurants/{restaurant_id}/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Menu Items (Protected)
- `GET /api/categories/{category_id}/items` - List items
- `POST /api/categories/{category_id}/items` - Create item
- `PUT /api/items/{id}` - Update item
- `DELETE /api/items/{id}` - Delete item
- `POST /api/items/{id}/upload-image` - Upload item image

### Public Menu (No Auth)
- `GET /api/menu/{slug}` - Get full menu
- `GET /api/menu/{slug}/search?q={query}` - Search menu items

## Development

### Code Structure Guidelines
- Models in `app/models/` - Database models
- Schemas in `app/schemas/` - Request/response validation
- API routes in `app/api/endpoints/` - Route handlers
- Core logic in `app/core/` - Config, database, security
- Utilities in `app/utils/` - Helper functions

### Running in Development Mode
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The `--reload` flag enables auto-reload on code changes.

## Deployment

### Digital Ocean Droplet ($6/month recommended)

1. **Prepare the server**:
   ```bash
   sudo apt update
   sudo apt install python3-pip python3-venv nginx
   ```

2. **Clone and setup application**:
   ```bash
   cd /var/www
   git clone <your-repo>
   cd restaurant-menu
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

4. **Run with Gunicorn**:
   ```bash
   pip install gunicorn
   gunicorn app.main:app -w 2 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
   ```

5. **Setup Nginx** as reverse proxy (see deployment docs)

6. **Setup systemd service** for auto-start

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `SECRET_KEY` | JWT secret key | Required |
| `ALGORITHM` | JWT algorithm | HS256 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry time | 10080 (7 days) |
| `DEBUG` | Debug mode | False |
| `ALLOWED_ORIGINS` | CORS allowed origins | http://localhost:3000 |
| `MEDIA_DIR` | Image upload directory | ./media |
| `QR_CODE_DIR` | QR code directory | ./qr_codes |
| `BASE_URL` | Application base URL | http://localhost:8000 |

## Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

## Contributing

1. Follow PEP 8 style guide
2. Write docstrings for functions
3. Create migrations for model changes
4. Test API endpoints before committing

## License

Proprietary - All rights reserved

## Support

For issues and questions, please create an issue in the repository.

## Roadmap

- [x] Project setup and structure
- [ ] Database models
- [ ] Authentication system
- [ ] Restaurant management API
- [ ] Category management API
- [ ] Menu item management API
- [ ] Image upload functionality
- [ ] QR code generation
- [ ] Public menu API
- [ ] Search and filters
- [ ] React frontend
- [ ] Admin dashboard
- [ ] Public menu viewer
- [ ] Deployment setup

## Authors

- Your Name

---

**SkanMenu** - The Menu, Sorted
Built with FastAPI, React, and PostgreSQL
Visit us at: skanmenu.com
