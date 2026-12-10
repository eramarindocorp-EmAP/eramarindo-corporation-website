#!/usr/bin/env python3
"""Repository-local quality gate for the Eramarindo IT Department page.

Uses only Python's standard library so GitHub Actions needs no third-party package.
"""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

PAGE = Path("departments/information-technology/index.html")
LANGUAGE_ASSET = Path("assets/emap-language-switcher.js")
THEME_ASSET = Path("assets/emap-theme-manager.js")
THEME_CSS = Path("assets/emap-global-theme.css")
LOGO_ASSET = Path("assets/emap-official-logo.jpg")

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.anchors = []
        self.images_without_alt = []
        self.download_attributes = []
        self.sections = []
        self.local_scripts = []
        self.local_styles = []
        self.html_lang = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.html_lang = a.get("lang")
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "a" and (a.get("href") or "").startswith("#"):
            self.anchors.append(a["href"][1:])
        if tag == "img" and not a.get("alt", "").strip():
            self.images_without_alt.append(a.get("src", "(missing src)"))
        if "download" in a:
            self.download_attributes.append(a.get("href", "(no href)"))
        if tag == "section" and a.get("id"):
            self.sections.append(a["id"])
        if tag == "script" and a.get("src", "").startswith("/eramarindo-corporation-website/"):
            self.local_scripts.append(a["src"])
        if tag == "link" and "stylesheet" in (a.get("rel") or "").lower():
            href = a.get("href", "")
            if href.startswith("/eramarindo-corporation-website/"):
                self.local_styles.append(href)

def fail(message):
    print("FAIL:", message)
    return False

def main():
    errors = []
    if not PAGE.exists():
        errors.append("IT Department page is missing")
        print("\n".join("FAIL: " + e for e in errors))
        return 1

    html = PAGE.read_text(encoding="utf-8")
    parser = PageParser()
    parser.feed(html)
    parser.close()

    duplicates = sorted({item for item in parser.ids if parser.ids.count(item) > 1})
    if duplicates:
        errors.append("Duplicate HTML id values: " + ", ".join(duplicates))
    missing = sorted(set(parser.anchors) - set(parser.ids))
    if missing:
        errors.append("In-page navigation targets missing: " + ", ".join(missing))
    if parser.html_lang != "id":
        errors.append("HTML source language must be id")
    if parser.images_without_alt:
        errors.append("Images missing alt text: " + ", ".join(parser.images_without_alt))
    if parser.download_attributes:
        errors.append("Download attributes are not allowed: " + ", ".join(parser.download_attributes))

    required_sections = [
        "overview", "organization", "matrix", "sop", "equipment", "resources",
        "facilities", "finance", "roadmap", "kpi", "trinity", "governance",
        "service-catalog", "detailed-sop", "security", "risk", "raci",
        "implementation", "policy-register", "asset-data-register", "continuity",
        "procurement", "templates", "financial-model", "financial-model-detailed",
        "kpi-dictionary", "architecture", "workforce-detail", "technical-specs",
        "metrics-detail", "api-security"
    ]
    missing_sections = sorted(set(required_sections) - set(parser.sections))
    if missing_sections:
        errors.append("Required sections missing: " + ", ".join(missing_sections))

    for label, path in [
        ("language switcher", LANGUAGE_ASSET),
        ("global theme manager", THEME_ASSET),
        ("global theme stylesheet", THEME_CSS),
        ("official logo", LOGO_ASSET),
    ]:
        if not path.exists():
            errors.append(label + " asset missing: " + str(path))

    language_js = LANGUAGE_ASSET.read_text(encoding="utf-8") if LANGUAGE_ASSET.exists() else ""
    match = re.search(r"LANGUAGE_CODES\s*=\s*\[(.*?)\]", language_js, re.S)
    codes = re.findall(r'"([^"]+)"', match.group(1)) if match else []
    if len(codes) != 13 or len(set(codes)) != 13:
        errors.append("Global language switcher must define 13 unique language codes")
    if not {"id", "en", "ar", "iw"}.issubset(set(codes)):
        errors.append("Language switcher must include Indonesian, English, Arabic and Hebrew (iw)")
    rtl_match = re.search(r"RTL_LANGUAGES\s*=\s*\[(.*?)\]", language_js, re.S)
    rtl_codes = re.findall(r'"([^"]+)"', rtl_match.group(1)) if rtl_match else []
    if not {"ar", "iw"}.issubset(set(rtl_codes)):
        errors.append("RTL language mapping must include Arabic and Hebrew (iw)")

    for sop_number in range(1, 11):
        if f"SOP-IT-{sop_number:02d}" not in html:
            errors.append(f"Detailed SOP-IT-{sop_number:02d} is missing")

    for required in [
        "emap-language-switcher.js",
        "Tidak tersedia fasilitas pengunduhan dokumen",
        "DAY MODE",
        "NIGHT MODE",
    ]:
        # Theme labels are rendered by the global theme manager, so check the
        # relevant source asset for those two strings.
        source = (THEME_ASSET.read_text(encoding="utf-8")
                  if required in {"DAY MODE", "NIGHT MODE"} and THEME_ASSET.exists()
                  else html)
        if required not in source:
            errors.append("Required feature marker missing: " + required)

    if errors:
        for error in errors:
            fail(error)
        return 1

    print("PASS: IT Department page structure and anchors")
    print(f"PASS: {len(parser.sections)} content sections")
    print(f"PASS: {len(codes)} language codes including Arabic/Hebrew RTL")
    print("PASS: ten detailed SOP identifiers")
    print("PASS: global theme and language assets + official logo")
    print("PASS: no download attributes")
    print("PASS: no duplicate IDs or missing in-page anchors")
    return 0

if __name__ == "__main__":
    sys.exit(main())
