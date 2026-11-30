# ✨🐱 Story Character Tracker

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Aesthetic](https://img.shields.io/badge/Theme-Pink%20%26%20Purple%20Glitter-ff77b7?style=for-the-badge)

A cat-themed, pink-and-purple glittery web application for writers to organize original characters, fanfiction casts, worldbuilding notes, relationships, and chapter-by-chapter character arcs—built with pure HTML, CSS, and JavaScript.

---

## ✨ Features

### 🐾 Multi-Tab Character Cards
Every character card includes dedicated tabs to keep detailed profiles clean and easy to read:
- **✨ Profile:** Signature quote, powers & abilities, appearance, personality traits, and general backstory notes.
- **🧠 Deep Dive:**
  - *Core Plot & Psychology:* Deepest desire/goal, greatest fear, biggest flaw/weakness, and darkest secret.
  - *Worldbuilding & Background:* Faction/house/allegiance, hometown/origin, occupation/title, birthday & zodiac, and moral alignment.
- **🐾 Animals & Companions:** Track multiple animal companions per character with their species, optional name, and appearance details.
- **💖 Love Interest:** Dedicated romance spotlight for love interest names, tropes, dynamics, and linked romantic bonds.
- **🏷️ Pronouns:** Quick pronoun tags and inline editing with common presets.
- **📖 Bonds & Arc:** Relationship tracker (friends, love interests, rivals, family) with character name auto-suggestions, plus a paw-print timeline for logging chapter-by-chapter character development.

### 🎀 Organization & Customization
- **📖 Story / Universe Tabs:** Automatically groups characters by story or universe so you can switch between separate writing projects in one click.
- **🔍 Search & Filters:** Live search across names, powers, quotes, secrets, animals, and notes, paired with dropdown filters for **Role** and **Status** (*Alive, Missing, Unknown, Corrupted/Antagonist, Deceased*).
- **🖼️ Character Portraits:** Upload local images (automatically resized to save browser storage) or paste external image URLs.
- **🌙 Neon Night Mode & ✨ Cursor Glitter:** Switch between **Pastel Day Mode** and **Dark Purple / Neon Pink Night Mode**, and toggle the interactive sparkle-and-paw cursor trail on or off.
- **▲ Collapsible Form:** Hide the character creation form while browsing or reading through your cast, and click **✏️ Edit** on any card to reopen and update it.

### 💾 Local Storage & JSON Backups
- Automatically saves your cast and theme preferences in browser `localStorage`.
- **Export Backup** downloads a timestamped `.json` file of your characters.
- **Import Backup** merges saved `.json` backups back into your tracker without overwriting existing entries.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic structure, `<datalist>` auto-suggestions, and accessible tab controls.
- **CSS3:** Custom CSS variables for Day/Night theming, CSS Grid/Flexbox layouts, keyframe sparkle animations, and responsive mobile support.
- **Vanilla JavaScript (ES6+):** DOM rendering, client-side image resizing via `<canvas>`, `localStorage` persistence, and JSON file import/export.
- **Google Fonts:** *Fredoka* & *Quicksand*.

---

## 📂 Project Structure

```text
├── index.html   # Main application markup, forms, and filter toolbars
├── style.css    # Pastel & Neon Night themes, cat-ear header, glitter animations
├── script.js    # State management, tab switching, localStorage & JSON backups
└── README.md    # Project documentation
```

---

## 🚀 Getting Started

No build tools, servers, or package installations are required.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/moschonasnaomi-dev/story-character-tracker.git](https://github.com/moschonasnaomi-dev/story-character-tracker.git)
   ```
2. **Open the project folder** and double-click `index.html` (or open it with Live Server in VS Code) to launch the tracker in your browser.

---

## 👩‍💻 Author

Created by **Naomi Moschonas** ([@moschonasnaomi-dev](https://github.com/moschonasnaomi-dev)) 🐾✨