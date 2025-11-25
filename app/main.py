from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
import os

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    version="1.0.0",
    description="SkanMenu - The Menu, Sorted. Digital restaurant menu management system with QR code generation.",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create necessary directories
os.makedirs(settings.MEDIA_DIR, exist_ok=True)
os.makedirs(settings.QR_CODE_DIR, exist_ok=True)

# Mount static files (for serving uploaded images and QR codes)
app.mount("/media", StaticFiles(directory=settings.MEDIA_DIR), name="media")
app.mount("/qr_codes", StaticFiles(directory=settings.QR_CODE_DIR), name="qr_codes")


@app.get("/")
def root():
    """Root endpoint."""
    return {
        "message": "SkanMenu API - The Menu, Sorted",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


# Import and include routers
from app.api.endpoints import auth, restaurants, categories, menu_items, public, users

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(restaurants.router, prefix="/api/restaurants", tags=["Restaurants"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(categories.router, prefix="/api", tags=["Categories"])
app.include_router(menu_items.router, prefix="/api", tags=["Menu Items"])
app.include_router(public.router, prefix="/api/menu", tags=["Public Menu"])
