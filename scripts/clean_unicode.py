import sys
import unicodedata
from pathlib import Path
import subprocess

SUSPICIOUS = {
    0x200B,  # Zero-width space
    0x200C,  # Zero-width non-joiner
    0x200D,  # Zero-width joiner
    0x200E,  # Left-to-right mark
    0x200F,  # Right-to-left mark
    0x202A,  # Left-to-right embedding
    0x202B,  # Right-to-left embedding
    0x202C,  # Pop directional formatting
    0x202D,  # Left-to-right override
    0x202E,  # Right-to-left override
    0x2060,  # Word joiner
    0xFEFF,  # BOM / zero-width no-break space
    0x00AD,  # Soft hyphen
    0x00A0,  # Non-breaking space
}

for filename in sys.argv[1:]:
    path = Path(filename)

    try:
        original = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue

    cleaned = "".join(
        char for char in original
        if ord(char) not in SUSPICIOUS
    )

    if cleaned != original:
        path.write_text(cleaned, encoding="utf-8")
        print(f"Cleaned: {filename}")

    subprocess.run(
        ["git", "add", "--", filename],
        check=True
    )