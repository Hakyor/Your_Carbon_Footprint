@echo off
chcp 65001 >nul
echo ============================================
echo    Carbon Footprint - Easy Setup
echo ============================================
echo.

echo [1] Checking for PHP...
php -v >nul 2>&1
if %errorlevel% == 0 (
    echo ✓ PHP is available in system PATH
    goto :check_local_php
) else (
    goto :check_local_php
)

:check_local_php
REM Check if PHP is in local folder
if exist "php\php.exe" (
    echo ✓ PHP found in local directory
    set "PATH=%~dp0php;%PATH%"
    goto :fix_permissions
)

php -v >nul 2>&1
if not %errorlevel% == 0 (
    echo ERROR: PHP is not installed or not in PATH!
    echo.
    echo Please install PHP from: https://www.php.net/downloads.php
    echo Or place PHP folder in this directory and run again.
    echo.
    pause
    exit /b 1
)

:fix_permissions
echo [2] Fixing file permissions...
(
echo ^<?php
echo // Fix permissions for all data files
echo ^$files = ['comments_data.json', 'users_data.json', 'carbon_footprint.db'];
echo.
echo foreach ^(^$files as ^$file^) {
echo     if ^(file_exists^(^$file^)^) {
echo         if ^(chmod^(^$file, 0666^)^) {
echo             echo "SUCCESS: Permissions fixed for ^$file\n";
echo         } else {
echo             echo "ERROR: Could not set permissions for ^$file\n";
echo         }
echo     } else {
echo         // Create file if it doesn't exist
echo         if ^(^$file == 'carbon_footprint.db'^) {
echo             // Skip database file - it will be created automatically
echo             continue;
echo         }
echo         if ^(file_put_contents^(^$file, '[]'^)^) {
echo             chmod^(^$file, 0666^);
echo             echo "CREATED: ^$file\n";
echo         } else {
echo             echo "ERROR: Could not create ^$file\n";
echo         }
echo     }
echo }
echo ?^>
) > fix_permissions.php

php fix_permissions.php
del fix_permissions.php
echo.

echo [3] Starting PHP Server...
echo ============================================
echo    SERVER STARTING...
echo ============================================
echo Open your browser and go to:
echo http://localhost:8000/index.html
echo.
echo For testing, visit:
echo http://localhost:8000/test_permissions.php
echo.
echo Press Ctrl+C to stop the server
echo.

REM Open browser
start "" "http://localhost:8000/index.html"

REM Start PHP server
php -S localhost:8000

echo.
echo ============================================
echo    SERVER STOPPED
echo ============================================
echo.
pause