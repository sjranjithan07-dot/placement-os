Write-Host "Starting PlacementOS Services..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "python backend/run_local.py"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "java -jar services/institutional-service/target/institutional-service-0.1.0.jar"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev:local"

Write-Host "All services launched in separate windows!" -ForegroundColor Green
Write-Host "Frontend:           http://localhost:5173" -ForegroundColor Yellow
Write-Host "Backend:            http://localhost:8000" -ForegroundColor Yellow
Write-Host "Institutional Auth: http://localhost:8081" -ForegroundColor Yellow

