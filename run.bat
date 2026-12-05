@echo off
echo ============================================================
echo   Compiling Word Counter (Pointers ^& Strings)...
echo   By Priti Saxena
echo ============================================================
gcc -Wall -Wextra -std=c11 main.c -o word_counter.exe
if %ERRORLEVEL% EQU 0 (
    echo Compilation successful! Running program...
    echo.
    word_counter.exe
) else (
    echo.
    echo [Error] Compilation failed or GCC is not in PATH.
    echo You can open index.html in a browser or run main.c in OnlineGDB.
)
pause
