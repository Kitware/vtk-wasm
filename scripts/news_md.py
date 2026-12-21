"""Read and write docs/src/content/docs/news.md, shared by the news scripts.

After its frontmatter, the page lists entries newest first, grouped under a
heading per month:

    ## December 2026

    ### <entry title>

    __December 20, 2026__

    <entry body>

Scripts add entries with `add_entries`, which rewrites the page in that
layout, so the month headings never need to be edited by hand.
"""

import re
from datetime import datetime
from pathlib import Path

NEWS_PATH = Path(__file__).resolve().parent.parent / "docs" / "src" / "content" / "docs" / "news.md"

_FRONTMATTER_RE = re.compile(r"---\n.*?\n---\n", re.S)
_MONTH_HEADING_RE = re.compile(r"^## .*\n", re.M)
_ENTRY_START_RE = re.compile(r"^(?=### )", re.M)
_DATE_LINE_RE = re.compile(r"^__([A-Z][a-z]+ \d{1,2}, \d{4})__$", re.M)


def entry_date(entry: str) -> datetime:
    """Return the date of a news entry.

    Parameters
    ----------
    entry : str
        Markdown of one entry, starting with its "### " heading.

    Returns
    -------
    datetime
        The date on the entry's "__Month DD, YYYY__" line.

    Raises
    ------
    ValueError
        If the entry has no date line, or the date does not parse.
    """
    match = _DATE_LINE_RE.search(entry)
    if not match:
        raise ValueError(f"News entry has no __Month DD, YYYY__ line: {entry.splitlines()[0]}")
    return datetime.strptime(match.group(1), "%B %d, %Y")


def read_news(path: Path = NEWS_PATH) -> tuple[str, list[str]]:
    """Read the news page.

    Parameters
    ----------
    path : Path
        The news page.

    Returns
    -------
    tuple[str, list[str]]
        The frontmatter block, and the Markdown of each entry in page order.

    Raises
    ------
    ValueError
        If the page has text outside its entries and month headings.
    """
    text = path.read_text(encoding="utf-8")
    frontmatter = _FRONTMATTER_RE.match(text)
    head = frontmatter.group(0) if frontmatter else ""
    body = _MONTH_HEADING_RE.sub("", text[len(head):])
    leading, *entries = _ENTRY_START_RE.split(body)
    if leading.strip():
        raise ValueError(f"{path} has text before its first entry: {leading.strip()[:80]}")
    return head, [entry.strip() for entry in entries]


def write_news(frontmatter: str, entries: list[str], path: Path = NEWS_PATH) -> None:
    """Write the news page, sorting the entries newest first and grouping them by month.

    Parameters
    ----------
    frontmatter : str
        The frontmatter block, written first.
    entries : list[str]
        Markdown of each entry. Entries with the same date keep their order.
    path : Path
        The news page.
    """
    blocks = []
    month = None
    for entry in sorted(entries, key=entry_date, reverse=True):
        entry_month = entry_date(entry).strftime("%B %Y")
        if entry_month != month:
            blocks.append(f"## {entry_month}")
            month = entry_month
        blocks.append(entry)
    path.write_text(frontmatter + "\n" + "\n\n".join(blocks) + "\n", encoding="utf-8")


def add_entries(new_entries: list[str], path: Path = NEWS_PATH) -> None:
    """Add entries to the news page, each in its month, above older entries of the same date.

    Parameters
    ----------
    new_entries : list[str]
        Markdown of each new entry, starting with its "### " heading.
    path : Path
        The news page.
    """
    frontmatter, entries = read_news(path)
    write_news(frontmatter, [entry.strip() for entry in new_entries] + entries, path)
