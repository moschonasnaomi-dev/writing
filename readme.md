# ✨🐱 Story Character Tracker

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Aesthetic](https://img.shields.io/badge/Theme-Pink%20%26%20Purple%20Glitter-ff77b7?style=for-the-badge)
[![Live Demo](https://img.shields.io/badge/GitHub%20Pages-Live%20Site-a855f7?style=for-the-badge&logo=github&logoColor=white)](https://moschonasnaomi-dev.github.io/story-character-tracker/)

A cat-themed, pink-and-purple glittery web application for writers to organize original characters, fanfiction casts, interactive relationship constellations, glitter stat bars, image galleries, wardrobe palettes, daily life trivia, worldbuilding notes, and chapter-by-chapter character arcs—built with pure HTML, CSS, and JavaScript.

🔗 **Live Site:** [moschonasnaomi-dev.github.io/story-character-tracker](https://moschonasnaomi-dev.github.io/story-character-tracker/)

---

## ✨ Features

### 🌌 Interactive Visual Relationship Map
- **Story-Scoped Constellation:** Automatically maps characters in the active **Story / Universe Tab** and draws color-coded directional arrows from their **💖 Love Interest** and **📖 Bonds & Arc** entries (*Love Interest, Friend, Rival, Family, Other*).
- **Draggable Nodes & Auto-Arrange:** Drag character portrait nodes around the starry SVG canvas to arrange your cast web, or click **✨ Auto-Arrange** to reset the layout.
- **Click-to-Inspect & Jump:** Click any node to highlight its connections, read relationship notes in the inspector bar, and click **Jump to Card 🐾** to scroll directly to that character.
- **External Mentions Toggle:** Optionally display characters mentioned in relationships or romance notes even before creating a dedicated card for them.

### 🐾 9-Tab Character Cards
Every character card organizes details into clean, interactive tabs so long profiles stay easy to browse:
- **✨ Profile:** Main avatar, signature quote, **📊 Glitter Stat Bars** (customizable 0–100% rating bars with a *Classic 5* preset—*Magic, Strength, Intelligence, Charisma, Stealth*—or custom stat names, rendered with shimmering pink-and-purple gradients), powers & abilities, appearance, personality traits, and backstory notes.
- **🖼️ Gallery:** Upload multiple reference images or paste image URLs per character, attach a custom description to each image, edit captions inline, and click any image to open a full-size **Lightbox Viewer**.
- **👗 Wardrobe:** Build a custom hex-color palette strip with clickable swatches (copies the hex code to your clipboard) and track **Casual**, **Formal / Gala**, and **Battle Gear / Mission** outfits.
- **☕ Daily Life:** Track their favourite colour, favourite place to be, allergies, instruments played, and educational background.
- **🧠 Deep Dive:**
  - *Core Plot & Psychology:* Deepest desire/goal, greatest fear, biggest flaw/weakness, and darkest secret.
  - *Worldbuilding & Background:* Faction/house/allegiance, hometown/origin, occupation/title, birthday & zodiac, and moral alignment.
- **🐾 Animals:** Track multiple animal companions per character with their species, optional name, and appearance details.
- **💖 Love Interest:** Dedicated romance spotlight for love interest names, tropes, dynamics, and linked romantic bonds.
- **🏷️ Pronouns:** Quick pronoun badges and inline editing with common presets.
- **📖 Bonds & Arc:** Relationship tracker (friends, love interests, rivals, family) with character name auto-suggestions, plus a paw-print timeline for logging chapter-by-chapter character development.

### 🎀 Organization & Customization
- **📖 Story / Universe Tabs:** Automatically groups characters by story or universe so you can switch between separate writing projects in one click.
- **🔍 Live Search & Filters:** Search across names, stat names, image descriptions, outfits, daily life details, factions, secrets, animals, and notes, paired with dropdown filters for **Role** and **Status** (*Alive, Missing, Unknown, Corrupted/Antagonist, Deceased*).
- **🌙 Neon Night Mode & ✨ Cursor Glitter:** Switch between **Pastel Day Mode** and **Dark Purple / Neon Pink Night Mode**, and toggle the interactive sparkle-and-paw cursor trail on or off.
- **▲ Collapsible Form:** Hide the character creation form while browsing or reading through your cast, and click **✏️ Edit** on any card to reopen and update it.

### 💾 Local Storage & JSON Backups
- Automatically saves your cast, theme preference, and collapsed form state in browser `localStorage`.
- Client-side `<canvas>` image compression keeps uploaded avatars and gallery images lightweight.
- **Export Backup** downloads a timestamped `.json` file of your characters.
- **Import Backup** merges saved `.json` backups back into your tracker without overwriting existing entries.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic structure, `<datalist>` auto-suggestions, range sliders, and accessible tab/modal controls.
- **CSS3:** Custom CSS variables for Day/Night theming, CSS Grid/Flexbox layouts, animated glitter progress bars, keyframe sparkle animations, and responsive mobile support.
- **Vanilla JavaScript (ES6+):** Dynamic SVG relationship graph rendering with pointer-drag physics, DOM rendering, client-side image resizing via `<canvas>`, clipboard hex copying, `localStorage` persistence, and JSON file import/export.
- **Google Fonts:** *Fredoka* & *Quicksand*.

---

## 📂 Project Structure

```text
├── index.html   # Main application markup, multi-section forms, relationship map & lightbox modal
├── style.css    # Pastel Day & Neon Night themes, cat-ear header, SVG graph & glitter animations
├── script.js    # State management, SVG constellation graph, 9-tab cards, image resizing & backups
└── README.md    # Project documentation
```

---

## 🚀 Getting Started

No build tools, servers, or package installations are required.

1. **Use it online:** Open the [GitHub Pages Live Site](https://moschonasnaomi-dev.github.io/story-character-tracker/).
2. **Or run it