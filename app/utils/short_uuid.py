"""
Short UUID Generator
Generates short, alphanumeric unique identifiers
"""
import uuid


# Base62 alphabet (alphanumeric only - no special characters)
BASE62_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"


def base62_encode(num: int) -> str:
    """
    Encode a number to base62 string.

    Args:
        num: Integer to encode

    Returns:
        Base62 encoded string
    """
    if num == 0:
        return BASE62_ALPHABET[0]

    result = []
    while num:
        num, remainder = divmod(num, 62)
        result.append(BASE62_ALPHABET[remainder])

    return ''.join(reversed(result))


def generate_short_uuid() -> str:
    """
    Generate a short UUID (22 characters) using base62 encoding.
    Only uses alphanumeric characters (0-9, A-Z, a-z).

    Returns:
        str: A short, alphanumeric unique identifier (22 characters)

    Examples:
        >>> id1 = generate_short_uuid()
        >>> len(id1)
        22
        >>> id2 = generate_short_uuid()
        >>> id1 != id2
        True
    """
    # Generate a UUID4
    uid = uuid.uuid4()

    # Convert UUID to integer
    uid_int = uid.int

    # Encode to base62
    short_id = base62_encode(uid_int)

    # Pad to 22 characters for consistency
    short_id = short_id.zfill(22)

    return short_id


def is_valid_short_uuid(short_id: str) -> bool:
    """
    Validate if a string is a valid short UUID.

    Args:
        short_id: The short UUID to validate

    Returns:
        bool: True if valid, False otherwise
    """
    if not isinstance(short_id, str):
        return False

    if len(short_id) != 22:
        return False

    # Check if it contains only valid base62 characters
    valid_chars = set(BASE62_ALPHABET)
    return all(c in valid_chars for c in short_id)
