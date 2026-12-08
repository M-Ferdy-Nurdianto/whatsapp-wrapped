@echo off
title Chat Wrapped - WhatsApp Wrapped
cd /d "%~dp0"

if not exist "node_modules" (
  echo [Chat Wrapped] Menginstall dependencies pertama kali...
  call npm install
)

echo [Chat Wrapped] Menjalankan server lokal...
start "" "http://localhost:5173"
call npm run dev
pause
