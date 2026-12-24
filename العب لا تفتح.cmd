@echo off
rem plays the game in the default browser; keep this window open while playing
cd /d "%~dp0"
start "" http://localhost:3048/
py -3.9 -I tools\serve.py . 3048
