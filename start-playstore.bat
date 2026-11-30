@echo off
cd /d "%~dp0"
echo Starting ThePhi Apps at http://127.0.0.1:8080/
start "" "http://127.0.0.1:8080/"
python serve.py 8080
pause
