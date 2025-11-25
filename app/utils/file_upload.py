import os
import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException, status
from PIL import Image
from app.core.config import settings


def validate_image_file(file: UploadFile) -> None:
    """
    Validate uploaded image file.

    Args:
        file: Uploaded file

    Raises:
        HTTPException: If file is invalid
    """
    # Check file type
    if file.content_type not in settings.allowed_image_types_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(settings.allowed_image_types_list)}"
        )

    # Check file size (read first to get size)
    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Reset to beginning

    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE / 1024 / 1024}MB"
        )


def save_image(file: UploadFile, subfolder: str = "menu_items") -> str:
    """
    Save uploaded image file.

    Args:
        file: Uploaded file
        subfolder: Subfolder within media directory

    Returns:
        Relative URL path to saved image

    Raises:
        HTTPException: If save fails
    """
    try:
        # Validate file
        validate_image_file(file)

        # Generate unique filename
        file_extension = Path(file.filename).suffix.lower()
        unique_filename = f"{uuid.uuid4()}{file_extension}"

        # Create subfolder path
        upload_dir = Path(settings.MEDIA_DIR) / subfolder
        upload_dir.mkdir(parents=True, exist_ok=True)

        # Full file path
        file_path = upload_dir / unique_filename

        # Save file
        with open(file_path, "wb") as buffer:
            content = file.file.read()
            buffer.write(content)

        # Optional: Resize/optimize image
        try:
            img = Image.open(file_path)
            # Resize if too large (max 1920x1920)
            max_size = (1920, 1920)
            img.thumbnail(max_size, Image.Resampling.LANCZOS)
            img.save(file_path, optimize=True, quality=85)
        except Exception as e:
            print(f"Warning: Could not optimize image: {e}")

        # Return relative URL
        return f"/media/{subfolder}/{unique_filename}"

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save image: {str(e)}"
        )


def delete_image(image_url: str) -> None:
    """
    Delete image file from filesystem.

    Args:
        image_url: Relative URL path to image (e.g., /media/menu_items/xxx.jpg)
    """
    try:
        if not image_url or not image_url.startswith("/media/"):
            return

        # Convert URL to file path
        relative_path = image_url.replace("/media/", "")
        file_path = Path(settings.MEDIA_DIR) / relative_path

        # Delete file if exists
        if file_path.exists():
            file_path.unlink()
    except Exception as e:
        print(f"Warning: Could not delete image {image_url}: {e}")
