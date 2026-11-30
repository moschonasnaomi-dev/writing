const formSection = document.getElementById('form-section');
const formTitle = document.getElementById('form-title');
const toggleFormBtn = document.getElementById('toggle-form-btn');
const formBody = document.getElementById('form-body');
const form = document.getElementById('character-form');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const characterList = document.getElementById('character-list');
const nameDatalist = document.getElementById('character-names');
const storyDatalist = document.getElementById('story-names');
const storyTabsContainer = document.getElementById('story-tabs');
const storyInput = document.getElementById('char-story');

const addFormAnimalBtn = document.getElementById('add-form-animal-btn');
const formAnimalsList = document.getElementById('form-animals-list');

const searchInput = document.getElementById('search-input');
const roleFilter = document.getElementById('role-filter');
const statusFilter = document.getElementById('status-filter');
const charCount = document.getElementById('char-count');

const imageUrlInput = document.getElementById('char-image-url');
const imageFileInput = document.getElementById('char-image-file');
const portraitPreview = document.getElementById('portrait-preview');
const clearImageBtn = document.getElementById('clear-image-btn');

const exportBtn = document.getElementById('export-btn');
const importFileInput = document.getElementById('import-file');
const statusToast = document.getElementById('status-toast');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const glitterToggleBtn = document.getElementById('glitter-toggle-btn');

let uploadedImageData = '';
let editingCharacterId = null;
let activeStoryTab = 'all';
let glitterTrailEnabled = true;
const activeCardTabs = new Map();

// Collapsible Form Toggle
function setFormCollapsed(collapsed) {
  if (!formBody || !toggleFormBtn || !formSection) return;
  formBody.hidden = collapsed;
  formSection.classList.toggle('collapsed', collapsed);
  toggleFormBtn.setAttribute('aria-expanded', String(!collapsed));
  toggleFormBtn.textContent = collapsed ? '▼ + New Character' : '▲ Hide Form';
  localStorage.setItem('characterFormCollapsed', collapsed ? 'true' : 'false');
}

const savedCollapsedState = localStorage.getItem('characterFormCollapsed') === 'true';
setFormCollapsed(savedCollapsedState);

toggleFormBtn?.addEventListener('click', () => {
  const isCurrentlyCollapsed = Boolean(formBody?.hidden);
  setFormCollapsed(!isCurrentlyCollapsed);
});

// Dark Purple / Neon Pink Night-Mode Toggle
function applyTheme(theme) {
  const isNight = theme === 'night';
  if (isNight) {
    document.body.setAttribute('data-theme', 'night');
  } else {
    document.body.removeAttribute('data-theme');
  }

  if (themeToggleBtn) {
    themeToggleBtn.textContent = isNight
      ? '☀️ Pastel Day Mode'
      : '🌙 Neon Night Mode';
  }
}

const savedTheme = localStorage.getItem('characterTrackerTheme') || 'day';
applyTheme(savedTheme);

themeToggleBtn?.addEventListener('click', () => {
  const isCurrentlyNight = document.body.getAttribute('data-theme') === 'night';
  const nextTheme = isCurrentlyNight ? 'day' : 'night';
  applyTheme(nextTheme);
  localStorage.setItem('characterTrackerTheme', nextTheme);
});

function normalizeCharacter(char, fallbackId) {
  return {
    id: char.id || fallbackId || Date.now(),
    name: (char.name || '').trim(),
    pronouns: (char.pronouns || '').trim(),
    story: (char.story || '').trim(),
    status: statusLabels[char.status] ? char.status : 'alive',
    role: (char.role || '').trim(),
    age: (char.age || '').trim(),
    loveInterest: (char.loveInterest || '').trim(),
    loveNote: (char.loveNote || '').trim(),
    animals: Array.isArray(char.animals) ? char.animals : [],
    powers: (char.powers || '').trim(),
    quote: (char.quote || '').trim(),
    image: char.image || '',
    appearance: (char.appearance || '').trim(),
    personality: (char.personality || '').trim(),
    notes: (char.notes || '').trim(),
    // Deep Dive / Writing fields
    desire: (char.desire || '').trim(),
    fear: (char.fear || '').trim(),
    flaw: (char.flaw || '').trim(),
    secret: (char.secret || '').trim(),
    faction: (char.faction || '').trim(),
    origin: (char.origin || '').trim(),
    occupation: (char.occupation || '').trim(),
    birthday: (char.birthday || '').trim(),
    alignment: (char.alignment || '').trim(),
    relationships: Array.isArray(char.relationships) ? char.relationships : [],
    chapters: Array.isArray(char.chapters) ? char.chapters : [],
  };
}

const statusLabels = {
  alive: '✨ Alive',
  missing: '🌙 Missing',
  unknown: '🔮 Unknown',
  villain: '🖤 Corrupted / Antagonist',
  deceased: '💔 Deceased',
};

const relLabels = {
  friend: '🐾 Friend',
  love: '💖 Love Interest',
  rival: '⚡ Rival',
  family: '🏠 Family',
  other: '✨ Other',
};

function loadSavedCharacters() {
  try {
    const raw = JSON.parse(localStorage.getItem('storyCharacters'));
    if (!Array.isArray(raw)) return [];
    return raw.map((char, idx) => normalizeCharacter(char, Date.now() + idx));
  } catch {
    return [];
  }
}

let characters = loadSavedCharacters();

// Glittery Mouse Trail Effect
const sparkleGlyphs = ['✦', '✨', '⋆', '✧', '★'];
const daySparkleColors = ['#ff77b7', '#a855f7', '#ffffff', '#f472b6', '#d8b4fe', '#ffe4f2'];
const nightSparkleColors = ['#ff2a9d', '#ff6ec7', '#e879f9', '#c084fc', '#ffffff', '#f472b6'];
let lastSparkleTime = 0;

function spawnCursorSparkle(x, y) {
  const sparkle = document.createElement('span');
  sparkle.className = 'cursor-sparkle';
  const isPaw = Math.random() < 0.14;
  const isNight = document.body.getAttribute('data-theme') === 'night';
  const palette = isNight ? nightSparkleColors : daySparkleColors;

  sparkle.textContent = isPaw ? '🐾' : sparkleGlyphs[Math.floor(Math.random() * sparkleGlyphs.length)];
  sparkle.style.left = `${x}px`;
  sparkle.style.top = `${y}px`;
  sparkle.style.color = palette[Math.floor(Math.random() * palette.length)];
  sparkle.style.fontSize = `${isPaw ? 13 : 11 + Math.random() * 11}px`;

  const dx = (Math.random() - 0.5) * 44;
  const dy = 14 + Math.random() * 28;
  sparkle.style.setProperty('--dx', `${dx}px`);
  sparkle.style.setProperty('--dy', `${dy}px`);

  document.body.appendChild(sparkle);
  setTimeout(() => sparkle.remove(), 850);
}

document.addEventListener('mousemove', (e) => {
  if (!glitterTrailEnabled) return;
  const now = Date.now();
  if (now - lastSparkleTime < 35) return;
  lastSparkleTime = now;
  spawnCursorSparkle(e.clientX, e.clientY);
});

glitterToggleBtn?.addEventListener('click', () => {
  glitterTrailEnabled = !glitterTrailEnabled;
  glitterToggleBtn.textContent = glitterTrailEnabled
    ? '✨ Cursor Glitter: ON'
    : '🌙 Cursor Glitter: OFF';
});

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

function isSafeImageSrc(src) {
  return (
    typeof src === 'string' &&
    (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:image/'))
  );
}

function showToast(message) {
  if (!statusToast) return;
  statusToast.textContent = message;
  statusToast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    statusToast.hidden = true;
  }, 4000);
}

function saveCharacters() {
  try {
    localStorage.setItem('storyCharacters', JSON.stringify(characters));
  } catch {
    showToast('⚠️ Storage is full! Try exporting a backup or using smaller portrait images.');
  }
}

// Form Animal Builder Helpers
function appendFormAnimalRow(animal = {}) {
  if (!formAnimalsList) return;
  const row = document.createElement('div');
  row.className = 'form-animal-row';
  row.dataset.animalId = animal.id || String(Date.now() + Math.floor(Math.random() * 1000));

  row.innerHTML = `
    <div class="form-animal-top">
      <input type="text" class="animal-species-input" placeholder="What species? (e.g., Cat, Fox, Dragon)" value="${escapeHtml(animal.species || '')}" required />
      <input type="text" class="animal-name-input" placeholder="Animal's name (optional)" value="${escapeHtml(animal.name || '')}" />
      <button type="button" class="small-delete remove-form-animal" title="Remove animal">✕</button>
    </div>
    <textarea class="animal-look-input" rows="2" placeholder="How do they look? (fur/scales color, eye color, collar, markings...)">${escapeHtml(animal.appearance || '')}</textarea>
  `;

  row.querySelector('.remove-form-animal')?.addEventListener('click', () => {
    row.remove();
  });

  formAnimalsList.appendChild(row);
}

function getFormAnimals() {
  if (!formAnimalsList) return [];
  const rows = Array.from(formAnimalsList.querySelectorAll('.form-animal-row'));
  return rows
    .map((row, idx) => {
      const species = (row.querySelector('.animal-species-input')?.value || '').trim();
      const name = (row.querySelector('.animal-name-input')?.value || '').trim();
      const appearance = (row.querySelector('.animal-look-input')?.value || '').trim();
      if (!species && !name && !appearance) return null;
      return {
        id: Number(row.dataset.animalId) || Date.now() + idx,
        species: species || 'Companion',
        name,
        appearance,
      };
    })
    .filter(Boolean);
}

function clearFormAnimals() {
  if (formAnimalsList) formAnimalsList.innerHTML = '';
}

addFormAnimalBtn?.addEventListener('click', () => appendFormAnimalRow());

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 300;
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function updatePortraitPreview(src) {
  if (!portraitPreview) return;
  if (isSafeImageSrc(src)) {
    portraitPreview.innerHTML = `<img src="${escapeHtml(src)}" alt="Preview" />`;
    if (clearImageBtn) clearImageBtn.hidden = false;
  } else {
    portraitPreview.textContent = '🐱';
    if (clearImageBtn) clearImageBtn.hidden = true;
  }
}

function resetPortraitPicker() {
  uploadedImageData = '';
  if (imageUrlInput) imageUrlInput.value = '';
  if (imageFileInput) imageFileInput.value = '';
  updatePortraitPreview('');
}

imageUrlInput?.addEventListener('input', () => {
  uploadedImageData = '';
  if (imageFileInput) imageFileInput.value = '';
  updatePortraitPreview(imageUrlInput.value.trim());
});

imageFileInput?.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    uploadedImageData = await resizeImageFile(file);
    if (imageUrlInput) imageUrlInput.value = '';
    updatePortraitPreview(uploadedImageData);
  } catch {
    showToast('⚠️ Could not read that image file.');
  }
});

clearImageBtn?.addEventListener('click', resetPortraitPicker);

function startEditCharacter(id) {
  const char = characters.find((c) => c.id === id);
  if (!char) return;

  setFormCollapsed(false);

  editingCharacterId = id;
  if (formTitle) formTitle.textContent = `✏️ Edit Character: ${char.name}`;
  if (submitBtn) submitBtn.textContent = '✨ Update Character 🐾';
  if (cancelEditBtn) cancelEditBtn.hidden = false;
  formSection?.classList.add('editing-mode');

  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('char-name', char.name || '');
  setVal('char-pronouns', char.pronouns || '');
  setVal('char-story', char.story || '');
  setVal('char-status', char.status || 'alive');
  setVal('char-role', char.role || '');
  setVal('char-age', char.age || '');
  setVal('char-love-interest', char.loveInterest || '');
  setVal('char-love-note', char.loveNote || '');
  setVal('char-powers', char.powers || '');
  setVal('char-quote', char.quote || '');
  setVal('char-appearance', char.appearance || '');
  setVal('char-personality', char.personality || '');
  setVal('char-notes', char.notes || '');

  // Deep Dive / Writing fields
  setVal('char-desire', char.desire || '');
  setVal('char-fear', char.fear || '');
  setVal('char-flaw', char.flaw || '');
  setVal('char-secret', char.secret || '');
  setVal('char-faction', char.faction || '');
  setVal('char-origin', char.origin || '');
  setVal('char-occupation', char.occupation || '');
  setVal('char-birthday', char.birthday || '');
  setVal('char-alignment', char.alignment || '');

  clearFormAnimals();
  (char.animals || []).forEach((animal) => appendFormAnimalRow(animal));

  resetPortraitPicker();
  if (char.image) {
    if (char.image.startsWith('data:image/')) {
      uploadedImageData = char.image;
    } else if (imageUrlInput) {
      imageUrlInput.value = char.image;
    }
    updatePortraitPreview(char.image);
  }

  renderCharacters();
  formSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function exitEditMode() {
  editingCharacterId = null;
  if (formTitle) formTitle.textContent = '🐱 Add a New Character';
  if (submitBtn) submitBtn.textContent = '✨ Save Character 🐾';
  if (cancelEditBtn) cancelEditBtn.hidden = true;
  formSection?.classList.remove('editing-mode');
  form?.reset();
  clearFormAnimals();
  if (storyInput && activeStoryTab !== 'all' && activeStoryTab !== '__unassigned__') {
    storyInput.value = activeStoryTab;
  }
  resetPortraitPicker();
  renderCharacters();
}

cancelEditBtn?.addEventListener('click', exitEditMode);

function selectStoryTab(storyKey) {
  activeStoryTab = storyKey;
  if (storyInput && editingCharacterId === null) {
    storyInput.value =
      storyKey !== 'all' && storyKey !== '__unassigned__' ? storyKey : '';
  }
  renderCharacters();
}

function switchCardTab(charId, tabName) {
  activeCardTabs.set(charId, tabName);
  renderCharacters();
}

function updateStoryTabsAndSuggestions() {
  const storyCounts = new Map();
  let unassignedCount = 0;

  characters.forEach((c) => {
    const s = (c.story || '').trim();
    if (s) {
      storyCounts.set(s, (storyCounts.get(s) || 0) + 1);
    } else {
      unassignedCount++;
    }
  });

  const sortedStories = Array.from(storyCounts.keys()).sort((a, b) =>
    a.localeCompare(b)
  );

  if (storyDatalist) {
    storyDatalist.innerHTML = sortedStories
      .map((s) => `<option value="${escapeHtml(s)}"></option>`)
      .join('');
  }

  if (!storyTabsContainer) return;

  if (
    activeStoryTab !== 'all' &&
    activeStoryTab !== '__unassigned__' &&
    !storyCounts.has(activeStoryTab)
  ) {
    activeStoryTab = 'all';
  }
  if (activeStoryTab === '__unassigned__' && unassignedCount === 0) {
    activeStoryTab = 'all';
  }

  const tabsHtml = [
    `<button type="button" role="tab" aria-selected="${activeStoryTab === 'all'}" class="story-tab ${activeStoryTab === 'all' ? 'active' : ''}" data-story="all">
      ✨ All Stories <span class="tab-count">${characters.length}</span>
    </button>`,
    ...sortedStories.map(
      (storyName) => `
      <button type="button" role="tab" aria-selected="${activeStoryTab === storyName}" class="story-tab ${activeStoryTab === storyName ? 'active' : ''}" data-story="${escapeHtml(storyName)}">
        📖 ${escapeHtml(storyName)} <span class="tab-count">${storyCounts.get(storyName)}</span>
      </button>`
    ),
  ];

  if (unassignedCount > 0 && sortedStories.length > 0) {
    tabsHtml.push(`
      <button type="button" role="tab" aria-selected="${activeStoryTab === '__unassigned__'}" class="story-tab ${activeStoryTab === '__unassigned__' ? 'active' : ''}" data-story="__unassigned__">
        🐾 Unassigned <span class="tab-count">${unassignedCount}</span>
      </button>
    `);
  }

  storyTabsContainer.innerHTML = tabsHtml.join('');

  storyTabsContainer.querySelectorAll('.story-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectStoryTab(btn.getAttribute('data-story') || 'all');
    });
  });
}

function updateCharacterSuggestions() {
  if (!nameDatalist) return;
  nameDatalist.innerHTML = characters
    .map((c) => `<option value="${escapeHtml(c.name)}"></option>`)
    .join('');
}

function updateRoleFilterOptions() {
  if (!roleFilter) return;
  const previousSelection = roleFilter.value;
  const roles = [...new Set(characters.map((c) => (c.role || '').trim()).filter(Boolean))].sort();

  roleFilter.innerHTML =
    `<option value="all">✨ All Roles</option>` +
    roles.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');

  if (roles.includes(previousSelection)) {
    roleFilter.value = previousSelection;
  }
}

function toggleMiniForm(formId) {
  const el = document.getElementById(formId);
  if (el) el.classList.toggle('open');
}

function renderCharacters() {
  if (!characterList) return;
  characterList.innerHTML = '';
  updateStoryTabsAndSuggestions();
  updateCharacterSuggestions();
  updateRoleFilterOptions();

  const query = (searchInput?.value || '').trim().toLowerCase();
  const selectedRole = roleFilter?.value || 'all';
  const selectedStatus = statusFilter?.value || 'all';

  const filtered = characters.filter((char) => {
    const charStory = (char.story || '').trim();
    if (activeStoryTab === '__unassigned__') {
      if (charStory !== '') return false;
    } else if (activeStoryTab !== 'all') {
      if (charStory !== activeStoryTab) return false;
    }

    const matchesRole = selectedRole === 'all' || (char.role || '').trim() === selectedRole;
    if (!matchesRole) return false;

    const charStatus = char.status || 'alive';
    const matchesStatus = selectedStatus === 'all' || charStatus === selectedStatus;
    if (!matchesStatus) return false;

    if (!query) return true;
    const searchable = [
      char.name,
      char.pronouns,
      charStory,
      statusLabels[charStatus] || '',
      char.role,
      char.age,
      char.loveInterest,
      char.loveNote,
      char.powers,
      char.quote,
      char.appearance,
      char.personality,
      char.notes,
      char.desire,
      char.fear,
      char.flaw,
      char.secret,
      char.faction,
      char.origin,
      char.occupation,
      char.birthday,
      char.alignment,
      ...(char.animals || []).map((a) => `${a.name} ${a.species} ${a.appearance}`),
      ...(char.relationships || []).map((r) => `${r.target} ${r.note}`),
      ...(char.chapters || []).map((ch) => `${ch.chapter} ${ch.change}`),
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(query);
  });

  if (charCount) {
    charCount.textContent =
      filtered.length === characters.length
        ? `${characters.length} character${characters.length === 1 ? '' : 's'}`
        : `Showing ${filtered.length} of ${characters.length} characters`;
  }

  if (characters.length === 0) {
    characterList.innerHTML = `
      <div class="empty-state">
        🐱 No characters yet! Add your first one above to start your story cast. ✨
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    characterList.innerHTML = `
      <div class="empty-state">
        🔍 No characters match this story tab or filter. Try switching tabs or clearing filters! 🐾
      </div>
    `;
    return;
  }

  filtered.forEach((char) => {
    const card = document.createElement('article');
    card.className = 'character-card';
    if (char.id === editingCharacterId) {
      card.classList.add('being-edited');
    }

    const currentTab = activeCardTabs.get(char.id) || 'profile';
    const charStory = (char.story || '').trim();
    const charPronouns = (char.pronouns || '').trim();
    const meta = [char.role, char.age].filter(Boolean).join(' • ');
    const charStatus = char.status || 'alive';
    const statusText = statusLabels[charStatus] || '✨ Alive';

    const avatarHtml = isSafeImageSrc(char.image)
      ? `<img class="char-avatar" src="${escapeHtml(char.image)}" alt="${escapeHtml(char.name)}" onerror="this.outerHTML='<div class=\\'char-avatar-fallback\\'>🐱</div>'" />`
      : `<div class="char-avatar-fallback">🐱</div>`;

    const animals = Array.isArray(char.animals) ? char.animals : [];
    const animalsListHtml = animals.length
      ? `<ul class="animal-list">
          ${animals
            .map(
              (a) => `
            <li class="animal-item">
              <div>
                <div class="animal-top">
                  <strong>${escapeHtml(a.name || a.species || 'Companion')}</strong>
                  <span class="species-badge">🐾 ${escapeHtml(a.species || 'Animal')}</span>
                </div>
                ${a.appearance ? `<p class="animal-look"><strong>Appearance:</strong> ${escapeHtml(a.appearance)}</p>` : `<p class="muted-empty">No appearance description yet.</p>`}
              </div>
              <button type="button" class="small-delete" onclick="deleteAnimal(${char.id}, ${a.id})" title="Remove animal">✕</button>
            </li>
          `
            )
            .join('')}
        </ul>`
      : `<p class="muted-empty">No animals or companions added yet.</p>`;

    const romanticRels = (char.relationships || []).filter((r) => r.type === 'love');

    const relHtml = char.relationships.length
      ? `<ul class="rel-list">
          ${char.relationships
            .map(
              (rel) => `
            <li class="rel-item">
              <div class="rel-info">
                <div class="rel-top">
                  <strong>${escapeHtml(rel.target)}</strong>
                  <span class="rel-type ${escapeHtml(rel.type)}">${relLabels[rel.type] || '✨ Other'}</span>
                </div>
                ${rel.note ? `<span class="rel-note">${escapeHtml(rel.note)}</span>` : ''}
              </div>
              <button type="button" class="small-delete" onclick="deleteRelationship(${char.id}, ${rel.id})" title="Remove relationship">✕</button>
            </li>
          `
            )
            .join('')}
        </ul>`
      : `<p class="muted-empty">No relationships added yet.</p>`;

    const chapterHtml = char.chapters.length
      ? `<ul class="chapter-list">
          ${char.chapters
            .map(
              (ch) => `
            <li class="chapter-item">
              <div>
                <span class="chapter-label">${escapeHtml(ch.chapter)}</span>
                <span>${escapeHtml(ch.change)}</span>
              </div>
              <button type="button" class="small-delete" onclick="deleteChapterUpdate(${char.id}, ${ch.id})" title="Remove update">✕</button>
            </li>
          `
            )
            .join('')}
        </ul>`
      : `<p class="muted-empty">No chapter changes logged yet.</p>`;

    const hasPsych = char.desire || char.fear || char.flaw || char.secret;
    const hasWorld = char.faction || char.origin || char.occupation || char.birthday || char.alignment;

    let tabContentHtml = '';

    if (currentTab === 'profile') {
      tabContentHtml = `
        <div class="card-tab-panel">
          ${char.quote ? `<blockquote class="char-quote">“${escapeHtml(char.quote)}”</blockquote>` : ''}
          ${char.powers ? `<p class="char-powers"><strong>⚡ Powers / Abilities:</strong> ${escapeHtml(char.powers)}</p>` : ''}
          ${char.appearance ? `<p class="char-detail"><strong>Appearance:</strong> ${escapeHtml(char.appearance)}</p>` : ''}
          ${char.personality ? `<p class="char-detail"><strong>Personality:</strong> ${escapeHtml(char.personality)}</p>` : ''}
          ${char.notes ? `<p class="char-detail"><strong>Notes:</strong> ${escapeHtml(char.notes)}</p>` : ''}
          ${!char.quote && !char.powers && !char.appearance && !char.personality && !char.notes ? `<p class="muted-empty">No bio details yet—click ✏️ to fill in their appearance, powers, or notes.</p>` : ''}
        </div>
      `;
    } else if (currentTab === 'deepdive') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>🧠 Deep Dive & Writing</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('deepdive-form-${char.id}')">✏️ Edit</button>
          </div>

          <form id="deepdive-form-${char.id}" class="mini-form" onsubmit="updateDeepDive(event, ${char.id})">
            <span class="mini-form-label">💜 Core Plot & Psychology</span>
            <textarea name="desire" rows="2" placeholder="Deepest Desire / Goal...">${escapeHtml(char.desire || '')}</textarea>
            <textarea name="fear" rows="2" placeholder="Greatest Fear...">${escapeHtml(char.fear || '')}</textarea>
            <textarea name="flaw" rows="2" placeholder="Biggest Flaw / Weakness...">${escapeHtml(char.flaw || '')}</textarea>
            <textarea name="secret" rows="2" placeholder="Darkest Secret...">${escapeHtml(char.secret || '')}</textarea>

            <span class="mini-form-label">🏰 Worldbuilding & Background</span>
            <input type="text" name="faction" placeholder="Faction / House / Allegiance..." value="${escapeHtml(char.faction || '')}" />
            <input type="text" name="origin" placeholder="Hometown / Origin..." value="${escapeHtml(char.origin || '')}" />
            <input type="text" name="occupation" placeholder="Occupation / Title..." value="${escapeHtml(char.occupation || '')}" />
            <input type="text" name="birthday" placeholder="Birthday & Zodiac..." value="${escapeHtml(char.birthday || '')}" />
            <input type="text" name="alignment" list="alignment-options" placeholder="Moral Alignment..." value="${escapeHtml(char.alignment || '')}" />
            <button type="submit" class="mini-save-btn">Save Deep Dive ✨</button>
          </form>

          <div class="deep-dive-group psych-group">
            <h5>💜 Core Plot & Psychology</h5>
            ${
              hasPsych
                ? `
                  ${char.desire ? `<p class="char-detail"><strong>🌟 Deepest Desire / Goal:</strong> ${escapeHtml(char.desire)}</p>` : ''}
                  ${char.fear ? `<p class="char-detail"><strong>😨 Greatest Fear:</strong> ${escapeHtml(char.fear)}</p>` : ''}
                  ${char.flaw ? `<p class="char-detail"><strong>🩹 Biggest Flaw / Weakness:</strong> ${escapeHtml(char.flaw)}</p>` : ''}
                  ${char.secret ? `<div class="secret-box"><strong>🗝️ Darkest Secret:</strong> ${escapeHtml(char.secret)}</div>` : ''}
                `
                : `<p class="muted-empty">No psychology notes yet—click Edit above to add their goal, fear, flaw, or secret.</p>`
            }
          </div>

          <div class="deep-dive-group world-group">
            <h5>🏰 Worldbuilding & Background</h5>
            ${
              hasWorld
                ? `
                  ${
                    char.alignment || char.birthday
                      ? `<div class="world-pills">
                          ${char.alignment ? `<span class="world-pill">⚖️ ${escapeHtml(char.alignment)}</span>` : ''}
                          ${char.birthday ? `<span class="world-pill">🎂 ${escapeHtml(char.birthday)}</span>` : ''}
                        </div>`
                      : ''
                  }
                  ${char.faction ? `<p class="char-detail"><strong>🛡️ Faction / House:</strong> ${escapeHtml(char.faction)}</p>` : ''}
                  ${char.origin ? `<p class="char-detail"><strong>🗺️ Hometown / Origin:</strong> ${escapeHtml(char.origin)}</p>` : ''}
                  ${char.occupation ? `<p class="char-detail"><strong>💼 Occupation / Title:</strong> ${escapeHtml(char.occupation)}</p>` : ''}
                `
                : `<p class="muted-empty">No worldbuilding details yet—click Edit above to add their faction, origin, title, birthday, or alignment.</p>`
            }
          </div>
        </div>
      `;
    } else if (currentTab === 'animals') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>🐾 Animals & Companions</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('animal-form-${char.id}')">+ Add Animal</button>
          </div>

          <form id="animal-form-${char.id}" class="mini-form" onsubmit="addAnimalToCard(event, ${char.id})">
            <input type="text" name="species" placeholder="What species? (e.g., Cat, Fox, Dragon)" required />
            <input type="text" name="name" placeholder="Animal's name (optional)" />
            <textarea name="appearance" rows="2" placeholder="How do they look? (color, markings, eyes, size...)" required></textarea>
            <button type="submit" class="mini-save-btn">Save Animal 🐾</button>
          </form>

          ${animalsListHtml}
        </div>
      `;
    } else if (currentTab === 'love') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>💖 Love Interest</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('love-form-${char.id}')">✏️ Edit</button>
          </div>

          <form id="love-form-${char.id}" class="mini-form" onsubmit="updateLoveInterest(event, ${char.id})">
            <input type="text" name="loveInterest" list="character-names" placeholder="Love interest name..." value="${escapeHtml(char.loveInterest || '')}" />
            <textarea name="loveNote" rows="2" placeholder="Dynamic, trope, or romance notes...">${escapeHtml(char.loveNote || '')}</textarea>
            <button type="submit" class="mini-save-btn">Save Love Interest 💖</button>
          </form>

          ${
            char.loveInterest || char.loveNote
              ? `<div class="spotlight-card">
                  <div class="spotlight-title">💘 ${escapeHtml(char.loveInterest || 'Unspecified')}</div>
                  ${char.loveNote ? `<p class="spotlight-sub">${escapeHtml(char.loveNote)}</p>` : ''}
                </div>`
              : `<p class="muted-empty">No love interest set yet. Click Edit above to add one!</p>`
          }

          ${
            romanticRels.length
              ? `<div class="tracker-section">
                  <div class="section-header"><h4>💕 Romantic Bonds</h4></div>
                  <ul class="rel-list">
                    ${romanticRels
                      .map(
                        (rel) => `
                      <li class="rel-item">
                        <div class="rel-info">
                          <div class="rel-top">
                            <strong>${escapeHtml(rel.target)}</strong>
                            <span class="rel-type love">💖 Love Interest</span>
                          </div>
                          ${rel.note ? `<span class="rel-note">${escapeHtml(rel.note)}</span>` : ''}
                        </div>
                      </li>`
                      )
                      .join('')}
                  </ul>
                </div>`
              : ''
          }
        </div>
      `;
    } else if (currentTab === 'pronouns') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>✨ Pronouns</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('pronoun-form-${char.id}')">✏️ Edit</button>
          </div>

          <form id="pronoun-form-${char.id}" class="mini-form" onsubmit="updatePronouns(event, ${char.id})">
            <input type="text" name="pronouns" list="pronoun-options" placeholder="e.g., she/her, he/him, they/them" value="${escapeHtml(charPronouns)}" />
            <button type="submit" class="mini-save-btn">Save Pronouns ✨</button>
          </form>

          <div class="spotlight-card">
            <div class="spotlight-title">🏷️ ${escapeHtml(charPronouns || 'Not specified yet')}</div>
            <p class="spotlight-sub">Used when referring to ${escapeHtml(char.name)} in your story.</p>
          </div>
        </div>
      `;
    } else if (currentTab === 'arc') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="tracker-section first-in-tab">
            <div class="section-header">
              <h4>💕 Relationships</h4>
              <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('rel-form-${char.id}')">+ Add</button>
            </div>

            <form id="rel-form-${char.id}" class="mini-form" onsubmit="addRelationship(event, ${char.id})">
              <input type="text" name="target" list="character-names" placeholder="Character name..." required />
              <select name="type">
                <option value="friend">🐾 Friend</option>
                <option value="love">💖 Love Interest</option>
                <option value="rival">⚡ Rival</option>
                <option value="family">🏠 Family</option>
                <option value="other">✨ Other</option>
              </select>
              <input type="text" name="note" placeholder="Short note (e.g., childhood bestie, secret crush)" />
              <button type="submit" class="mini-save-btn">Save Relationship ✨</button>
            </form>

            ${relHtml}
          </div>

          <div class="tracker-section">
            <div class="section-header">
              <h4>📖 Chapter Arc & Changes</h4>
              <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('chap-form-${char.id}')">+ Log</button>
            </div>

            <form id="chap-form-${char.id}" class="mini-form" onsubmit="addChapterUpdate(event, ${char.id})">
              <input type="text" name="chapter" placeholder="e.g., Chapter 3" required />
              <textarea name="change" rows="2" placeholder="What happened or how did they change?" required></textarea>
              <button type="submit" class="mini-save-btn">Add to Timeline 🐾</button>
            </form>

            ${chapterHtml}
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      ${charStory ? `<div class="story-ribbon">📖 ${escapeHtml(charStory)}</div>` : ''}

      <div class="char-header">
        <div class="char-identity">
          ${avatarHtml}
          <div>
            <h3>${escapeHtml(char.name)}</h3>
            <div class="badge-row">
              <span class="status-pill ${escapeHtml(charStatus)}">${escapeHtml(statusText)}</span>
              ${charPronouns ? `<span class="pronoun-badge">${escapeHtml(charPronouns)}</span>` : ''}
              ${meta ? `<span class="char-badge">${escapeHtml(meta)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="card-actions">
          <button type="button" class="edit-btn" onclick="startEditCharacter(${char.id})" title="Edit character">✏️</button>
          <button type="button" class="delete-btn" onclick="deleteCharacter(${char.id})" title="Delete character">✕</button>
        </div>
      </div>

      <!-- Character Card Tabs -->
      <div class="card-tabs" role="tablist">
        <button type="button" class="card-tab-btn ${currentTab === 'profile' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'profile')">✨ Profile</button>
        <button type="button" class="card-tab-btn ${currentTab === 'deepdive' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'deepdive')">🧠 Deep Dive</button>
        <button type="button" class="card-tab-btn ${currentTab === 'animals' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'animals')">🐾 Animals${animals.length ? ` (${animals.length})` : ''}</button>
        <button type="button" class="card-tab-btn ${currentTab === 'love' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'love')">💖 Love Interest</button>
        <button type="button" class="card-tab-btn ${currentTab === 'pronouns' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'pronouns')">🏷️ Pronouns</button>
        <button type="button" class="card-tab-btn ${currentTab === 'arc' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'arc')">📖 Bonds & Arc</button>
      </div>

      ${tabContentHtml}
    `;

    characterList.appendChild(card);
  });
}

function deleteCharacter(id) {
  characters = characters.filter((char) => char.id !== id);
  activeCardTabs.delete(id);
  saveCharacters();
  if (editingCharacterId === id) {
    exitEditMode();
  } else {
    renderCharacters();
  }
}

function updateDeepDive(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.desire = formEl.desire.value.trim();
  char.fear = formEl.fear.value.trim();
  char.flaw = formEl.flaw.value.trim();
  char.secret = formEl.secret.value.trim();
  char.faction = formEl.faction.value.trim();
  char.origin = formEl.origin.value.trim();
  char.occupation = formEl.occupation.value.trim();
  char.birthday = formEl.birthday.value.trim();
  char.alignment = formEl.alignment.value.trim();

  saveCharacters();
  renderCharacters();
}

function addAnimalToCard(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  if (!Array.isArray(char.animals)) char.animals = [];
  char.animals.push({
    id: Date.now(),
    species: formEl.species.value.trim(),
    name: formEl.name.value.trim(),
    appearance: formEl.appearance.value.trim(),
  });

  saveCharacters();
  renderCharacters();
}

function deleteAnimal(charId, animalId) {
  const char = characters.find((c) => c.id === charId);
  if (!char || !Array.isArray(char.animals)) return;

  char.animals = char.animals.filter((a) => a.id !== animalId);
  saveCharacters();
  renderCharacters();
}

function updateLoveInterest(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.loveInterest = formEl.loveInterest.value.trim();
  char.loveNote = formEl.loveNote.value.trim();
  saveCharacters();
  renderCharacters();
}

function updatePronouns(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.pronouns = formEl.pronouns.value.trim();
  saveCharacters();
  renderCharacters();
}

function addRelationship(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.relationships.push({
    id: Date.now(),
    target: formEl.target.value.trim(),
    type: formEl.type.value,
    note: formEl.note.value.trim(),
  });

  saveCharacters();
  renderCharacters();
}

function deleteRelationship(charId, relId) {
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.relationships = char.relationships.filter((r) => r.id !== relId);
  saveCharacters();
  renderCharacters();
}

function addChapterUpdate(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.chapters.push({
    id: Date.now(),
    chapter: formEl.chapter.value.trim(),
    change: formEl.change.value.trim(),
  });

  saveCharacters();
  renderCharacters();
}

function deleteChapterUpdate(charId, chapId) {
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.chapters = char.chapters.filter((ch) => ch.id !== chapId);
  saveCharacters();
  renderCharacters();
}

exportBtn?.addEventListener('click', () => {
  if (characters.length === 0) {
    showToast('🐱 Add at least one character before exporting a backup!');
    return;
  }

  const dataStr = JSON.stringify(characters, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `character-tracker-backup-${dateTag}.json`;
  link.click();
  URL.revokeObjectURL(url);

  showToast(`✨ Exported ${characters.length} character(s) to your backup file!`);
});

importFileInput?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (!Array.isArray(imported)) {
        throw new Error('Invalid format');
      }

      const existingMap = new Map(characters.map((c) => [c.id, c]));
      let addedCount = 0;

      imported.forEach((item, index) => {
        if (!item || typeof item.name !== 'string') return;
        const normalized = normalizeCharacter(item, Date.now() + index);
        if (!existingMap.has(normalized.id)) addedCount++;
        existingMap.set(normalized.id, normalized);
      });

      characters = Array.from(existingMap.values());
      saveCharacters();
      renderCharacters();
      showToast(`🐾 Backup imported! Added ${addedCount} new character(s).`);
    } catch {
      showToast('⚠️ That file is not a valid character backup (.json).');
    } finally {
      importFileInput.value = '';
    }
  };
  reader.readAsText(file);
});

searchInput?.addEventListener('input', renderCharacters);
roleFilter?.addEventListener('change', renderCharacters);
statusFilter?.addEventListener('change', renderCharacters);

form?.addEventListener('submit', (e) => {
  e.preventDefault();

  const getVal = (id) => (document.getElementById(id)?.value || '').trim();
  const chosenImage = uploadedImageData || (imageUrlInput?.value || '').trim();
  const safeImage = isSafeImageSrc(chosenImage) ? chosenImage : '';

  const characterFields = {
    name: getVal('char-name'),
    pronouns: getVal('char-pronouns'),
    story: getVal('char-story'),
    status: document.getElementById('char-status')?.value || 'alive',
    role: getVal('char-role'),
    age: getVal('char-age'),
    loveInterest: getVal('char-love-interest'),
    loveNote: getVal('char-love-note'),
    animals: getFormAnimals(),
    powers: getVal('char-powers'),
    quote: getVal('char-quote'),
    image: safeImage,
    appearance: getVal('char-appearance'),
    personality: getVal('char-personality'),
    notes: getVal('char-notes'),
    desire: getVal('char-desire'),
    fear: getVal('char-fear'),
    flaw: getVal('char-flaw'),
    secret: getVal('char-secret'),
    faction: getVal('char-faction'),
    origin: getVal('char-origin'),
    occupation: getVal('char-occupation'),
    birthday: getVal('char-birthday'),
    alignment: getVal('char-alignment'),
  };

  if (editingCharacterId !== null) {
    const index = characters.findIndex((c) => c.id === editingCharacterId);
    if (index !== -1) {
      characters[index] = {
        ...characters[index],
        ...characterFields,
      };
      saveCharacters();
      showToast(`✨ Updated ${characters[index].name}! 🐾`);
    }
    exitEditMode();
    return;
  }

  const newCharacter = {
    id: Date.now(),
    ...characterFields,
    relationships: [],
    chapters: [],
  };

  characters.unshift(newCharacter);
  saveCharacters();
  renderCharacters();
  form.reset();
  clearFormAnimals();
  if (storyInput && activeStoryTab !== 'all' && activeStoryTab !== '__unassigned__') {
    storyInput.value = activeStoryTab;
  }
  resetPortraitPicker();
});

renderCharacters();