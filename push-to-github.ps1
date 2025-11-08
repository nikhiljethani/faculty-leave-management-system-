# PowerShell script to push project to GitHub
# Make sure Git is installed before running this script

Write-Host "=== GitHub Push Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✓ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Check if .git exists
if (Test-Path .git) {
    Write-Host "✓ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Repository initialized" -ForegroundColor Green
}

# Check if remote exists
$remoteExists = git remote | Select-String -Pattern "origin"
if ($remoteExists) {
    Write-Host "✓ Remote 'origin' already exists" -ForegroundColor Green
    $remoteUrl = git remote get-url origin
    Write-Host "  Current remote: $remoteUrl" -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "No remote repository configured." -ForegroundColor Yellow
    $repoUrl = Read-Host "Enter your GitHub repository URL (e.g., https://github.com/username/repo-name.git)"
    if ($repoUrl) {
        git remote add origin $repoUrl
        Write-Host "✓ Remote added: $repoUrl" -ForegroundColor Green
    } else {
        Write-Host "✗ No URL provided. Exiting." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "Staging all files..." -ForegroundColor Yellow
git add .

Write-Host ""
$commitMessage = Read-Host "Enter commit message (or press Enter for default)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    $commitMessage = "Update: Enhanced landing page with animations and scroll effects"
}

Write-Host "Committing changes..." -ForegroundColor Yellow
git commit -m $commitMessage

Write-Host ""
Write-Host "Checking current branch..." -ForegroundColor Yellow
$currentBranch = git branch --show-current
if (-not $currentBranch) {
    git branch -M main
    $currentBranch = "main"
    Write-Host "✓ Created and switched to 'main' branch" -ForegroundColor Green
}

Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "Branch: $currentBranch" -ForegroundColor Gray

try {
    git push -u origin $currentBranch
    Write-Host ""
    Write-Host "✓ Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your repository is now live on GitHub!" -ForegroundColor Cyan
} catch {
    Write-Host ""
    Write-Host "✗ Error pushing to GitHub" -ForegroundColor Red
    Write-Host "Make sure you have:" -ForegroundColor Yellow
    Write-Host "  1. Created the repository on GitHub" -ForegroundColor Yellow
    Write-Host "  2. Authenticated with GitHub (use GitHub Desktop or configure credentials)" -ForegroundColor Yellow
    Write-Host "  3. Have push permissions to the repository" -ForegroundColor Yellow
}

