@echo off
echo ========================================
echo SIMS - GitHub Deployment Helper
echo ========================================
echo.

echo This script will help you deploy to GitHub
echo.
echo IMPORTANT: Make sure you have:
echo 1. Created a GitHub repository
echo 2. Git installed on your computer
echo 3. Reviewed sensitive files
echo.

pause

echo.
echo Step 1: Initializing Git repository...
git init

echo.
echo Step 2: Adding all files...
git add .

echo.
echo Step 3: Creating initial commit...
git commit -m "Initial commit: SIMS - Student Internship Management System"

echo.
echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Go to GitHub.com and create a new repository
echo 2. Copy the repository URL
echo 3. Run these commands (replace YOUR_GITHUB_URL):
echo.
echo    git remote add origin YOUR_GITHUB_URL
echo    git branch -M main
echo    git push -u origin main
echo.
echo Example:
echo    git remote add origin https://github.com/yourusername/sims.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo ========================================

pause
