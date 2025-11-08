# GitHub Setup Guide

## Prerequisites

1. **Install Git** (if not already installed):
   - Download from: https://git-scm.com/download/win
   - Or install via winget: `winget install Git.Git`
   - Restart your terminal after installation

2. **Create a GitHub Repository**:
   - Go to https://github.com/new
   - Create a new repository (e.g., "faculty-leave-management-system")
   - **Don't** initialize with README, .gitignore, or license (we already have these)

## Steps to Upload to GitHub

### Option 1: Using Git Commands (Recommended)

Open PowerShell or Git Bash in this directory and run:

```bash
# 1. Initialize git repository
git init

# 2. Add all files
git add .

# 3. Create initial commit
git commit -m "Initial commit: Faculty Leave Management System with enhanced landing page"

# 4. Add your GitHub repository as remote (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# 5. Rename branch to main (if needed)
git branch -M main

# 6. Push to GitHub
git push -u origin main
```

### Option 2: Using GitHub Desktop

1. Download GitHub Desktop: https://desktop.github.com/
2. Install and sign in with your GitHub account
3. Click "File" → "Add Local Repository"
4. Select this folder
5. Click "Publish repository" to create it on GitHub

### Option 3: Using VS Code

1. Open VS Code in this folder
2. Install the "Git" extension (if not already installed)
3. Click the Source Control icon (Ctrl+Shift+G)
4. Click "Initialize Repository"
5. Stage all changes (click + next to "Changes")
6. Commit with message: "Initial commit: Faculty Leave Management System"
7. Click "Publish Branch" to create repository on GitHub

## Important Notes

- Make sure `.gitignore` is working (it should exclude `node_modules`, `.next`, etc.)
- Never commit sensitive information (API keys, passwords, etc.)
- The `node_modules` folder will NOT be uploaded (it's in .gitignore)

## After First Push

For future updates, use:

```bash
git add .
git commit -m "Your commit message"
git push
```

