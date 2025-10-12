#!/usr/bin/env python3
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# Files/directories to target
HTML_FILES = [ROOT / "index.html", ROOT / "booking.html"]
JS_DIRS = [ROOT / "_next" / "static" / "chunks"]

# Compiled regex patterns
re_25_years_case_insensitive = re.compile(r"25\+\s*years", re.IGNORECASE)
re_25_years_upper = re.compile(r"25\+\s*YEARS")
re_just_25_plus = re.compile(r"25\+")
re_7_years_upper = re.compile(r"7\+\s*YEARS")
re_years_experience_upper = re.compile(r"YEARS\\nEXPERIENCE")

# Nav brand patterns in JS chunks (specific to children:"..." usage)
re_nav_children_brand = re.compile(r'(children:\s*")CC&N\'s Cleaning(")')
# Occasionally single quotes may be used, include this variant too
re_nav_children_brand_single = re.compile(r"(children:\s*\')CC&N\'s Cleaning(\')")

# Index.html brand case fix (SSR already shows Services LLC; ensure lowercase s)
re_index_brand_case = re.compile(r"CC&amp;N&#x27;S Cleaning Services LLC")


def transform_content(content: str, is_js: bool, is_index_html: bool) -> str:
    original = content

    # 1) Years replacements
    # Replace exact '25+ years' (any case) -> '7+ Years'
    content = re_25_years_case_insensitive.sub("7+ Years", content)
    # Replace '25+ YEARS' -> '7+ Years'
    content = re_25_years_upper.sub("7+ Years", content)
    # Replace any bare '25+' -> '7+'
    content = re_just_25_plus.sub("7+", content)
    # Normalize '7+ YEARS' -> '7+ Years'
    content = re_7_years_upper.sub("7+ Years", content)
    # Normalize vertical badge label 'YEARS\nEXPERIENCE' -> 'Years\nExperience'
    content = re_years_experience_upper.sub("Years\\nExperience", content)

    # 2) Brand updates
    if is_js:
        # Update only the nav brand occurrences in JS bundles
        content = re_nav_children_brand.sub(r'\1CC&N\'s Cleaning Services LLC\2', content)
        content = re_nav_children_brand_single.sub(r"\1CC&N\'s Cleaning Services LLC\2", content)

    if is_index_html:
        # Fix SSR brand case (lowercase 's') if present
        content = re_index_brand_case.sub("CC&amp;N&#x27;s Cleaning Services LLC", content)

    return content


def process_file(path: Path) -> bool:
    try:
        text = path.read_text(encoding='utf-8')
    except Exception:
        return False

    is_js = path.suffix == '.js'
    is_index = path.name == 'index.html'

    new_text = transform_content(text, is_js=is_js, is_index_html=is_index)

    if new_text != text:
        # Backup original
        backup = path.with_suffix(path.suffix + '.bak.brandyears')
        try:
            backup.write_text(text, encoding='utf-8')
        except Exception:
            pass
        path.write_text(new_text, encoding='utf-8')
        return True
    return False


def main():
    changed = []

    # HTML files (only those that exist)
    for html in HTML_FILES:
        if html.exists():
            if process_file(html):
                changed.append(str(html.relative_to(ROOT)))

    # JS bundles under _next/static/chunks
    for d in JS_DIRS:
        if d.exists():
            for path in d.rglob('*.js'):
                if process_file(path):
                    changed.append(str(path.relative_to(ROOT)))

    if changed:
        print("Updated files:")
        for c in changed:
            print(" -", c)
    else:
        print("No changes were necessary.")


if __name__ == '__main__':
    main()
