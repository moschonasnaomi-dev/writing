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

const toggleMapBtn = document.getElementById('toggle-map-btn');
const closeMapBtn = document.getElementById('close-map-btn');
const resetMapLayoutBtn = document.getElementById('reset-map-layout-btn');
const mapIncludeExternalCheckbox = document.getElementById('map-include-external');
const relationshipMapSection = document.getElementById('relationship-map-section');
const mapTitleEl = document.getElementById('map-title');
const mapStage = document.getElementById('map-stage');
const mapSvg = document.getElementById('map-svg');
const mapEmpty = document.getElementById('map-empty');
const mapInspector = document.getElementById('map-inspector');

const addPresetStatsBtn = document.getElementById('add-preset-stats-btn');
const addFormStatBtn = document.getElementById('add-form-stat-btn');
const formStatsList = document.getElementById('form-stats-list');

const addFormImageBtn = document.getElementById('add-form-image-btn');
const formGalleryList = document.getElementById('form-gallery-list');

const addFormSwatchBtn = document.getElementById('add-form-swatch-btn');
const formSwatchesList = document.getElementById('form-swatches-list');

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

const lightbox = document.getElementById('image-lightbox');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const closeLightboxBtn = document.getElementById('close-lightbox-btn');

let uploadedImageData = '';
let editingCharacterId = null;
let activeStoryTab = 'all';
let glitterTrailEnabled = true;
let relationshipMapOpen = false;
let selectedMapNodeKey = null;
const mapNodePositions = new Map();
const activeCardTabs = new Map();
const editingGalleryItemIds = new Set();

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
  if (relationshipMapOpen) renderRelationshipMap();
});

function sanitizeHexColor(hex) {
  if (typeof hex !== 'string') return '#FF77B7';
  const cleaned = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) return cleaned.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  return '#FF77B7';
}

function isSafeImageSrc(src) {
  return (
    typeof src === 'string' &&
    (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:image/'))
  );
}

function clampStatValue(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return 50;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function normalizeStats(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((s, idx) => {
      if (!s || typeof s !== 'object') return null;
      const name = (s.name || '').trim();
      if (!name) return null;
      return {
        id: s.id || Date.now() + idx,
        name,
        value: clampStatValue(s.value),
      };
    })
    .filter(Boolean);
}

function normalizeSwatches(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => {
      if (!s || typeof s !== 'object') return null;
      return {
        hex: sanitizeHexColor(s.hex),
        label: (s.label || '').trim(),
      };
    })
    .filter(Boolean);
}

function normalizeGallery(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const src = (item.src || '').trim();
      if (!isSafeImageSrc(src)) return null;
      return {
        id: item.id || Date.now() + idx,
        src,
        description: (item.description || '').trim(),
      };
    })
    .filter(Boolean);
}

function normalizeCharacter(char, fallbackId) {
  return {
    id: char.id || fallbackId || Date.now(),
    name: (char.name || '').trim(),
    pronouns: (char.pronouns || '').trim(),
    story: (char.story || '').trim(),
    status: statusLabels[char.status] ? char.status : 'alive',
    role: (char.role || '').trim(),
    age: (char.age || '').trim(),
    stats: normalizeStats(char.stats),
    gallery: normalizeGallery(char.gallery),
    palette: normalizeSwatches(char.palette),
    outfitCasual: (char.outfitCasual || '').trim(),
    outfitFormal: (char.outfitFormal || '').trim(),
    outfitBattle: (char.outfitBattle || '').trim(),
    allergies: (char.allergies || '').trim(),
    favColor: (char.favColor || '').trim(),
    favPlace: (char.favPlace || '').trim(),
    instruments: (char.instruments || '').trim(),
    education: (char.education || '').trim(),
    loveInterest: (char.loveInterest || '').trim(),
    loveNote: (char.loveNote || '').trim(),
    animals: Array.isArray(char.animals) ? char.animals : [],
    powers: (char.powers || '').trim(),
    quote: (char.quote || '').trim(),
    image: char.image || '',
    appearance: (char.appearance || '').trim(),
    personality: (char.personality || '').trim(),
    notes: (char.notes || '').trim(),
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

const relEdgeStyles = {
  love: { color: '#ff2a9d', badge: '💖 Love Interest', dash: '' },
  friend: { color: '#a855f7', badge: '🐾 Friend', dash: '' },
  rival: { color: '#f59e0b', badge: '⚡ Rival', dash: '6 4' },
  family: { color: '#38bdf8', badge: '🏠 Family', dash: '' },
  other: { color: '#e879f9', badge: '✨ Bond', dash: '4 4' },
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

function showToast(message) {
  if (!statusToast) return;
  statusToast.textContent = message;
  statusToast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    statusToast.hidden = true;
  }, 4000);
}

function copyHexColor(hex) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(hex).then(() => {
      showToast(`🎨 Copied ${hex} to clipboard!`);
    }).catch(() => {
      showToast(`🎨 Color code: ${hex}`);
    });
  } else {
    showToast(`🎨 Color code: ${hex}`);
  }
}

function saveCharacters() {
  try {
    localStorage.setItem('storyCharacters', JSON.stringify(characters));
  } catch {
    showToast('⚠️ Storage is full! Try exporting a backup or using image URLs instead of large uploads.');
  }
}

// Interactive Relationship Constellation Map Logic
function setRelationshipMapOpen(open) {
  relationshipMapOpen = open;
  if (!relationshipMapSection || !toggleMapBtn) return;
  relationshipMapSection.hidden = !open;
  toggleMapBtn.setAttribute('aria-expanded', String(open));
  toggleMapBtn.classList.toggle('active-pill', open);
  if (open) {
    renderRelationshipMap();
  }
}

toggleMapBtn?.addEventListener('click', () => {
  setRelationshipMapOpen(!relationshipMapOpen);
});

closeMapBtn?.addEventListener('click', () => {
  setRelationshipMapOpen(false);
});

mapIncludeExternalCheckbox?.addEventListener('change', () => {
  selectedMapNodeKey = null;
  renderRelationshipMap();
});

resetMapLayoutBtn?.addEventListener('click', () => {
  const prefix = `${activeStoryTab}::`;
  for (const key of Array.from(mapNodePositions.keys())) {
    if (key.startsWith(prefix)) {
      mapNodePositions.delete(key);
    }
  }
  renderRelationshipMap();
});

window.addEventListener('resize', () => {
  if (relationshipMapOpen) renderRelationshipMap();
});

function jumpToCharacterCard(charId) {
  const cardEl = document.querySelector(`.character-card[data-char-id="${charId}"]`);
  if (!cardEl) {
    showToast('🐾 Clear your search or role filters to view that character card.');
    return;
  }
  cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  cardEl.classList.remove('flash-highlight');
  void cardEl.offsetWidth;
  cardEl.classList.add('flash-highlight');
}

function getStoryScopedCharacters() {
  return characters.filter((char) => {
    const charStory = (char.story || '').trim();
    if (activeStoryTab === '__unassigned__') return charStory === '';
    if (activeStoryTab !== 'all') return charStory === activeStoryTab;
    return true;
  });
}

function buildRelationshipGraphData() {
  const storyChars = getStoryScopedCharacters();
  const includeExternal = Boolean(mapIncludeExternalCheckbox?.checked);

  const nodes = [];
  const nodeByLowerName = new Map();
  const nodeByKey = new Map();

  storyChars.forEach((char) => {
    const key = `char_${char.id}`;
    const primarySrc = isSafeImageSrc(char.image)
      ? char.image
      : Array.isArray(char.gallery) && char.gallery[0]?.src
      ? char.gallery[0].src
      : '';

    const node = {
      key,
      charId: char.id,
      name: char.name,
      role: char.role || '',
      status: char.status || 'alive',
      image: isSafeImageSrc(primarySrc) ? primarySrc : '',
      isExternal: false,
    };
    nodes.push(node);
    nodeByKey.set(key, node);
    const lower = char.name.trim().toLowerCase();
    if (lower && !nodeByLowerName.has(lower)) {
      nodeByLowerName.set(lower, node);
    }
  });

  function resolveTargetNode(rawTargetName) {
    const cleanName = (rawTargetName || '').trim();
    if (!cleanName) return null;
    const lower = cleanName.toLowerCase();
    if (nodeByLowerName.has(lower)) {
      return nodeByLowerName.get(lower);
    }
    if (!includeExternal) return null;

    const extKey = `ext_${lower}`;
    if (nodeByKey.has(extKey)) {
      return nodeByKey.get(extKey);
    }
    const extNode = {
      key: extKey,
      charId: null,
      name: cleanName,
      role: 'Mentioned',
      status: 'unknown',
      image: '',
      isExternal: true,
    };
    nodes.push(extNode);
    nodeByKey.set(extKey, extNode);
    nodeByLowerName.set(lower, extNode);
    return extNode;
  }

  const edges = [];

  storyChars.forEach((char) => {
    const sourceNode = nodeByKey.get(`char_${char.id}`);
    if (!sourceNode) return;

    // 1. Check dedicated Love Interest field
    const liName = (char.loveInterest || '').trim();
    if (liName && liName.toLowerCase() !== 'none') {
      const targetNode = resolveTargetNode(liName);
      if (targetNode && targetNode.key !== sourceNode.key) {
        edges.push({
          id: `li_${char.id}_${targetNode.key}`,
          sourceKey: sourceNode.key,
          targetKey: targetNode.key,
          sourceName: sourceNode.name,
          targetName: targetNode.name,
          type: 'love',
          note: (char.loveNote || '').trim() || 'Love Interest',
        });
      }
    }

    // 2. Check Bonds & Arc relationships
    (char.relationships || []).forEach((rel) => {
      const targetNode = resolveTargetNode(rel.target);
      if (!targetNode || targetNode.key === sourceNode.key) return;
      const relType = relEdgeStyles[rel.type] ? rel.type : 'other';

      // Avoid duplicating an identical love edge if already added via loveInterest
      const isDuplicateLove =
        relType === 'love' &&
        edges.some(
          (e) =>
            e.sourceKey === sourceNode.key &&
            e.targetKey === targetNode.key &&
            e.type === 'love'
        );
      if (isDuplicateLove) return;

      edges.push({
        id: `rel_${char.id}_${rel.id}`,
        sourceKey: sourceNode.key,
        targetKey: targetNode.key,
        sourceName: sourceNode.name,
        targetName: targetNode.name,
        type: relType,
        note: (rel.note || '').trim() || (relEdgeStyles[relType]?.badge || 'Bond'),
      });
    });
  });

  // Group parallel edges between the same unordered pair so curves don't overlap
  const pairGroups = new Map();
  edges.forEach((edge) => {
    const pairId = [edge.sourceKey, edge.targetKey].sort().join('||');
    if (!pairGroups.has(pairId)) pairGroups.set(pairId, []);
    pairGroups.get(pairId).push(edge);
  });

  pairGroups.forEach((group) => {
    group.forEach((edge, idx) => {
      edge.curveIndex = idx;
      edge.curveTotal = group.length;
    });
  });

  return { nodes, edges, nodeByKey };
}

function renderMapInspector(node, edges) {
  if (!mapInspector) return;
  if (!node) {
    mapInspector.innerHTML = `<span class="muted-empty">✨ Click any character node in the constellation above to see their connections and notes.</span>`;
    return;
  }

  const connectedEdges = edges.filter(
    (e) => e.sourceKey === node.key || e.targetKey === node.key
  );

  const bondsHtml = connectedEdges.length
    ? `<div class="inspector-bonds">
        ${connectedEdges
          .map((e) => {
            const style = relEdgeStyles[e.type] || relEdgeStyles.other;
            const isOutgoing = e.sourceKey === node.key;
            const otherName = isOutgoing ? e.targetName : e.sourceName;
            const directionArrow = isOutgoing ? '→' : '←';
            return `
              <div class="inspector-chip">
                <strong>${escapeHtml(style.badge)}</strong> ${directionArrow} <strong>${escapeHtml(otherName)}</strong>
                ${e.note ? `<span>— ${escapeHtml(e.note)}</span>` : ''}
              </div>
            `;
          })
          .join('')}
      </div>`
    : `<p class="muted-empty">No logged relationships connected to ${escapeHtml(node.name)} in this story tab yet.</p>`;

  mapInspector.innerHTML = `
    <div class="inspector-header">
      <h4>${node.isExternal ? '✨' : '🐱'} ${escapeHtml(node.name)} ${node.role ? `(${escapeHtml(node.role)})` : ''}</h4>
      ${
        !node.isExternal && node.charId
          ? `<button type="button" class="toggle-mini-btn" onclick="jumpToCharacterCard(${node.charId})">Jump to Card 🐾</button>`
          : ''
      }
    </div>
    ${bondsHtml}
  `;
}

function renderRelationshipMap() {
  if (!relationshipMapOpen || !mapSvg || !mapStage) return;

  const storyLabel =
    activeStoryTab === 'all'
      ? 'All Stories'
      : activeStoryTab === '__unassigned__'
      ? 'Unassigned Characters'
      : activeStoryTab;

  if (mapTitleEl) {
    mapTitleEl.textContent = `🌌 Relationship Constellation — ${storyLabel}`;
  }

  const { nodes, edges, nodeByKey } = buildRelationshipGraphData();

  if (nodes.length === 0) {
    mapSvg.innerHTML = '';
    if (mapEmpty) {
      mapEmpty.hidden = false;
      mapEmpty.textContent =
        '🐱 No characters in this story tab yet! Add characters and log their relationships or love interests to see them connect here.';
    }
    renderMapInspector(null, []);
    return;
  }

  if (mapEmpty) mapEmpty.hidden = true;

  if (selectedMapNodeKey && !nodeByKey.has(selectedMapNodeKey)) {
    selectedMapNodeKey = null;
  }

  const rect = mapStage.getBoundingClientRect();
  const width = Math.max(rect.width || 720, 320);
  const height = Math.max(rect.height || 450, 320);
  mapSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const cx = width / 2;
  const cy = height / 2;
  const rx = Math.max(95, width * 0.34);
  const ry = Math.max(85, height * 0.32);

  // Initialize circular constellation coordinates for any unpositioned nodes
  nodes.forEach((node, idx) => {
    const posKey = `${activeStoryTab}::${node.key}`;
    if (!mapNodePositions.has(posKey)) {
      if (nodes.length === 1) {
        mapNodePositions.set(posKey, { x: cx, y: cy });
      } else {
        const angle = (idx / nodes.length) * Math.PI * 2 - Math.PI / 2;
        mapNodePositions.set(posKey, {
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
        });
      }
    }
    const pos = mapNodePositions.get(posKey);
    node.x = Math.max(46, Math.min(width - 46, pos.x));
    node.y = Math.max(46, Math.min(height - 54, pos.y));
  });

  const isNight = document.body.getAttribute('data-theme') === 'night';
  const nodeFill = isNight ? '#210c3b' : '#ffffff';

  // Defs for circular avatar clipPaths & arrow markers
  const defsParts = [
    `<defs>`,
    ...Object.entries(relEdgeStyles).map(
      ([type, st]) => `
      <marker id="arrow-${type}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${st.color}" />
      </marker>`
    ),
    ...nodes
      .filter((n) => n.image)
      .map(
        (n, i) => `
      <clipPath id="clip-node-${i}">
        <circle cx="0" cy="0" r="24" />
      </clipPath>`
      ),
    `</defs>`,
  ];

  // Subtle decorative starry constellation rings in background
  const bgRings = `
    <circle cx="${cx}" cy="${cy}" r="${Math.min(rx, ry)}" fill="none" stroke="${isNight ? 'rgba(192,132,252,0.14)' : 'rgba(168,85,247,0.14)'}" stroke-dasharray="4 6" />
    <circle cx="${cx}" cy="${cy}" r="${Math.min(rx, ry) * 0.55}" fill="none" stroke="${isNight ? 'rgba(255,42,157,0.14)' : 'rgba(255,119,183,0.18)'}" stroke-dasharray="3 6" />
  `;

  // Render edges
  const edgesSvg = edges
    .map((edge) => {
      const s = nodeByKey.get(edge.sourceKey);
      const t = nodeByKey.get(edge.targetKey);
      if (!s || !t) return '';

      const style = relEdgeStyles[edge.type] || relEdgeStyles.other;
      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      const startR = s.isExternal ? 22 : 28;
      const endR = t.isExternal ? 25 : 31;
      const x1 = s.x + ux * startR;
      const y1 = s.y + uy * startR;
      const x2 = t.x - ux * endR;
      const y2 = t.y - uy * endR;

      // Quadratic curve offset if multiple bonds connect the same pair
      const offsetStep = edge.curveTotal > 1 ? (edge.curveIndex - (edge.curveTotal - 1) / 2) * 38 : 14;
      const nx = -uy;
      const ny = ux;
      const midX = (x1 + x2) / 2 + nx * offsetStep;
      const midY = (y1 + y2) / 2 + ny * offsetStep;

      const labelX = (x1 + 2 * midX + x2) / 4;
      const labelY = (y1 + 2 * midY + y2) / 4;

      const isConnectedToSelected =
        !selectedMapNodeKey ||
        edge.sourceKey === selectedMapNodeKey ||
        edge.targetKey === selectedMapNodeKey;

      const shortBadge = style.badge;
      const pillW = Math.max(66, shortBadge.length * 6.4);

      return `
        <g class="map-edge-group ${isConnectedToSelected ? '' : 'dimmed'}" data-edge-id="${escapeHtml(edge.id)}">
          <path
            d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"
            fill="none"
            stroke="${style.color}"
            stroke-width="${edge.type === 'love' ? 3 : 2.4}"
            ${style.dash ? `stroke-dasharray="${style.dash}"` : ''}
            marker-end="url(#arrow-${edge.type})"
          />
          <rect
            class="map-edge-label-bg"
            x="${(labelX - pillW / 2).toFixed(1)}"
            y="${(labelY - 10).toFixed(1)}"
            width="${pillW.toFixed(1)}"
            height="19"
            rx="9.5"
          />
          <text
            class="map-edge-label-text"
            x="${labelX.toFixed(1)}"
            y="${(labelY + 3).toFixed(1)}"
            text-anchor="middle"
          >${escapeHtml(shortBadge)}</text>
        </g>
      `;
    })
    .join('');

  // Render nodes
  let imgClipIdx = 0;
  const connectedNodeKeys = new Set();
  if (selectedMapNodeKey) {
    connectedNodeKeys.add(selectedMapNodeKey);
    edges.forEach((e) => {
      if (e.sourceKey === selectedMapNodeKey) connectedNodeKeys.add(e.targetKey);
      if (e.targetKey === selectedMapNodeKey) connectedNodeKeys.add(e.sourceKey);
    });
  }

  const nodesSvg = nodes
    .map((node) => {
      const r = node.isExternal ? 21 : 26;
      const isSelected = node.key === selectedMapNodeKey;
      const isDimmed = selectedMapNodeKey && !connectedNodeKeys.has(node.key);
      const ringColor = node.isExternal ? '#c084fc' : '#ff2a9d';
      const displayName =
        node.name.length > 16 ? `${node.name.slice(0, 15)}…` : node.name;
      const namePillW = Math.max(58, displayName.length * 7.4 + 14);

      let avatarContent = '';
      if (node.image) {
        const clipId = `clip-node-${imgClipIdx++}`;
        avatarContent = `<image href="${escapeHtml(node.image)}" x="-24" y="-24" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`;
      } else {
        avatarContent = `<text x="0" y="6" text-anchor="middle" font-size="${node.isExternal ? 16 : 20}">${node.isExternal ? '✨' : '🐱'}</text>`;
      }

      return `
        <g
          class="map-node-group ${isSelected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''}"
          data-node-key="${escapeHtml(node.key)}"
          transform="translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})"
        >
          <circle
            class="map-node-ring"
            cx="0"
            cy="0"
            r="${r}"
            fill="${nodeFill}"
            stroke="${ringColor}"
            stroke-width="${isSelected ? 4.5 : 3}"
            ${node.isExternal ? 'stroke-dasharray="4 3"' : ''}
          />
          ${avatarContent}
          <rect
            class="map-node-name-bg"
            x="${(-namePillW / 2).toFixed(1)}"
            y="${r + 5}"
            width="${namePillW.toFixed(1)}"
            height="20"
            rx="10"
          />
          <text
            class="map-node-name-text"
            x="0"
            y="${r + 18.5}"
            text-anchor="middle"
          >${escapeHtml(displayName)}</text>
        </g>
      `;
    })
    .join('');

  mapSvg.innerHTML = `${defsParts.join('')}${bgRings}${edgesSvg}${nodesSvg}`;

  // Attach drag & click listeners to each node
  mapSvg.querySelectorAll('.map-node-group').forEach((groupEl) => {
    const nodeKey = groupEl.getAttribute('data-node-key');
    if (!nodeKey) return;

    groupEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const currentPos = mapNodePositions.get(`${activeStoryTab}::${nodeKey}`) || { x: cx, y: cy };
      let dragged = false;

      groupEl.setPointerCapture(e.pointerId);

      const onPointerMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (Math.hypot(dx, dy) > 4) dragged = true;
        if (!dragged) return;

        const nextX = Math.max(46, Math.min(width - 46, currentPos.x + dx));
        const nextY = Math.max(46, Math.min(height - 54, currentPos.y + dy));
        mapNodePositions.set(`${activeStoryTab}::${nodeKey}`, { x: nextX, y: nextY });
        groupEl.setAttribute('transform', `translate(${nextX.toFixed(1)}, ${nextY.toFixed(1)})`);
      };

      const onPointerUp = () => {
        groupEl.removeEventListener('pointermove', onPointerMove);
        groupEl.removeEventListener('pointerup', onPointerUp);
        if (!dragged) {
          selectedMapNodeKey = selectedMapNodeKey === nodeKey ? null : nodeKey;
        }
        renderRelationshipMap();
      };

      groupEl.addEventListener('pointermove', onPointerMove);
      groupEl.addEventListener('pointerup', onPointerUp);
    });
  });

  // Clicking empty background clears node selection
  mapSvg.onclick = (e) => {
    if (e.target === mapSvg && selectedMapNodeKey) {
      selectedMapNodeKey = null;
      renderRelationshipMap();
    }
  };

  const selectedNode = selectedMapNodeKey ? nodeByKey.get(selectedMapNodeKey) : null;
  renderMapInspector(selectedNode, edges);
}

// Form Glitter Stat Builder Helpers
const classicStatNames = ['Magic', 'Strength', 'Intelligence', 'Charisma', 'Stealth'];

function appendFormStatRow(stat = {}) {
  if (!formStatsList) return;
  const row = document.createElement('div');
  row.className = 'form-stat-row';
  row.dataset.statId = stat.id || String(Date.now() + Math.floor(Math.random() * 1000));
  const initialVal = stat.value !== undefined ? clampStatValue(stat.value) : 70;

  row.innerHTML = `
    <input type="text" class="stat-name-input" list="stat-presets" placeholder="Stat name (e.g., Magic)" value="${escapeHtml(stat.name || '')}" required />
    <input type="range" class="stat-range-slider" min="0" max="100" step="5" value="${initialVal}" />
    <span class="stat-val-readout">${initialVal}%</span>
    <button type="button" class="small-delete remove-form-stat" title="Remove stat">✕</button>
  `;

  const slider = row.querySelector('.stat-range-slider');
  const readout = row.querySelector('.stat-val-readout');
  slider?.addEventListener('input', () => {
    if (readout) readout.textContent = `${slider.value}%`;
  });

  row.querySelector('.remove-form-stat')?.addEventListener('click', () => {
    row.remove();
  });

  formStatsList.appendChild(row);
}

function getFormStats() {
  if (!formStatsList) return [];
  const rows = Array.from(formStatsList.querySelectorAll('.form-stat-row'));
  return rows
    .map((row, idx) => {
      const name = (row.querySelector('.stat-name-input')?.value || '').trim();
      const value = clampStatValue(row.querySelector('.stat-range-slider')?.value ?? 50);
      if (!name) return null;
      return {
        id: Number(row.dataset.statId) || Date.now() + idx,
        name,
        value,
      };
    })
    .filter(Boolean);
}

function clearFormStats() {
  if (formStatsList) formStatsList.innerHTML = '';
}

addFormStatBtn?.addEventListener('click', () => {
  const existingNames = new Set(
    Array.from(formStatsList?.querySelectorAll('.stat-name-input') || []).map((i) =>
      i.value.trim().toLowerCase()
    )
  );
  const nextSuggestion =
    classicStatNames.find((name) => !existingNames.has(name.toLowerCase())) || '';
  appendFormStatRow({ name: nextSuggestion, value: 70 });
});

addPresetStatsBtn?.addEventListener('click', () => {
  const existingNames = new Set(
    Array.from(formStatsList?.querySelectorAll('.stat-name-input') || []).map((i) =>
      i.value.trim().toLowerCase()
    )
  );
  classicStatNames.forEach((name) => {
    if (!existingNames.has(name.toLowerCase())) {
      appendFormStatRow({ name, value: 65 });
    }
  });
});

// Lightbox Modal Controls
function openLightbox(charId, imgId) {
  const char = characters.find((c) => c.id === charId);
  if (!char || !lightbox || !lightboxImg || !lightboxCaption || !lightboxTitle) return;
  const item = (char.gallery || []).find((g) => g.id === imgId);
  if (!item || !isSafeImageSrc(item.src)) return;

  lightboxTitle.textContent = `🖼️ ${char.name}`;
  lightboxImg.src = item.src;
  lightboxImg.alt = item.description || char.name;
  lightboxCaption.textContent = item.description || 'No description added for this image.';
  lightbox.hidden = false;
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  if (lightboxImg) lightboxImg.src = '';
}

closeLightboxBtn?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
    closeLightbox();
  }
});

// Resize uploaded image to keep localStorage lightweight
function resizeImageFile(file, maxSize = 420) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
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
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Form Multi-Image Gallery Builder Helpers
function appendFormGalleryRow(item = {}) {
  if (!formGalleryList) return;
  const row = document.createElement('div');
  row.className = 'form-gallery-row';
  row.dataset.galleryId = item.id || String(Date.now() + Math.floor(Math.random() * 1000));
  row.dataset.uploadedSrc = item.src && item.src.startsWith('data:image/') ? item.src : '';

  const initialUrl = item.src && !item.src.startsWith('data:image/') ? item.src : '';
  const fileInputId = `gallery-file-${row.dataset.galleryId}`;

  row.innerHTML = `
    <div class="gallery-thumb-preview">🖼️</div>
    <div class="gallery-row-fields">
      <div class="gallery-row-source">
        <input type="url" class="gallery-url-input" placeholder="Paste image URL (https://...)" value="${escapeHtml(initialUrl)}" />
        <label for="${fileInputId}" class="upload-pill">📷 Upload</label>
        <input type="file" id="${fileInputId}" class="gallery-file-input" accept="image/*" hidden />
      </div>
      <textarea class="gallery-desc-input" rows="2" placeholder="Describe this image (e.g., Casual outfit reference, magic form, scene in Ch. 4)...">${escapeHtml(item.description || '')}</textarea>
    </div>
    <button type="button" class="small-delete remove-form-gallery" title="Remove image">✕</button>
  `;

  const previewEl = row.querySelector('.gallery-thumb-preview');
  const urlInput = row.querySelector('.gallery-url-input');
  const fileInput = row.querySelector('.gallery-file-input');

  function updateRowThumb(src) {
    if (!previewEl) return;
    if (isSafeImageSrc(src)) {
      previewEl.innerHTML = `<img src="${escapeHtml(src)}" alt="Gallery preview" />`;
    } else {
      previewEl.textContent = '🖼️';
    }
  }

  if (item.src) updateRowThumb(item.src);

  urlInput?.addEventListener('input', () => {
    row.dataset.uploadedSrc = '';
    if (fileInput) fileInput.value = '';
    updateRowThumb(urlInput.value.trim());
  });

  fileInput?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 450);
      row.dataset.uploadedSrc = dataUrl;
      if (urlInput) urlInput.value = '';
      updateRowThumb(dataUrl);
    } catch {
      showToast('⚠️ Could not read that image file.');
    }
  });

  row.querySelector('.remove-form-gallery')?.addEventListener('click', () => {
    row.remove();
  });

  formGalleryList.appendChild(row);
}

function getFormGallery() {
  if (!formGalleryList) return [];
  const rows = Array.from(formGalleryList.querySelectorAll('.form-gallery-row'));
  return rows
    .map((row, idx) => {
      const uploaded = row.dataset.uploadedSrc || '';
      const urlVal = (row.querySelector('.gallery-url-input')?.value || '').trim();
      const src = uploaded || urlVal;
      const description = (row.querySelector('.gallery-desc-input')?.value || '').trim();
      if (!isSafeImageSrc(src)) return null;
      return {
        id: Number(row.dataset.galleryId) || Date.now() + idx,
        src,
        description,
      };
    })
    .filter(Boolean);
}

function clearFormGallery() {
  if (formGalleryList) formGalleryList.innerHTML = '';
}

addFormImageBtn?.addEventListener('click', () => appendFormGalleryRow());

// Form Color Swatch Builder Helpers
const defaultSwatchPresets = [
  { hex: '#FF77B7', label: 'Primary' },
  { hex: '#A855F7', label: 'Accent' },
  { hex: '#1E1B4B', label: 'Shadow' },
];

function appendFormSwatchRow(swatch = {}) {
  if (!formSwatchesList) return;
  const initialHex = sanitizeHexColor(swatch.hex || '#FF77B7');
  const row = document.createElement('div');
  row.className = 'form-swatch-row';

  row.innerHTML = `
    <input type="color" class="swatch-color-picker" value="${initialHex}" title="Pick swatch color" />
    <input type="text" class="swatch-hex-input" value="${initialHex}" maxlength="7" placeholder="#FF77B7" />
    <input type="text" class="swatch-label-input" value="${escapeHtml(swatch.label || '')}" placeholder="e.g., Eyes, Cloak" />
    <button type="button" class="small-delete remove-form-swatch" title="Remove color">✕</button>
  `;

  const picker = row.querySelector('.swatch-color-picker');
  const hexInput = row.querySelector('.swatch-hex-input');

  picker?.addEventListener('input', () => {
    if (hexInput) hexInput.value = picker.value.toUpperCase();
  });

  hexInput?.addEventListener('input', () => {
    const val = hexInput.value.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(val) && picker) {
      picker.value = sanitizeHexColor(val);
    }
  });

  row.querySelector('.remove-form-swatch')?.addEventListener('click', () => {
    row.remove();
  });

  formSwatchesList.appendChild(row);
}

function getFormSwatches() {
  if (!formSwatchesList) return [];
  const rows = Array.from(formSwatchesList.querySelectorAll('.form-swatch-row'));
  return rows.map((row) => {
    const hexRaw = row.querySelector('.swatch-hex-input')?.value || row.querySelector('.swatch-color-picker')?.value || '#FF77B7';
    const label = (row.querySelector('.swatch-label-input')?.value || '').trim();
    return {
      hex: sanitizeHexColor(hexRaw),
      label,
    };
  });
}

function clearFormSwatches() {
  if (formSwatchesList) formSwatchesList.innerHTML = '';
}

addFormSwatchBtn?.addEventListener('click', () => {
  const existingCount = formSwatchesList?.querySelectorAll('.form-swatch-row').length || 0;
  const preset = defaultSwatchPresets[existingCount % defaultSwatchPresets.length];
  appendFormSwatchRow({ hex: preset.hex, label: '' });
});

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
    uploadedImageData = await resizeImageFile(file, 300);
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

  clearFormStats();
  (char.stats || []).forEach((st) => appendFormStatRow(st));

  clearFormGallery();
  (char.gallery || []).forEach((imgItem) => appendFormGalleryRow(imgItem));

  clearFormSwatches();
  (char.palette || []).forEach((sw) => appendFormSwatchRow(sw));
  setVal('char-outfit-casual', char.outfitCasual || '');
  setVal('char-outfit-formal', char.outfitFormal || '');
  setVal('char-outfit-battle', char.outfitBattle || '');

  setVal('char-fav-color', char.favColor || '');
  setVal('char-fav-place', char.favPlace || '');
  setVal('char-allergies', char.allergies || '');
  setVal('char-instruments', char.instruments || '');
  setVal('char-education', char.education || '');

  setVal('char-love-interest', char.loveInterest || '');
  setVal('char-love-note', char.loveNote || '');
  setVal('char-powers', char.powers || '');
  setVal('char-quote', char.quote || '');
  setVal('char-appearance', char.appearance || '');
  setVal('char-personality', char.personality || '');
  setVal('char-notes', char.notes || '');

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
  clearFormStats();
  clearFormGallery();
  clearFormSwatches();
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
  selectedMapNodeKey = null;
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

  if (relationshipMapOpen) {
    renderRelationshipMap();
  }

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
      char.outfitCasual,
      char.outfitFormal,
      char.outfitBattle,
      char.allergies,
      char.favColor,
      char.favPlace,
      char.instruments,
      char.education,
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
      ...(char.stats || []).map((st) => st.name),
      ...(char.gallery || []).map((g) => g.description),
      ...(char.palette || []).map((s) => `${s.hex} ${s.label}`),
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
    card.dataset.charId = String(char.id);
    if (char.id === editingCharacterId) {
      card.classList.add('being-edited');
    }

    const currentTab = activeCardTabs.get(char.id) || 'profile';
    const charStory = (char.story || '').trim();
    const charPronouns = (char.pronouns || '').trim();
    const meta = [char.role, char.age].filter(Boolean).join(' • ');
    const charStatus = char.status || 'alive';
    const statusText = statusLabels[charStatus] || '✨ Alive';

    const gallery = Array.isArray(char.gallery) ? char.gallery : [];
    const primaryImageSrc = isSafeImageSrc(char.image)
      ? char.image
      : gallery[0]?.src || '';

    const avatarHtml = isSafeImageSrc(primaryImageSrc)
      ? `<img class="char-avatar" src="${escapeHtml(primaryImageSrc)}" alt="${escapeHtml(char.name)}" onerror="this.outerHTML='<div class=\\'char-avatar-fallback\\'>🐱</div>'" />`
      : `<div class="char-avatar-fallback">🐱</div>`;

    const stats = Array.isArray(char.stats) ? char.stats : [];
    const statsHtml = `
      <div class="char-stats-block">
        <div class="stats-block-header">
          <h4>📊 Glitter Stats</h4>
          <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('stat-form-${char.id}')">+ Stat</button>
        </div>

        <form id="stat-form-${char.id}" class="mini-form" onsubmit="addStatToCard(event, ${char.id})">
          <input type="text" name="statName" list="stat-presets" placeholder="Stat name (e.g., Magic, Strength, Sarcasm)" required />
          <div class="mini-stat-slider-row">
            <input type="range" name="statValue" class="stat-range-slider" min="0" max="100" step="5" value="75" oninput="this.nextElementSibling.textContent = this.value + '%'" />
            <span class="stat-val-readout">75%</span>
          </div>
          <button type="submit" class="mini-save-btn">Save Stat Bar ✨</button>
        </form>

        ${
          stats.length
            ? `<div class="stat-bars-list">
                ${stats
                  .map(
                    (st) => `
                  <div class="stat-bar-item">
                    <div class="stat-bar-top">
                      <span class="stat-bar-name">${escapeHtml(st.name)}</span>
                      <span class="stat-bar-right">
                        <span class="stat-bar-score">${clampStatValue(st.value)}%</span>
                        <button type="button" class="small-delete" onclick="deleteStat(${char.id}, ${st.id})" title="Remove stat">✕</button>
                      </span>
                    </div>
                    <div class="stat-bar-track" role="progressbar" aria-label="${escapeHtml(st.name)}" aria-valuenow="${clampStatValue(st.value)}" aria-valuemin="0" aria-valuemax="100">
                      <div class="stat-bar-fill" style="width: ${clampStatValue(st.value)}%;"></div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<p class="muted-empty">No stats added yet—click “+ Stat” to add Magic, Strength, or custom rating bars!</p>`
        }
      </div>
    `;

    const palette = Array.isArray(char.palette) ? char.palette : [];
    const animals = Array.isArray(char.animals) ? char.animals : [];

    const galleryHtml = gallery.length
      ? `<div class="card-gallery-grid">
          ${gallery
            .map((item) => {
              const isEditingCaption = editingGalleryItemIds.has(item.id);
              return `
                <div class="gallery-card-item">
                  <div class="gallery-img-wrap" onclick="openLightbox(${char.id}, ${item.id})" title="Click to enlarge">
                    <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.description || char.name)}" />
                    <div class="gallery-item-actions" onclick="event.stopPropagation()">
                      <button type="button" class="gallery-overlay-btn" onclick="toggleGalleryDescEdit(${item.id})" title="Edit description">✏️</button>
                      <button type="button" class="gallery-overlay-btn" onclick="deleteGalleryItem(${char.id}, ${item.id})" title="Remove image">✕</button>
                    </div>
                  </div>
                  <div class="gallery-caption-area">
                    ${
                      isEditingCaption
                        ? `<form class="inline-desc-edit" onsubmit="saveGalleryItemDesc(event, ${char.id}, ${item.id})">
                            <textarea name="description" rows="2" placeholder="Describe this image...">${escapeHtml(item.description || '')}</textarea>
                            <button type="submit" class="mini-save-btn">Save ✨</button>
                          </form>`
                        : item.description
                        ? `<p>${escapeHtml(item.description)}</p>`
                        : `<p class="muted-empty">No description yet.</p>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>`
      : `<p class="muted-empty">No gallery images yet—click “+ Add Image” above to upload art or paste image URLs with descriptions!</p>`;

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
    const hasOutfits = char.outfitCasual || char.outfitFormal || char.outfitBattle;
    const hasDaily = char.allergies || char.favColor || char.favPlace || char.instruments || char.education;

    let tabContentHtml = '';

    if (currentTab === 'profile') {
      tabContentHtml = `
        <div class="card-tab-panel">
          ${char.quote ? `<blockquote class="char-quote">“${escapeHtml(char.quote)}”</blockquote>` : ''}
          ${statsHtml}
          ${char.powers ? `<p class="char-powers"><strong>⚡ Powers / Abilities:</strong> ${escapeHtml(char.powers)}</p>` : ''}
          ${char.appearance ? `<p class="char-detail"><strong>Appearance:</strong> ${escapeHtml(char.appearance)}</p>` : ''}
          ${char.personality ? `<p class="char-detail"><strong>Personality:</strong> ${escapeHtml(char.personality)}</p>` : ''}
          ${char.notes ? `<p class="char-detail"><strong>Notes:</strong> ${escapeHtml(char.notes)}</p>` : ''}
          ${!char.quote && !stats.length && !char.powers && !char.appearance && !char.personality && !char.notes ? `<p class="muted-empty">No bio details yet—click ✏️ to fill in their appearance, powers, or notes.</p>` : ''}
        </div>
      `;
    } else if (currentTab === 'gallery') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>🖼️ Image Gallery</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('gallery-form-${char.id}')">+ Add Image</button>
          </div>

          <form id="gallery-form-${char.id}" class="mini-form" onsubmit="addGalleryItemToCard(event, ${char.id})">
            <input type="url" name="imageUrl" placeholder="Paste image URL (https://...) or choose file below" />
            <input type="file" name="imageFile" accept="image/*" />
            <textarea name="description" rows="2" placeholder="Description for this image (e.g., Formal outfit, younger self, magic form)..."></textarea>
            <button type="submit" class="mini-save-btn">Save to Gallery ✨</button>
          </form>

          ${galleryHtml}
        </div>
      `;
    } else if (currentTab === 'wardrobe') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>👗 Wardrobe & Color Palette</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('wardrobe-form-${char.id}')">✏️ Edit</button>
          </div>

          <form id="wardrobe-form-${char.id}" class="mini-form" onsubmit="updateWardrobe(event, ${char.id})">
            <span class="mini-form-label">🎨 Add a Signature Color Swatch (Optional)</span>
            <div class="mini-swatch-row">
              <input type="color" name="newHexPicker" value="#FF77B7" class="swatch-color-picker" oninput="this.nextElementSibling.value = this.value.toUpperCase()" />
              <input type="text" name="newHex" placeholder="#FF77B7" maxlength="7" class="swatch-hex-input" />
              <input type="text" name="newHexLabel" placeholder="Label (e.g., Eyes, Cloak)" class="swatch-label-input" />
            </div>

            <span class="mini-form-label">👕 Outfits</span>
            <textarea name="outfitCasual" rows="2" placeholder="Casual outfit...">${escapeHtml(char.outfitCasual || '')}</textarea>
            <textarea name="outfitFormal" rows="2" placeholder="Formal / Gala outfit...">${escapeHtml(char.outfitFormal || '')}</textarea>
            <textarea name="outfitBattle" rows="2" placeholder="Battle gear / Mission outfit...">${escapeHtml(char.outfitBattle || '')}</textarea>
            <button type="submit" class="mini-save-btn">Save Wardrobe ✨</button>
          </form>

          <div class="palette-strip-box">
            <span class="palette-strip-label">🎨 Signature Color Palette (click a swatch to copy hex)</span>
            ${
              palette.length
                ? `<div class="palette-strip">
                    ${palette
                      .map(
                        (sw, swIdx) => `
                      <div class="swatch-chip" onclick="copyHexColor('${escapeHtml(sw.hex)}')" title="Click to copy ${escapeHtml(sw.hex)}">
                        <span class="swatch-dot" style="background: ${escapeHtml(sw.hex)};"></span>
                        ${sw.label ? `<span>${escapeHtml(sw.label)}</span>` : ''}
                        <span class="swatch-hex">${escapeHtml(sw.hex)}</span>
                        <button type="button" class="small-delete" onclick="event.stopPropagation(); deleteSwatch(${char.id}, ${swIdx})" title="Remove color">✕</button>
                      </div>`
                      )
                      .join('')}
                  </div>`
                : `<p class="muted-empty">No color swatches added yet—click Edit above to pick signature colors!</p>`
            }
          </div>

          ${
            hasOutfits
              ? `
                ${
                  char.outfitCasual
                    ? `<div class="outfit-card casual">
                        <div class="outfit-title">👕 Casual Outfit</div>
                        <p class="outfit-desc">${escapeHtml(char.outfitCasual)}</p>
                      </div>`
                    : ''
                }
                ${
                  char.outfitFormal
                    ? `<div class="outfit-card formal">
                        <div class="outfit-title">✨ Formal / Gala Outfit</div>
                        <p class="outfit-desc">${escapeHtml(char.outfitFormal)}</p>
                      </div>`
                    : ''
                }
                ${
                  char.outfitBattle
                    ? `<div class="outfit-card battle">
                        <div class="outfit-title">⚔️ Battle Gear / Mission</div>
                        <p class="outfit-desc">${escapeHtml(char.outfitBattle)}</p>
                      </div>`
                    : ''
                }
              `
              : `<p class="muted-empty">No outfits described yet—click Edit above to add Casual, Formal, or Battle Gear!</p>`
          }
        </div>
      `;
    } else if (currentTab === 'daily') {
      tabContentHtml = `
        <div class="card-tab-panel">
          <div class="section-header">
            <h4>☕ Daily Life</h4>
            <button type="button" class="toggle-mini-btn" onclick="toggleMiniForm('daily-form-${char.id}')">✏️ Edit</button>
          </div>

          <form id="daily-form-${char.id}" class="mini-form" onsubmit="updateDailyLife(event, ${char.id})">
            <input type="text" name="favColor" placeholder="What is their favourite colour?" value="${escapeHtml(char.favColor || '')}" />
            <input type="text" name="favPlace" placeholder="What is their favourite place to be?" value="${escapeHtml(char.favPlace || '')}" />
            <input type="text" name="allergies" placeholder="Do they have any allergies?" value="${escapeHtml(char.allergies || '')}" />
            <input type="text" name="instruments" placeholder="Do they play any instruments?" value="${escapeHtml(char.instruments || '')}" />
            <input type="text" name="education" placeholder="What is their educational background?" value="${escapeHtml(char.education || '')}" />
            <button type="submit" class="mini-save-btn">Save Daily Life ✨</button>
          </form>

          ${
            hasDaily
              ? `<div class="daily-grid">
                  <div class="daily-item">
                    <span class="daily-label">🎨 Favourite Colour</span>
                    <span class="daily-value">${escapeHtml(char.favColor || '—')}</span>
                  </div>
                  <div class="daily-item">
                    <span class="daily-label">🤧 Allergies</span>
                    <span class="daily-value">${escapeHtml(char.allergies || '—')}</span>
                  </div>
                  <div class="daily-item full-span">
                    <span class="daily-label">📍 Favourite Place to Be</span>
                    <span class="daily-value">${escapeHtml(char.favPlace || '—')}</span>
                  </div>
                  <div class="daily-item">
                    <span class="daily-label">🎶 Instruments</span>
                    <span class="daily-value">${escapeHtml(char.instruments || '—')}</span>
                  </div>
                  <div class="daily-item">
                    <span class="daily-label">🎓 Educational Background</span>
                    <span class="daily-value">${escapeHtml(char.education || '—')}</span>
                  </div>
                </div>`
              : `<p class="muted-empty">No daily life details yet—click Edit above to add their favourite colour, place, allergies, instruments, or education!</p>`
          }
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
        <button type="button" class="card-tab-btn ${currentTab === 'gallery' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'gallery')">🖼️ Gallery${gallery.length ? ` (${gallery.length})` : ''}</button>
        <button type="button" class="card-tab-btn ${currentTab === 'wardrobe' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'wardrobe')">👗 Wardrobe</button>
        <button type="button" class="card-tab-btn ${currentTab === 'daily' ? 'active' : ''}" onclick="switchCardTab(${char.id}, 'daily')">☕ Daily Life</button>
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

// Card Glitter Stat Actions
function addStatToCard(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  const statName = (formEl.statName?.value || '').trim();
  if (!statName) return;
  const statValue = clampStatValue(formEl.statValue?.value ?? 75);

  if (!Array.isArray(char.stats)) char.stats = [];
  const existing = char.stats.find((s) => s.name.toLowerCase() === statName.toLowerCase());
  if (existing) {
    existing.name = statName;
    existing.value = statValue;
  } else {
    char.stats.push({
      id: Date.now(),
      name: statName,
      value: statValue,
    });
  }

  saveCharacters();
  renderCharacters();
}

function deleteStat(charId, statId) {
  const char = characters.find((c) => c.id === charId);
  if (!char || !Array.isArray(char.stats)) return;

  char.stats = char.stats.filter((s) => s.id !== statId);
  saveCharacters();
  renderCharacters();
}

// Card Gallery Actions
async function addGalleryItemToCard(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  const urlVal = (formEl.imageUrl?.value || '').trim();
  const file = formEl.imageFile?.files?.[0];
  const description = (formEl.description?.value || '').trim();

  let src = '';
  if (file) {
    try {
      src = await resizeImageFile(file, 450);
    } catch {
      showToast('⚠️ Could not read that image file.');
      return;
    }
  } else if (isSafeImageSrc(urlVal)) {
    src = urlVal;
  }

  if (!src) {
    showToast('🖼️ Please paste a valid image URL or upload an image file.');
    return;
  }

  if (!Array.isArray(char.gallery)) char.gallery = [];
  char.gallery.push({
    id: Date.now(),
    src,
    description,
  });

  saveCharacters();
  renderCharacters();
}

function toggleGalleryDescEdit(imgId) {
  if (editingGalleryItemIds.has(imgId)) {
    editingGalleryItemIds.delete(imgId);
  } else {
    editingGalleryItemIds.add(imgId);
  }
  renderCharacters();
}

function saveGalleryItemDesc(event, charId, imgId) {
  event.preventDefault();
  const char = characters.find((c) => c.id === charId);
  if (!char || !Array.isArray(char.gallery)) return;

  const item = char.gallery.find((g) => g.id === imgId);
  if (item) {
    item.description = (event.target.description?.value || '').trim();
  }
  editingGalleryItemIds.delete(imgId);
  saveCharacters();
  renderCharacters();
}

function deleteGalleryItem(charId, imgId) {
  const char = characters.find((c) => c.id === charId);
  if (!char || !Array.isArray(char.gallery)) return;

  char.gallery = char.gallery.filter((g) => g.id !== imgId);
  editingGalleryItemIds.delete(imgId);
  saveCharacters();
  renderCharacters();
}

function updateWardrobe(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  if (!Array.isArray(char.palette)) char.palette = [];

  const typedHex = (formEl.newHex?.value || '').trim();
  const label = (formEl.newHexLabel?.value || '').trim();
  if (typedHex || label) {
    const hexSource = typedHex || formEl.newHexPicker?.value || '#FF77B7';
    char.palette.push({
      hex: sanitizeHexColor(hexSource),
      label,
    });
  }

  char.outfitCasual = formEl.outfitCasual.value.trim();
  char.outfitFormal = formEl.outfitFormal.value.trim();
  char.outfitBattle = formEl.outfitBattle.value.trim();

  saveCharacters();
  renderCharacters();
}

function deleteSwatch(charId, swatchIndex) {
  const char = characters.find((c) => c.id === charId);
  if (!char || !Array.isArray(char.palette)) return;

  char.palette.splice(swatchIndex, 1);
  saveCharacters();
  renderCharacters();
}

function updateDailyLife(event, charId) {
  event.preventDefault();
  const formEl = event.target;
  const char = characters.find((c) => c.id === charId);
  if (!char) return;

  char.favColor = formEl.favColor.value.trim();
  char.favPlace = formEl.favPlace.value.trim();
  char.allergies = formEl.allergies.value.trim();
  char.instruments = formEl.instruments.value.trim();
  char.education = formEl.education.value.trim();

  saveCharacters();
  renderCharacters();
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
    stats: getFormStats(),
    gallery: getFormGallery(),
    palette: getFormSwatches(),
    outfitCasual: getVal('char-outfit-casual'),
    outfitFormal: getVal('char-outfit-formal'),
    outfitBattle: getVal('char-outfit-battle'),
    favColor: getVal('char-fav-color'),
    favPlace: getVal('char-fav-place'),
    allergies: getVal('char-allergies'),
    instruments: getVal('char-instruments'),
    education: getVal('char-education'),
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
  clearFormStats();
  clearFormGallery();
  clearFormSwatches();
  clearFormAnimals();
  if (storyInput && activeStoryTab !== 'all' && activeStoryTab !== '__unassigned__') {
    storyInput.value = activeStoryTab;
  }
  resetPortraitPicker();
});

renderCharacters();