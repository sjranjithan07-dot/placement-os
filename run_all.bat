@echo off
echo Starting PlacementOS Services...
start "FastAPI Backend" cmd /k "python backend/run_local.py"
start "Spring Boot Service" cmd /k "java -jar services/institutional-service/target/institutional-service-0.1.0.jar"
start "Vite Frontend" cmd /k "npm run dev:local"
echo All services launched!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
echo Institutional Auth: http://localhost:8081

