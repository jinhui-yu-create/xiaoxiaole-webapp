/*
 * 消消乐 (Match-3) learning game
 * This game helps learners practice HSK vocabulary by matching
 * Chinese characters. Each tile shows the character with its pinyin
 * underneath. Swap adjacent tiles to make rows or columns of three
 * or more identical characters. Clear enough tiles to pass each
 * level and read a fun story along the way!
 */

// Define game levels and vocabulary. Each level includes a name,
// a short story, and an array of vocabulary words (character/pinyin/english).
// The English translations provide meaning hints and are used to
// allow matches based on pinyin, character or English.
const levels = [
  {
    name: '第1关: 家人 (Family & Friends)',
    story:
      '小明要和家人朋友见面啦！帮助他记住这些词语，让他和亲人朋友打招呼吧。',
    words: [
      { character: '爸爸', pinyin: 'bàba', english: 'dad' },
      { character: '妈妈', pinyin: 'māma', english: 'mom' },
      { character: '爱', pinyin: 'ài', english: 'love' },
      { character: '家', pinyin: 'jiā', english: 'home' },
      { character: '儿子', pinyin: 'érzi', english: 'son' },
      { character: '朋友', pinyin: 'péngyou', english: 'friend' }
    ]
  },
  {
    name: '第2关: 食物 (Food & Drinks)',
    story:
      '小明饿了！他去餐厅和市场买吃的。匹配这些美味的词语，帮他准备一顿丰盛的饭菜。',
    words: [
      { character: '菜', pinyin: 'cài', english: 'dish' },
      { character: '米饭', pinyin: 'mǐfàn', english: 'rice' },
      { character: '茶', pinyin: 'chá', english: 'tea' },
      { character: '水', pinyin: 'shuǐ', english: 'water' },
      { character: '水果', pinyin: 'shuǐguǒ', english: 'fruit' },
      { character: '苹果', pinyin: 'píngguǒ', english: 'apple' }
    ]
  },
  {
    name: '第3关: 地点 (Places)',
    story:
      '小明想去城市里转转！通过匹配这些地点词语，帮助他找到路吧。',
    words: [
      { character: '北京', pinyin: 'Běijīng', english: 'Beijing' },
      { character: '学校', pinyin: 'xuéxiào', english: 'school' },
      { character: '饭店', pinyin: 'fàndiàn', english: 'restaurant' },
      { character: '商店', pinyin: 'shāngdiàn', english: 'shop' },
      { character: '公园', pinyin: 'gōngyuán', english: 'park' },
      { character: '火车站', pinyin: 'huǒchēzhàn', english: 'train station' }
    ]
  },
  {
    name: '第4关: 交通 (Transportation)',
    story:
      '小明要出行啦！通过匹配这些交通工具词语，帮助他选择合适的交通方式。',
    words: [
      { character: '出租车', pinyin: 'chūzūchē', english: 'taxi' },
      { character: '飞机', pinyin: 'fēijī', english: 'airplane' },
      { character: '火车', pinyin: 'huǒchē', english: 'train' },
      { character: '汽车', pinyin: 'qìchē', english: 'car' },
      { character: '自行车', pinyin: 'zìxíngchē', english: 'bicycle' },
      { character: '船', pinyin: 'chuán', english: 'boat' }
    ]
  },
  {
    name: '第5关: 形容词 (Adjectives)',
    story:
      '小明的心情怎么样？匹配这些形容词，看看他的感受吧！',
    words: [
      { character: '大', pinyin: 'dà', english: 'big' },
      { character: '小', pinyin: 'xiǎo', english: 'small' },
      { character: '高兴', pinyin: 'gāoxìng', english: 'happy' },
      { character: '漂亮', pinyin: 'piàoliang', english: 'pretty' },
      { character: '冷', pinyin: 'lěng', english: 'cold' },
      { character: '热', pinyin: 'rè', english: 'hot' }
    ]
  }
];

let currentLevel = 0;
let score = 0;
const targetScore = 50; // score threshold to complete a level
const boardSize = 8;
let grid = [];
// For each cell, store which type of representation to display ('character','pinyin','english').
let displayGrid = [];

// List of possible display types for tiles. Each tile randomly selects one
// of these. The match rule uses the displayed text rather than the underlying
// vocabulary index.
const displayTypes = ['character', 'pinyin', 'english'];

// Cache DOM elements
const boardEl = document.getElementById('board');
const levelTitleEl = document.getElementById('level-title');
const storyEl = document.getElementById('story');
const levelIndicatorEl = document.getElementById('level-indicator');
const scoreEl = document.getElementById('score');
const nextLevelBtn = document.getElementById('next-level');

// Predefine a palette of cheerful colors. Colors repeat if more words than colors.
const colorPalette = [
  '#e74c3c', // red
  '#f39c12', // orange
  '#27ae60', // green
  '#2980b9', // blue
  '#8e44ad', // purple
  '#d35400' // dark orange
];

// Initialize and start the current level
function startLevel() {
  const level = levels[currentLevel];
  score = 0;
  scoreEl.textContent = score;
  // update header and story
  levelTitleEl.textContent = level.name;
  storyEl.textContent = level.story;
  levelIndicatorEl.textContent = `第${currentLevel + 1}关 / 共${levels.length}关`;
  nextLevelBtn.style.display = 'none';
  // initialize grid and render
  initGrid(level.words.length);
  renderGrid();
  // remove any accidental starting matches
  removeInitialMatches();
}

// Initialize the grid with random indices for the current level's vocabulary
function initGrid(numWords) {
  grid = new Array(boardSize).fill(null).map(() => new Array(boardSize).fill(null));
  displayGrid = new Array(boardSize).fill(null).map(() => new Array(boardSize).fill(null));
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      grid[r][c] = Math.floor(Math.random() * numWords);
      // Assign a random display type for this cell
      displayGrid[r][c] = displayTypes[Math.floor(Math.random() * displayTypes.length)];
    }
  }
}

// Remove starting matches to avoid immediate eliminations
function removeInitialMatches() {
  let matches = findAllMatches();
  while (matches.length > 0) {
    // Replace matched cells with new random values
    matches.forEach(pos => {
      const numWords = levels[currentLevel].words.length;
      grid[pos.row][pos.col] = Math.floor(Math.random() * numWords);
      // Also assign a new random display type to avoid accidental match chains
      displayGrid[pos.row][pos.col] = displayTypes[Math.floor(Math.random() * displayTypes.length)];
    });
    matches = findAllMatches();
  }
  // Update the UI to reflect any changes
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      updateTile(r, c);
    }
  }
}

// Render the entire grid
function renderGrid() {
  boardEl.style.gridTemplateColumns = `repeat(${boardSize}, 70px)`;
  boardEl.innerHTML = '';
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const cellIdx = grid[r][c];
      const word = levels[currentLevel].words[cellIdx];
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.style.backgroundColor = getColor(cellIdx);
      tile.dataset.row = r;
      tile.dataset.col = c;
      // Create initial random display type if not already set (for new level)
      if (!displayGrid[r] || !displayGrid[r][c]) {
        displayGrid[r] = displayGrid[r] || [];
        displayGrid[r][c] = displayTypes[Math.floor(Math.random() * displayTypes.length)];
      }
      const type = displayGrid[r][c];
      const main = getDisplayString(cellIdx, type);
      // Only display one representation per tile
      tile.innerHTML = `<div class="main">${main}</div>`;
      tile.addEventListener('click', handleTileClick);
      boardEl.appendChild(tile);
    }
  }
}

// Get a color based on the index using the palette
function getColor(idx) {
  return colorPalette[idx % colorPalette.length];
}

// Given a vocabulary index and a display type, return the string that will
// appear prominently on the tile. This allows matching based on pinyin,
// character or English depending on what the tile currently displays.
function getDisplayString(vocabIdx, type) {
  const word = levels[currentLevel].words[vocabIdx];
  switch (type) {
    case 'pinyin':
      return word.pinyin;
    case 'english':
      return word.english;
    case 'character':
    default:
      return word.character;
  }
}

// Return a secondary string to provide learners with context. When a tile
// displays the Chinese character, the secondary string is its pinyin. When
// displaying pinyin or English, show the character to help learners
// associate the forms. For English, we display pinyin instead of the full
// translation because pinyin is more concise and keeps the tile readable.
function getSecondaryString(vocabIdx, type) {
  const word = levels[currentLevel].words[vocabIdx];
  switch (type) {
    case 'pinyin':
      // When main is pinyin, show the character underneath
      return word.character;
    case 'english':
      // When main is English, show pinyin to give pronunciation
      return word.pinyin;
    case 'character':
    default:
      return word.pinyin;
  }
}

let selected = null;

// Handle tile click: first click selects; second adjacent click attempts a swap
function handleTileClick(e) {
  const tile = e.currentTarget;
  const row = parseInt(tile.dataset.row, 10);
  const col = parseInt(tile.dataset.col, 10);
  if (selected) {
    // If same tile clicked again, deselect
    if (selected.row === row && selected.col === col) {
      clearSelection();
      return;
    }
    // If the second tile represents the same vocabulary (character/pinyin/english),
    // remove both tiles immediately as a matched pair. This allows learners to
    // click on a character and then its pinyin or English meaning to clear
    // them, even if the tiles are not adjacent. This check happens before
    // adjacency-based swapping.
    if (grid[selected.row][selected.col] === grid[row][col]) {
      // Process this pair as a match of two tiles. processMatches will
      // handle fading, collapsing and scoring.
      processMatches([
        { row: selected.row, col: selected.col },
        { row: row, col: col }
      ]);
      clearSelection();
      return;
    }
    // Check adjacency to support traditional match-3 swapping
    const distance = Math.abs(selected.row - row) + Math.abs(selected.col - col);
    if (distance === 1) {
      // Swap values
      swapCells(selected.row, selected.col, row, col);
      // Check for matches (3 or more)
      const matches = findAllMatches();
      if (matches.length === 0) {
        // Invalid move, swap back
        swapCells(selected.row, selected.col, row, col);
      } else {
        // Valid move, process matches
        processMatches(matches);
      }
      clearSelection();
    } else {
      // Not adjacent and not a matching pair – start a new selection
      clearSelection();
      selectTile(tile, row, col);
    }
  } else {
    // No selection yet
    selectTile(tile, row, col);
  }
}

// Mark a tile as selected
function selectTile(tile, row, col) {
  tile.classList.add('selected');
  selected = { tile, row, col };
}

// Clear selection state
function clearSelection() {
  if (selected) {
    selected.tile.classList.remove('selected');
    selected = null;
  }
}

// Swap two cell values and update their DOM elements
function swapCells(r1, c1, r2, c2) {
  const temp = grid[r1][c1];
  grid[r1][c1] = grid[r2][c2];
  grid[r2][c2] = temp;
  // Swap display types as well so the tiles move with their chosen representation
  const tempType = displayGrid[r1][c1];
  displayGrid[r1][c1] = displayGrid[r2][c2];
  displayGrid[r2][c2] = tempType;
  // Update the two tiles in the DOM
  updateTile(r1, c1);
  updateTile(r2, c2);
}

// Update a single tile's appearance based on its current value
function updateTile(r, c) {
  const index = r * boardSize + c;
  const tileEl = boardEl.children[index];
  const cellIdx = grid[r][c];
  const word = levels[currentLevel].words[cellIdx];
  tileEl.style.backgroundColor = getColor(cellIdx);
  // Ensure a display type exists
  if (!displayGrid[r] || !displayGrid[r][c]) {
    displayGrid[r] = displayGrid[r] || [];
    displayGrid[r][c] = displayTypes[Math.floor(Math.random() * displayTypes.length)];
  }
  const type = displayGrid[r][c];
  const main = getDisplayString(cellIdx, type);
  // Only display one representation on the tile
  tileEl.innerHTML = `<div class="main">${main}</div>`;
}

// Find all matching sequences in the grid (3 or more)
function findAllMatches() {
  let matches = [];
  // Horizontal matches
  for (let r = 0; r < boardSize; r++) {
    let streak = 1;
    for (let c = 1; c < boardSize; c++) {
      // Compare displayed strings instead of underlying indices
      const curString = getDisplayString(grid[r][c], displayGrid[r][c]);
      const prevString = getDisplayString(grid[r][c - 1], displayGrid[r][c - 1]);
      if (curString === prevString) {
        streak++;
      } else {
        if (streak >= 3) {
          for (let k = 0; k < streak; k++) {
            matches.push({ row: r, col: c - 1 - k });
          }
        }
        streak = 1;
      }
    }
    if (streak >= 3) {
      for (let k = 0; k < streak; k++) {
        matches.push({ row: r, col: boardSize - 1 - k });
      }
    }
  }
  // Vertical matches
  for (let c = 0; c < boardSize; c++) {
    let streak = 1;
    for (let r = 1; r < boardSize; r++) {
      const curString = getDisplayString(grid[r][c], displayGrid[r][c]);
      const prevString = getDisplayString(grid[r - 1][c], displayGrid[r - 1][c]);
      if (curString === prevString) {
        streak++;
      } else {
        if (streak >= 3) {
          for (let k = 0; k < streak; k++) {
            matches.push({ row: r - 1 - k, col: c });
          }
        }
        streak = 1;
      }
    }
    if (streak >= 3) {
      for (let k = 0; k < streak; k++) {
        matches.push({ row: boardSize - 1 - k, col: c });
      }
    }
  }
  // Deduplicate positions
  const unique = [];
  const seen = {};
  for (const pos of matches) {
    const key = `${pos.row},${pos.col}`;
    if (!seen[key]) {
      seen[key] = true;
      unique.push(pos);
    }
  }
  return unique;
}

// Process matched positions: remove them, update score, cascade, and check for next matches
function processMatches(matches) {
  if (!matches || matches.length === 0) return;
  // Mark cells to be removed by setting to null and clear their display type
  matches.forEach(pos => {
    grid[pos.row][pos.col] = null;
    displayGrid[pos.row][pos.col] = null;
  });
  // Increase score
  score += matches.length;
  scoreEl.textContent = score;
  // Animate matched tiles fading out
  matches.forEach(pos => {
    const idx = pos.row * boardSize + pos.col;
    const tile = boardEl.children[idx];
    tile.classList.add('matched');
    tile.style.transition = 'opacity 0.3s';
    tile.style.opacity = '0';
  });
  // After fade out, collapse and fill new tiles
  setTimeout(() => {
    // For each column, move non-null values down and fill nulls with random
    for (let c = 0; c < boardSize; c++) {
      const colVals = [];
      const colTypes = [];
      for (let r = 0; r < boardSize; r++) {
        if (grid[r][c] !== null) {
          colVals.push(grid[r][c]);
          colTypes.push(displayGrid[r][c]);
        }
      }
      // Fill from bottom to top; keep existing values above collapsed down
      const numWords = levels[currentLevel].words.length;
      for (let r = boardSize - 1; r >= 0; r--) {
        if (colVals.length > 0) {
          grid[r][c] = colVals.pop();
          displayGrid[r][c] = colTypes.pop();
        } else {
          grid[r][c] = Math.floor(Math.random() * numWords);
          displayGrid[r][c] = displayTypes[Math.floor(Math.random() * displayTypes.length)];
        }
      }
    }
    // Update all tile elements
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const idx = r * boardSize + c;
        const tileEl = boardEl.children[idx];
        tileEl.style.opacity = '1';
        tileEl.classList.remove('matched');
        updateTile(r, c);
      }
    }
    // Recursively clear additional matches (cascading)
    const newMatches = findAllMatches();
    if (newMatches.length > 0) {
      processMatches(newMatches);
    } else {
      // Check if level is completed
      if (score >= targetScore) {
        nextLevelBtn.style.display = 'inline-block';
      }
    }
  }, 350);
}

// Handle level transition when clicking the next-level button
nextLevelBtn.addEventListener('click', () => {
  currentLevel++;
  if (currentLevel >= levels.length) {
    // Game completed
    levelTitleEl.textContent = '恭喜！你完成了所有关卡！';
    storyEl.textContent = '你帮助小明完成任务并学会了很多新词语，太棒了！';
    levelIndicatorEl.textContent = '';
    boardEl.innerHTML = '';
    nextLevelBtn.style.display = 'none';
  } else {
    startLevel();
  }
});

// Start the game when DOM content is loaded
document.addEventListener('DOMContentLoaded', () => {
  startLevel();
});