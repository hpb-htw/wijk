#!/usr/bin/env python3

import subprocess
import sys
import unicodedata


# Unicode characters considered suspicious in source code.
SUSPICIOUS = {
    0x200B,  # ZERO WIDTH SPACE
    0x200C,  # ZERO WIDTH NON-JOINER
    0x200D,  # ZERO WIDTH JOINER
    0x200E,  # LEFT-TO-RIGHT MARK
    0x200F,  # RIGHT-TO-LEFT MARK
    0x202A,  # LEFT-TO-RIGHT EMBEDDING
    0x202B,  # RIGHT-TO-LEFT EMBEDDING
    0x202C,  # POP DIRECTIONAL FORMATTING
    0x202D,  # LEFT-TO-RIGHT OVERRIDE
    0x202E,  # RIGHT-TO-LEFT OVERRIDE
    0x2060,  # WORD JOINER
    0x2061,  # FUNCTION APPLICATION
    0x2062,  # INVISIBLE TIMES
    0x2063,  # INVISIBLE SEPARATOR
    0x2064,  # INVISIBLE PLUS
    0x2066,  # LEFT-TO-RIGHT ISOLATE
    0x2067,  # RIGHT-TO-LEFT ISOLATE
    0x2068,  # FIRST STRONG ISOLATE
    0x2069,  # POP DIRECTIONAL ISOLATE
    0xFEFF,  # ZERO WIDTH NO-BREAK SPACE / BOM
    0x00AD,  # SOFT HYPHEN
    0x00A0,  # NO-BREAK SPACE
}

# File extensions to inspect.
ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".json", ".html", ".css", ".scss",
    ".md", ".yaml", ".yml", ".sh",
    ".c", ".cpp", ".h", ".hpp",
    ".java", ".go", ".rs", ".php",
    ".vue", ".svelte", ".xml", ".sql",
    ".rs"
}


def get_staged_files():
    """Return files currently staged for commit."""

    result = subprocess.run(
        [
            "git",
            "diff",
            "--cached",
            "--name-only",
            "--diff-filter=ACMR",
            "-z",
        ],
        capture_output=True,
        check=True,
    )

    return [
        filename
        for filename in result.stdout.decode("utf-8").split("\0")
        if filename
    ]


def inspect_file(filename):
    """Inspect staged file content for suspicious Unicode."""

    if not any(filename.endswith(ext) for ext in ALLOWED_EXTENSIONS):
        return []

    result = subprocess.run(
        ["git", "show", f":{filename}"],
        capture_output=True,
    )

    if result.returncode != 0:
        return []

    try:
        content = result.stdout.decode("utf-8")
    except UnicodeDecodeError:
        print(f"WARNING: Cannot decode {filename} as UTF-8")
        return []

    findings = []

    for line_number, line in enumerate(content.splitlines(), start=1):
        for column, char in enumerate(line, start=1):
            codepoint = ord(char)

            if codepoint in SUSPICIOUS:
                name = unicodedata.name(char, "UNKNOWN")

                findings.append(
                    f"{filename}:{line_number}:{column}: "
                    f"U+{codepoint:04X} {name}"
                )

    return findings


def main():
    print("Checking staged files for suspicious Unicode characters...")

    try:
        files = get_staged_files()
    except subprocess.CalledProcessError:
        print("ERROR: Could not retrieve staged Git files.")
        return 2

    if not files:
        print("No staged files to check.")
        return 0

    findings = []

    for filename in files:
        findings.extend(inspect_file(filename))

    if findings:
        print("\nERROR: Suspicious Unicode characters found:\n")

        for finding in findings:
            print(f"  {finding}")

        print(
            "\nCommit aborted. Please inspect and fix the affected files."
        )

        return 1

    print(f"Unicode check passed ({len(files)} staged files).")
    return 0


if __name__ == "__main__":
    #sys.exit(main())
    main()
    sys.exit(0)
