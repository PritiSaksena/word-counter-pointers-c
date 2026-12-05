/*
 ============================================================================
  Project Name : Word Counter Program using Pointers & Strings
  Author       : Priti Saxena
  Language     : C Language (C99 / C11 Standard)
  Concepts     : Character Pointers, Pointer Arithmetic, Strings,
                 Pass-by-Reference, Null-Terminated Arrays ('\0')
  Description  : Counts words, characters, vowels, consonants, digits,
                 spaces, and special characters in a string using pure
                 pointer traversal, plus extracts the longest word and
                 displays each word's starting pointer address.
 ============================================================================
*/

#include <stdio.h>
#include <ctype.h>

#define MAX_TEXT_LEN 1000
#define MAX_WORD_LEN 100

/* Structure to store text analysis results */
typedef struct {
    int words;
    int charsWithSpaces;
    int charsWithoutSpaces;
    int vowels;
    int consonants;
    int digits;
    int spaces;
    int specialChars;
} TextStats;

/* Function Prototypes */
void displayHeader(void);
void readLineWithPointer(char *buffer, int maxLen);
int stringLengthPtr(const char *str);
void copyWordPtr(const char *start, const char *end, char *dest, int maxDestLen);
void analyzeTextWithPointers(const char *str, TextStats *stats);
void findLongestWordPtr(const char *str, char *longestWord, int *maxWordLen);
void printWordBreakdownPtr(const char *str);
void displayReport(const char *str, const TextStats *stats, const char *longestWord, int maxWordLen);
void runSampleDemo(void);

int main(void) {
    char inputText[MAX_TEXT_LEN];
    char longestWord[MAX_WORD_LEN];
    TextStats stats;
    int maxWordLen = 0;
    int menuChoice = 0;
    char repeat = 'n';

    do {
        displayHeader();

        printf("Choose an option:\n");
        printf("  1. Enter custom text / sentence\n");
        printf("  2. Run built-in sample demonstration\n");
        printf("Enter choice (1 or 2): ");

        if (scanf("%d", &menuChoice) != 1) {
            /* Clear invalid non-numeric input */
            int ch;
            while ((ch = getchar()) != '\n' && ch != EOF) {}
            printf("\n[!] Invalid input. Please enter 1 or 2.\n\n");
            repeat = 'y';
            continue;
        }

        /* Consume leftover newline before reading line */
        int ch;
        while ((ch = getchar()) != '\n' && ch != EOF) {}

        if (menuChoice == 2) {
            runSampleDemo();
        } else if (menuChoice == 1) {
            printf("\nEnter a sentence or paragraph (max %d chars):\n> ", MAX_TEXT_LEN - 1);
            readLineWithPointer(inputText, MAX_TEXT_LEN);

            analyzeTextWithPointers(inputText, &stats);
            findLongestWordPtr(inputText, longestWord, &maxWordLen);
            displayReport(inputText, &stats, longestWord, maxWordLen);
            printWordBreakdownPtr(inputText);
        } else {
            printf("\n[!] Invalid choice. Please select 1 or 2.\n");
        }

        printf("\nDo you want to analyze another string? (y/n): ");
        scanf(" %c", &repeat);
        while ((ch = getchar()) != '\n' && ch != EOF) {}
        printf("\n");

    } while (repeat == 'y' || repeat == 'Y');

    printf("============================================================\n");
    printf("   Thank you for using Word Counter (Pointers & Strings)!   \n");
    printf("============================================================\n");

    return 0;
}

/* Displays project banner */
void displayHeader(void) {
    printf("============================================================\n");
    printf("         WORD COUNTER USING POINTERS & STRINGS IN C         \n");
    printf("                      By Priti Saxena                       \n");
    printf("============================================================\n\n");
}

/*
 * Reads a line into buffer using fgets and removes trailing '\n'
 * using pure pointer traversal (no array indexing).
 */
void readLineWithPointer(char *buffer, int maxLen) {
    if (fgets(buffer, maxLen, stdin) == NULL) {
        *buffer = '\0';
        return;
    }

    char *ptr = buffer;
    while (*ptr != '\0') {
        if (*ptr == '\n' || *ptr == '\r') {
            *ptr = '\0';
            break;
        }
        ptr++;
    }
}

/*
 * Custom strlen implementation using pointer subtraction.
 */
int stringLengthPtr(const char *str) {
    const char *ptr = str;
    while (*ptr != '\0') {
        ptr++;
    }
    return (int)(ptr - str);
}

/*
 * Copies characters from [start, end) into dest safely using pointers.
 */
void copyWordPtr(const char *start, const char *end, char *dest, int maxDestLen) {
    int count = 0;
    while (start < end && count < maxDestLen - 1) {
        *dest = *start;
        dest++;
        start++;
        count++;
    }
    *dest = '\0';
}

/*
 * Core function: Traverses string with char pointer *ptr and updates
 * all counters via the TextStats pointer (pass-by-reference).
 */
void analyzeTextWithPointers(const char *str, TextStats *stats) {
    stats->words = 0;
    stats->charsWithSpaces = stringLengthPtr(str);
    stats->charsWithoutSpaces = 0;
    stats->vowels = 0;
    stats->consonants = 0;
    stats->digits = 0;
    stats->spaces = 0;
    stats->specialChars = 0;

    const char *ptr = str;
    int inWord = 0; /* State flag: 1 when inside a word, 0 when in whitespace */

    while (*ptr != '\0') {
        unsigned char ch = (unsigned char)(*ptr);

        if (isspace(ch)) {
            stats->spaces++;
            inWord = 0;
        } else {
            stats->charsWithoutSpaces++;

            /* Transition from whitespace to non-whitespace marks a new word */
            if (!inWord) {
                stats->words++;
                inWord = 1;
            }

            if (isalpha(ch)) {
                char lower = (char)tolower(ch);
                if (lower == 'a' || lower == 'e' || lower == 'i' || lower == 'o' || lower == 'u') {
                    stats->vowels++;
                } else {
                    stats->consonants++;
                }
            } else if (isdigit(ch)) {
                stats->digits++;
            } else {
                stats->specialChars++;
            }
        }

        ptr++; /* Advance pointer to next character in memory */
    }
}

/*
 * Uses two pointers (wordStart and ptr) to locate the longest word
 * and returns it via longestWord and *maxWordLen.
 */
void findLongestWordPtr(const char *str, char *longestWord, int *maxWordLen) {
    const char *ptr = str;
    const char *wordStart = NULL;
    const char *bestStart = NULL;
    int bestLen = 0;

    while (1) {
        if (*ptr != '\0' && !isspace((unsigned char)(*ptr))) {
            if (wordStart == NULL) {
                wordStart = ptr;
            }
        } else {
            if (wordStart != NULL) {
                int currentLen = (int)(ptr - wordStart);
                if (currentLen > bestLen) {
                    bestLen = currentLen;
                    bestStart = wordStart;
                }
                wordStart = NULL;
            }
            if (*ptr == '\0') {
                break;
            }
        }
        ptr++;
    }

    *maxWordLen = bestLen;
    if (bestStart != NULL && bestLen > 0) {
        copyWordPtr(bestStart, bestStart + bestLen, longestWord, MAX_WORD_LEN);
    } else {
        *longestWord = '\0';
    }
}

/*
 * Prints each word extracted via pointers along with its length
 * and memory offset from the base string pointer.
 */
void printWordBreakdownPtr(const char *str) {
    const char *ptr = str;
    const char *wordStart = NULL;
    char wordBuf[MAX_WORD_LEN];
    int index = 0;

    printf("\n------------------------------------------------------------\n");
    printf(" WORD-BY-WORD POINTER BREAKDOWN\n");
    printf("------------------------------------------------------------\n");
    printf(" %-6s | %-22s | %-6s | %s\n", "No.", "Word", "Length", "Pointer Offset");
    printf("------------------------------------------------------------\n");

    while (1) {
        if (*ptr != '\0' && !isspace((unsigned char)(*ptr))) {
            if (wordStart == NULL) {
                wordStart = ptr;
            }
        } else {
            if (wordStart != NULL) {
                int len = (int)(ptr - wordStart);
                index++;
                copyWordPtr(wordStart, ptr, wordBuf, MAX_WORD_LEN);
                printf(" %-6d | %-22s | %-6d | base + %ld (%p)\n",
                       index, wordBuf, len, (long)(wordStart - str), (const void *)wordStart);
                wordStart = NULL;
            }
            if (*ptr == '\0') {
                break;
            }
        }
        ptr++;
    }

    if (index == 0) {
        printf(" (No words found in the entered text.)\n");
    }
    printf("============================================================\n");
}

/* Displays formatted summary report */
void displayReport(const char *str, const TextStats *stats, const char *longestWord, int maxWordLen) {
    printf("\n============================================================\n");
    printf("                    TEXT ANALYSIS REPORT                    \n");
    printf("============================================================\n");
    printf(" Input String               : \"%s\"\n", str);
    printf(" Base Pointer Address       : %p\n", (const void *)str);
    printf("------------------------------------------------------------\n");
    printf(" Total Words                : %d\n", stats->words);
    printf(" Characters (with spaces)   : %d\n", stats->charsWithSpaces);
    printf(" Characters (no spaces)     : %d\n", stats->charsWithoutSpaces);
    printf(" Vowels                     : %d\n", stats->vowels);
    printf(" Consonants                 : %d\n", stats->consonants);
    printf(" Digits                     : %d\n", stats->digits);
    printf(" Whitespace Characters      : %d\n", stats->spaces);
    printf(" Special / Punctuation      : %d\n", stats->specialChars);
    if (maxWordLen > 0) {
        printf(" Longest Word               : \"%s\" (%d chars)\n", longestWord, maxWordLen);
    } else {
        printf(" Longest Word               : (none)\n");
    }
    printf("============================================================\n");
}

/* Built-in demonstration using a sample string literal */
void runSampleDemo(void) {
    const char *sample = "Pointers & Strings make C programming fast in 2026!";
    char longestWord[MAX_WORD_LEN];
    TextStats stats;
    int maxWordLen = 0;

    printf("\n[Demo] Analyzing sample string using char *ptr...\n");
    analyzeTextWithPointers(sample, &stats);
    findLongestWordPtr(sample, longestWord, &maxWordLen);
    displayReport(sample, &stats, longestWord, maxWordLen);
    printWordBreakdownPtr(sample);
}
