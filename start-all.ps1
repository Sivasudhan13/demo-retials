# Start Backend, Storefront, and Admin Dashboard in separate PowerShell windows
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\admin'; npm run dev"

Write-Host "Started Snehalayaa Silks MERN Stack:"
Write-Host "  Backend API:        http://localhost:5000"
Write-Host "  Storefront Website: http://localhost:5173"
Write-Host "  Admin Dashboard:    http://localhost:5174"
