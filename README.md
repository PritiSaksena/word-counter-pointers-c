# Word Counter Program using Pointers & Strings (C + Live Web Demo)

**Author:** Priti Saxena  
**Language:** C (`C99` / `C11`) + Interactive GitHub Pages Visualizer (`HTML/CSS/JS`)  
**Core Concepts:** Character Pointers (`char *ptr`), Pointer Arithmetic (`ptr++`, `ptr - str`), Null-Terminated Strings (`'\0'`), Pass-by-Reference (`TextStats *`)

---

## Live Working Link (GitHub Pages)

Once uploaded to GitHub with **GitHub Pages** enabled (see instructions below), anyone who clicks your link can use the interactive Word Counter & Pointer Memory Visualizer directly in their browser:

```text
https://<your-github-username>.github.io/<your-repository-name>/
```

---

## Project Overview

This project counts words and analyzes text in C **without using array indexing (`str[i]`) or `<string.h>` helpers** in its core traversal functions. Instead, it walks memory byte-by-byte with character pointers until reaching the null terminator `'\0'`.

### Key C Concepts Demonstrated
- **Pointer Traversal:** Walking a string with `const char *ptr` and incrementing `ptr++`.
- **Pointer Subtraction:** Calculating string length and word offsets via `(ptr - str)`.
- **State Machine Word Detection:** Tracking `inWord` (`0` vs `1`) to accurately handle leading spaces, trailing spaces, multiple spaces, and tabs.
- **Two-Pointer Technique:** Using `wordStart` and `ptr` to extract words and find the longest word.
- **Pass-by-Reference:** Updating multiple statistics at once via `TextStats *stats` and `int *maxWordLen`.

---

## Functions Implemented in `main.c`

| Function | Signature | Purpose |
| :--- | :--- | :--- |
| `readLineWithPointer` | `void readLineWithPointer(char *buffer, int maxLen)` | Reads input safely and strips trailing `\n` using a `char *` pointer |
| `stringLengthPtr` | `int stringLengthPtr(const char *str)` | Custom `strlen` using pointer subtraction `(ptr - str)` |
| `copyWordPtr` | `void copyWordPtr(const char *start, const char *end, char *dest, int maxDestLen)` | Copies a word slice `[start, end)` using pointers |
| `analyzeTextWithPointers` | `void analyzeTextWithPointers(const char *str, TextStats *stats)` | Counts words, chars (with/without spaces), vowels, consonants, digits, spaces, and punctuation |
| `findLongestWordPtr` | `void findLongestWordPtr(const char *str, char *longestWord, int *maxWordLen)` | Finds the longest word using `wordStart` and `ptr` |
| `printWordBreakdownPtr` | `void printWordBreakdownPtr(const char *str)` | Prints each word, its length, pointer offset (`base + offset`), and memory address |

---

## How to Upload to GitHub & Get a Working Link for Everyone

You do **not** even need `git` installed to upload this project:

1. Create a new **Public** repository on [GitHub](https://github.com/new) (for example, `word-counter-pointers-c`).
2. Click **uploading an existing file** (or **Add file -> Upload files**).
3. Drag and drop **all files** from `Word_Counter_Pointers_Strings/` (including `main.c`, `index.html`, `style.css`, `app.js`, `README.md`, `Makefile`, `run.bat`, `.gitignore`, and `.github/`) and click **Commit changes**.
4. Go to your repository **Settings -> Pages**:
   - Under **Build and deployment -> Source**, choose **Deploy from a branch**.
   - Select **Branch: `main`** and folder **`/ (root)`**, then click **Save**.
5. Wait ~1 minute and refresh **Settings -> Pages**. GitHub will give you your live public URL:
   `https://<your-username>.github.io/<your-repo-name>/`

Anyone who clicks that link can run the live interactive Word Counter & Pointer Visualizer immediately on phone or desktop, and view/copy/download `main.c`.

---

## How to Compile and Run Locally (C Program)

### Option 1: GCC (Terminal / Command Prompt)
```bash
gcc -Wall -Wextra -std=c11 main.c -o word_counter
./word_counter
```
*(On Windows: `word_counter.exe` or double-click `run.bat`)*

### Option 2: Online C Compiler (No Installation)
1. Open [OnlineGDB C Compiler](https://www.onlinegdb.com/online_c_compiler).
2. Paste the contents of [`main.c`](main.c) and click **Run**.

---

## Sample Console Output

```text
============================================================
         WORD COUNTER USING POINTERS & STRINGS IN C
                      By Priti Saxena
============================================================

[Demo] Analyzing sample string using char *ptr...

============================================================
                    TEXT ANALYSIS REPORT
============================================================
 Input String               : "Pointers & Strings make C programming fast in 2026!"
 Base Pointer Address       : 00007FF7A1B24000
------------------------------------------------------------
 Total Words                : 9
 Characters (with spaces)   : 51
 Characters (no spaces)     : 43
 Vowels                     : 11
 Consonants                 : 26
 Digits                     : 4
 Whitespace Characters      : 8
 Special / Punctuation      : 2
 Longest Word               : "programming" (11 chars)
============================================================
```

---

## Project Structure

```text
Word_Counter_Pointers_Strings/
├── main.c                     # Standalone C program (Pointers & Strings)
├── index.html                 # GitHub Pages live web app
├── style.css                  # Styling for live web app
├── app.js                     # Pointer-traversal engine & memory visualizer
├── tests/
│   ├── test_c_logic.c         # Automated C unit tests
│   └── test_app.js            # Automated JS parity tests (Node.js)
├── .github/workflows/ci.yml   # GitHub Actions CI (compiles & tests on push)
├── Makefile                   # Build & test commands
├── run.bat                    # Windows one-click compile & run script
├── .gitignore                 # Ignores compiled binaries
└── README.md                  # Documentation & GitHub Pages setup guide
```
