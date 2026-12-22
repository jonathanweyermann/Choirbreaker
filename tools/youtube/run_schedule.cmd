@echo off
rem Run nightly by the "Choirbreaker Shorts" Windows task; output goes to schedule.log next to this file.
cd /d "%~dp0..\.."
"C:\Users\weyer\src\youtube-mcp-server\.venv\Scripts\python.exe" tools\youtube\schedule_shorts.py >> tools\youtube\schedule.log 2>&1
