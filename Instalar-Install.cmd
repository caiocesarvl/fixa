@echo off
title Fixa
cd /d "%~dp0"
if not exist "%~dp0instalar.ps1" (
  echo.
  echo  PT: Extraia o Fixa.zip inteiro numa pasta antes e abra este arquivo de la.
  echo  EN: Extract the whole Fixa.zip to a folder first, then open this file from there.
  echo.
  pause
  exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1"
echo.
pause
