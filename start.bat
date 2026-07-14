@echo off
setlocal
title Garlic Billing - Launcher

REM =========================================================
REM   Garlic Billing - one-click launcher
REM   1. Ensures Postgres container is running (docker compose)
REM   2. Starts backend in its own terminal
REM   3. Starts frontend in its own terminal
REM   4. Opens the browser
REM =========================================================

pushd "%~dp0"

echo.
echo [1/4] Starting Postgres (Docker)...
docker compose up -d postgres
if errorlevel 1 (
    echo.
    echo ERROR: Could not start Postgres. Is Docker Desktop running?
    pause
    popd
    exit /b 1
)

echo.
echo [2/4] Waiting for Postgres to be ready...
timeout /t 5 /nobreak >nul

echo.
echo [3/4] Starting backend (Spring Boot) in a new window...
start "Garlic Billing - Backend" cmd /k "cd /d %~dp0backend && mvn -q spring-boot:run"

echo.
echo [4/4] Starting frontend (Angular) in a new window...
start "Garlic Billing - Frontend" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Waiting 15 seconds for services to boot, then opening browser...
timeout /t 15 /nobreak >nul
start "" "http://localhost:4200"

echo.
echo All started. Close the two 'Garlic Billing' windows to stop the app.
echo Postgres will keep running in Docker (that is fine).
popd
endlocal
