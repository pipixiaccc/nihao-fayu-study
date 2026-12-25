@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting Ni Hao Fayu 1 Study App at http://127.0.0.1:8765 ...
where python >nul 2>&1
if %errorlevel%==0 (
    start "" "http://127.0.0.1:8765"
    python "web_app\server.py"
) else (
    where py >nul 2>&1
    if %errorlevel%==0 (
        start "" "http://127.0.0.1:8765"
        py -3 "web_app\server.py"
    ) else (
        echo [ERROR] Python 3 not found in PATH. Please install Python 3.10+ and run: pip install -r requirements.txt
    )
)
pause
