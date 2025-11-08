# PowerShell script to start Next.js dev server and show the URL
Write-Host "=== Starting Next.js Dev Server ===" -ForegroundColor Cyan
Write-Host ""

# Kill any existing Node processes
Write-Host "Stopping any existing Node processes..." -ForegroundColor Yellow
taskkill /IM node.exe /F 2>$null
Start-Sleep -Seconds 1

# Change to project directory
Set-Location "C:\Users\HP\Downloads\faculty leave management system"

# Start the server
Write-Host "Starting Next.js dev server on port 3000..." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Server will be available at:" -ForegroundColor White
Write-Host "  http://127.0.0.1:3000" -ForegroundColor Cyan
Write-Host "  http://localhost:3000" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start Next.js dev server
npx next dev --hostname 127.0.0.1 -p 3000



