@echo off
cd /d "%~dp0"
echo Iniciando el juego... (cierra esta ventana para parar el servidor)
start "" http://localhost:8080
node serve.js
pause
