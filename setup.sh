#!/bin/bash

# Restaurant Menu System - Setup Script

echo "=========================================="
echo "Restaurant Menu System - Setup"
echo "=========================================="
echo ""

# Check if virtual environment is activated
if [[ "$VIRTUAL_ENV" == "" ]]; then
    echo "⚠️  Virtual environment is not activated!"
    echo "Please activate it first:"
    echo "  source venv/bin/activate"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip install -r requirements.txt

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env file and update DATABASE_URL and SECRET_KEY"
    echo ""
else
    echo "✅ .env file already exists"
fi

# Create necessary directories
echo ""
echo "📁 Creating necessary directories..."
mkdir -p media qr_codes

# Check database connection
echo ""
echo "🔍 Checking database connection..."
python -c "
from app.core.database import engine
try:
    with engine.connect() as conn:
        print('✅ Database connection successful!')
except Exception as e:
    print(f'❌ Database connection failed: {e}')
    print('Please check your DATABASE_URL in .env file')
    exit(1)
"

if [ $? -eq 0 ]; then
    # Run migrations
    echo ""
    echo "🔄 Running database migrations..."
    alembic upgrade head

    echo ""
    echo "=========================================="
    echo "✅ Setup completed successfully!"
    echo "=========================================="
    echo ""
    echo "To start the development server, run:"
    echo "  uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
    echo ""
    echo "API Documentation will be available at:"
    echo "  http://localhost:8000/docs"
    echo ""
fi
