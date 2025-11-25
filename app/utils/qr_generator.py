"""
QR Code generation utility for restaurant menus
Generates QR codes in-memory without file storage
"""
import qrcode
from io import BytesIO
from app.core.config import settings


def generate_menu_qr_code(restaurant_id: str, restaurant_slug: str) -> BytesIO:
    """
    Generate QR code for restaurant public menu in memory.

    Args:
        restaurant_id: Restaurant UUID
        restaurant_slug: Restaurant slug for URL

    Returns:
        BytesIO: QR code image as bytes buffer (1024x1024 PNG)

    The QR code will point to: /:restaurantSlug/:restaurantId/menu
    Size: 1024x1024 pixels
    High error correction level
    """
    # Construct the public menu URL
    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')

    # Ensure URL has protocol
    if not frontend_url.startswith(('http://', 'https://')):
        frontend_url = f"https://{frontend_url}"

    menu_url = f"{frontend_url}/{restaurant_slug}/{restaurant_id}/menu"

    # Create QR code instance with high error correction
    qr = qrcode.QRCode(
        version=None,  # Auto-detect version based on data
        error_correction=qrcode.constants.ERROR_CORRECT_H,  # High error correction (~30% damage tolerance)
        box_size=10,
        border=4,
    )

    # Add data to QR code
    qr.add_data(menu_url)
    qr.make(fit=True)

    # Create QR code image
    img = qr.make_image(fill_color="black", back_color="white")

    # Resize to exact 1024x1024 pixels
    img = img.resize((1024, 1024))

    # Save to BytesIO buffer instead of file
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)  # Reset buffer position to beginning

    return buffer
