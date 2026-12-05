// Mirrors the C pointer-traversal algorithm in main.c
(function () {
  const BASE_ADDR = 0x1000;
  const MAX_VIS_CELLS = 90;

  function isWhitespace(ch) {
    return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\v' || ch === '\f';
  }

  function isAlpha(ch) {
    return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');
  }

  function isDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  function isVowel(ch) {
    const lower = ch.toLowerCase();
    return lower === 'a' || lower === 'e' || lower === 'i' || lower === 'o' || lower === 'u';
  }

  // Matches analyzeTextWithPointers + findLongestWordPtr + printWordBreakdownPtr
  function analyzeText(str) {
    const stats = {
      words: 0,
      charsWithSpaces: str.length,
      charsWithoutSpaces: 0,
      vowels: 0,
      consonants: 0,
      digits: 0,
      spaces: 0,
      specialChars: 0,
      longestWord: '',
      longestLen: 0,
      breakdown: []
    };

    let ptr = 0;
    let inWord = false;
    let wordStart = null;

    while (ptr <= str.length) {
      const atEnd = ptr === str.length;
      const ch = atEnd ? '\0' : str[ptr];

      if (!atEnd) {
        if (isWhitespace(ch)) {
          stats.spaces++;
          inWord = false;
        } else {
          stats.charsWithoutSpaces++;
          if (!inWord) {
            stats.words++;
            inWord = true;
          }
          if (isAlpha(ch)) {
            if (isVowel(ch)) {
              stats.vowels++;
            } else {
              stats.consonants++;
            }
          } else if (isDigit(ch)) {
            stats.digits++;
          } else {
            stats.specialChars++;
          }
        }
      }

      if (!atEnd && !isWhitespace(ch)) {
        if (wordStart === null) {
          wordStart = ptr;
        }
      } else if (wordStart !== null) {
        const word = str.slice(wordStart, ptr);
        const len = ptr - wordStart;
        stats.breakdown.push({
          index: stats.breakdown.length + 1,
          word,
          len,
          offset: wordStart,
          addr: formatAddr(BASE_ADDR + wordStart)
        });
        if (len > stats.longestLen) {
          stats.longestLen = len;
          stats.longestWord = word;
        }
        wordStart = null;
      }

      ptr++;
    }

    return stats;
  }

  function formatAddr(num) {
    return '0x' + num.toString(16).toUpperCase();
  }

  function displayChar(ch) {
    if (ch === '\0') return '\\0';
    if (ch === ' ') return 'SPC';
    if (ch === '\t') return '\\t';
    if (ch === '\n') return '\\n';
    return ch;
  }

  // Export for Node verification if loaded via require()
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { analyzeText };
    return;
  }

  // Browser UI wiring
  const textInput = document.getElementById('textInput');
  const nullIndexEl = document.getElementById('nullIndex');
  const statWords = document.getElementById('statWords');
  const statCharsWithSpaces = document.getElementById('statCharsWithSpaces');
  const statCharsNoSpaces = document.getElementById('statCharsNoSpaces');
  const statVowels = document.getElementById('statVowels');
  const statConsonants = document.getElementById('statConsonants');
  const statDigits = document.getElementById('statDigits');
  const statSpaces = document.getElementById('statSpaces');
  const statSpecial = document.getElementById('statSpecial');
  const statLongestWord = document.getElementById('statLongestWord');
  const statLongestLen = document.getElementById('statLongestLen');
  const breakdownBody = document.getElementById('breakdownBody');
  const memoryStrip = document.getElementById('memoryStrip');

  const visOffset = document.getElementById('visOffset');
  const visAddr = document.getElementById('visAddr');
  const visChar = document.getElementById('visChar');
  const visInWord = document.getElementById('visInWord');
  const visWordsCount = document.getElementById('visWordsCount');
  const visExplanation = document.getElementById('visExplanation');

  const btnStep = document.getElementById('btnStep');
  const btnPlay = document.getElementById('btnPlay');
  const btnReset = document.getElementById('btnReset');
  const btnCopyCode = document.getElementById('btnCopyCode');
  const cCodePreview = document.getElementById('cCodePreview');

  let simPtr = 0;
  let simInWord = false;
  let simWords = 0;
  let playTimer = null;

  function stopPlay() {
    if (playTimer !== null) {
      clearInterval(playTimer);
      playTimer = null;
      btnPlay.textContent = 'Play';
    }
  }

  function renderMemoryCells(str) {
    memoryStrip.innerHTML = '';
    const sliceLen = Math.min(str.length, MAX_VIS_CELLS);

    for (let i = 0; i <= sliceLen; i++) {
      const isNull = i === str.length;
      const ch = isNull ? '\0' : (i === sliceLen && str.length > MAX_VIS_CELLS ? '...' : str[i]);
      const cell = document.createElement('div');
      cell.className = 'mem-cell' + (isNull ? ' null-cell' : '') + (i === simPtr ? ' active' : '');
      cell.dataset.idx = String(i);

      cell.innerHTML =
        `<div class="mem-idx">[${i}]</div>` +
        `<div class="mem-char">${escapeHtml(displayChar(ch))}</div>` +
        `<div class="mem-addr">${formatAddr(BASE_ADDR + i)}</div>`;

      memoryStrip.appendChild(cell);
    }

    if (str.length > MAX_VIS_CELLS) {
      const note = document.createElement('div');
      note.className = 'muted';
      note.style.alignSelf = 'center';
      note.textContent = `(showing first ${MAX_VIS_CELLS} of ${str.length} chars in visualizer)`;
      memoryStrip.appendChild(note);
    }
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function updateVisualizerState(str, message) {
    const cappedLen = Math.min(str.length, MAX_VIS_CELLS);
    const isNull = simPtr >= str.length;
    const ch = isNull ? '\0' : str[simPtr];

    visOffset.textContent = `base + ${simPtr}`;
    visAddr.textContent = formatAddr(BASE_ADDR + simPtr);
    visChar.textContent = `'${displayChar(ch)}'`;
    visWordsCount.textContent = String(simWords);

    if (simInWord) {
      visInWord.textContent = '1 (IN_WORD)';
      visInWord.className = 'state-badge in';
    } else {
      visInWord.textContent = '0 (OUT_WORD)';
      visInWord.className = 'state-badge out';
    }

    if (message) {
      visExplanation.innerHTML = message;
    }

    const cells = memoryStrip.querySelectorAll('.mem-cell');
    cells.forEach((cell) => {
      const idx = Number(cell.dataset.idx);
      cell.classList.toggle('active', idx === Math.min(simPtr, cappedLen));
    });
  }

  function resetSimulation() {
    stopPlay();
    const str = textInput.value;
    simPtr = 0;
    simInWord = false;
    simWords = 0;
    renderMemoryCells(str);
    updateVisualizerState(
      str,
      `Pointer initialized at <code>str</code> (<code>${formatAddr(BASE_ADDR)}</code>). Click <strong>Step (ptr++)</strong> or <strong>Play</strong>.`
    );
  }

  function stepSimulation() {
    const str = textInput.value;
    if (simPtr >= str.length) {
      stopPlay();
      updateVisualizerState(
        str,
        `Reached null terminator <code>'\\0'</code> at <code>base + ${str.length}</code>. Loop stops — Total words = <strong>${simWords}</strong>.`
      );
      return false;
    }

    const ch = str[simPtr];
    let explanation = '';

    if (isWhitespace(ch)) {
      simInWord = false;
      explanation = `At <code>base + ${simPtr}</code>: <code>*ptr</code> is whitespace (<code>'${displayChar(ch)}'</code>) &rarr; set <code>inWord = 0</code>.`;
    } else if (!simInWord) {
      simWords++;
      simInWord = true;
      explanation = `At <code>base + ${simPtr}</code>: transition from whitespace to <code>'${escapeHtml(displayChar(ch))}'</code> &rarr; <strong>new word found!</strong> (<code>words = ${simWords}</code>, <code>inWord = 1</code>).`;
    } else {
      explanation = `At <code>base + ${simPtr}</code>: continuing current word on <code>'${escapeHtml(displayChar(ch))}'</code> (<code>inWord = 1</code>).`;
    }

    simPtr++;
    renderMemoryCells(str);
    updateVisualizerState(str, explanation);
    return true;
  }

  function updateAnalysis() {
    const str = textInput.value;
    const result = analyzeText(str);

    nullIndexEl.textContent = String(str.length);
    statWords.textContent = String(result.words);
    statCharsWithSpaces.textContent = String(result.charsWithSpaces);
    statCharsNoSpaces.textContent = String(result.charsWithoutSpaces);
    statVowels.textContent = String(result.vowels);
    statConsonants.textContent = String(result.consonants);
    statDigits.textContent = String(result.digits);
    statSpaces.textContent = String(result.spaces);
    statSpecial.textContent = String(result.specialChars);

    if (result.longestLen > 0) {
      statLongestWord.textContent = `"${result.longestWord}"`;
      statLongestLen.textContent = `${result.longestLen} chars`;
    } else {
      statLongestWord.textContent = '(none)';
      statLongestLen.textContent = '0 chars';
    }

    breakdownBody.innerHTML = '';
    if (result.breakdown.length === 0) {
      breakdownBody.innerHTML = '<tr><td colspan="5" class="muted">No words found in the entered text.</td></tr>';
    } else {
      for (const item of result.breakdown) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          `<td>${item.index}</td>` +
          `<td>${escapeHtml(item.word)}</td>` +
          `<td>${item.len}</td>` +
          `<td>base + ${item.offset}</td>` +
          `<td>${item.addr}</td>`;
        breakdownBody.appendChild(tr);
      }
    }

    resetSimulation();
  }

  textInput.addEventListener('input', updateAnalysis);

  document.querySelectorAll('.chip[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      textInput.value = btn.getAttribute('data-sample') || '';
      updateAnalysis();
    });
  });

  btnStep.addEventListener('click', stepSimulation);

  btnReset.addEventListener('click', resetSimulation);

  btnPlay.addEventListener('click', () => {
    if (playTimer !== null) {
      stopPlay();
      return;
    }
    if (simPtr >= textInput.value.length) {
      resetSimulation();
    }
    btnPlay.textContent = 'Pause';
    playTimer = setInterval(() => {
      if (!stepSimulation()) {
        stopPlay();
      }
    }, 320);
  });

  // Load main.c into preview
  fetch('main.c')
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    })
    .then((code) => {
      cCodePreview.textContent = code;
    })
    .catch(() => {
      cCodePreview.textContent =
        'Open main.c directly from this repository folder (fetch requires HTTP/GitHub Pages).';
    });

  btnCopyCode.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cCodePreview.textContent);
      btnCopyCode.textContent = 'Copied!';
      setTimeout(() => {
        btnCopyCode.textContent = 'Copy C Code';
      }, 1500);
    } catch {
      btnCopyCode.textContent = 'Copy failed';
    }
  });

  updateAnalysis();
})();
