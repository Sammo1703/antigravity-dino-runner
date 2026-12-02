@echo off
setlocal
set "DST=%USERPROFILE%\.gemini\config\plugins\dino-runner"

if exist "%DST%" (
  echo Removing "%DST%" ...
  rmdir /S /Q "%DST%"
  echo Uninstalled Antigravity Dino Runner.
) else (
  echo Plugin directory not found: "%DST%"
)
endlocal
