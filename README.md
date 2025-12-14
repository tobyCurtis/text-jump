# Text Jump

**Text Jump** is a minimal Chrome extension that lets you place a single text “marker” on any page and instantly jump back to it using keyboard shortcuts.

It’s designed specifically to work well on long, dynamic pages (like ChatGPT conversations) where normal scroll-position or bookmark extensions fail.

---

## Why This Exists

When I'm learning something on ChatGPT, I often read through a long response, but have follow up questions as I'm reading. So I end up:
- scrolling down to ask a question
- losing my place
- spend time scrolling back to find where I was

Text Jump solves that with a fast, muscle-memory workflow.

---

## What It Does

- Highlight any text on a page
- Save that text as a **marker for the current URL**
- Jump back to that exact spot later using a hotkey
- One marker per page


---

## Default Keyboard Shortcuts (macOS)

| Action | Shortcut |
|------|---------|
| Save highlighted text as marker | **⇧⌘W** |
| Jump to saved marker | **⇧⌘E** |

> You can change these anytime at  
> `chrome://extensions/shortcuts`

Windows / Linux users will see equivalent `Alt+Shift` defaults.

---

## Installation (Developer Mode)

I don't want to bother packaging this and publishing it, so I'll just keep loading it unpacked for now.

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the extension folder
6. (Optional) Adjust shortcuts at `chrome://extensions/shortcuts`

---

## How It Works

- Saves a **normalized snippet of highlighted text** (not scroll position)
- Associates it 1:1 with the page URL
- On jump:
  - walks the page’s text nodes
  - finds the matching text
  - scrolls it into view
  - briefly highlights it for confirmation

This approach works reliably on SPAs and virtualized content (including ChatGPT).

> It still gets bungled up on code blocks, so it's best to use it on section titles or something like that.

---

## Possible Future Enhancements

- Multiple markers per page
- Fuzzy matching fallback
- Marker anchored to message blocks instead of raw text