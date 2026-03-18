@echo off
REM HabitSpark GitHub Upload Script for Windows
REM This script helps you upload your project to GitHub

echo.
echo ========================================
echo   HabitSpark GitHub Upload Script
echo ========================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Git is not installed. Please install Git first.
    echo Download from: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [OK] Git is installed
echo.

REM Initialize git if not already initialized
if not exist .git (
    echo [INFO] Initializing Git repository...
    git init
    echo [OK] Git repository initialized
) else (
    echo [OK] Git repository already initialized
)

echo.

REM Add all files
echo [INFO] Adding all files to Git...
git add .
echo [OK] Files added
echo.

REM Commit changes
set /p commit_message="Enter commit message (or press Enter for default): "
if "%commit_message%"=="" (
    set commit_message=Updated HabitSpark with improved analytics and calendar features
)
echo [INFO] Committing changes...
git commit -m "%commit_message%"
echo [OK] Changes committed
echo.

REM Check if remote exists
git remote | findstr "origin" >nul 2>&1
if errorlevel 1 (
    echo [INFO] Setting up GitHub remote...
    echo.
    set /p github_username="Enter your GitHub username: "
    set /p repo_name="Enter your repository name: "
    
    echo.
    echo [INFO] Adding remote: https://github.com/!github_username!/!repo_name!.git
    git remote add origin https://github.com/!github_username!/!repo_name!.git
    echo [OK] Remote added
    echo.
    
    echo [INFO] Pushing to GitHub...
    git branch -M main
    git push -u origin main
    echo [OK] Successfully pushed to GitHub!
) else (
    echo [OK] Remote 'origin' already exists
    echo.
    set /p push_existing="Do you want to push to existing remote? (y/n): "
    if /i "%push_existing%"=="y" (
        echo [INFO] Pushing to GitHub...
        git push
        echo [OK] Successfully pushed to GitHub!
    )
)

echo.
echo ========================================
echo   Done! Your project is now on GitHub!
echo ========================================
echo.
echo Next steps:
echo 1. Go to your GitHub repository
echo 2. Add a description and topics
echo 3. Consider adding screenshots
echo 4. Share your project!
echo.
pause
