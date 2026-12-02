@echo off
setlocal
set "SRC=%~dp0"
set "DST=%USERPROFILE%\.gemini\config\plugins\dino-runner"

echo Installing Antigravity Dino Runner to "%DST%" ...
if not exist "%DST%\assets" mkdir "%DST%\assets"
if not exist "%DST%\sidecars\dino_runner" mkdir "%DST%\sidecars\dino_runner"

copy /Y "%SRC%plugin.json" "%DST%\plugin.json" >nul
copy /Y "%SRC%README.md" "%DST%\README.md" >nul
copy /Y "%SRC%assets\logo.svg" "%DST%\assets\logo.svg" >nul
copy /Y "%SRC%sidecars\dino_runner\*.json" "%DST%\sidecars\dino_runner\" >nul
copy /Y "%SRC%sidecars\dino_runner\*.mjs" "%DST%\sidecars\dino_runner\" >nul

echo.
echo Done! Antigravity will automatically discover and load "dino-runner".
endlocal
