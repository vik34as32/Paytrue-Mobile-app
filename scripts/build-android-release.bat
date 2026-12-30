@echo off
setlocal EnableExtensions

REM Short Gradle home avoids Windows 260-char path failures with CMake/Ninja.
if not exist "C:\g" mkdir "C:\g"
set "GRADLE_USER_HOME=C:\g"

REM Faster default: modern phones (arm64). Pass "all" for armeabi-v7a+arm64.
set "ARCHS=arm64-v8a"
if /I "%~1"=="all" set "ARCHS=armeabi-v7a,arm64-v8a"
if /I "%~1"=="device" set "ARCHS=armeabi-v7a,arm64-v8a"

cd /d "%~dp0..\android"
echo Building release APK for: %ARCHS%
echo GRADLE_USER_HOME=%GRADLE_USER_HOME%

call gradlew.bat assembleRelease -PreactNativeArchitectures=%ARCHS% --build-cache
set "EXIT_CODE=%ERRORLEVEL%"

if %EXIT_CODE% neq 0 (
  echo.
  echo BUILD FAILED
  exit /b %EXIT_CODE%
)

echo.
echo BUILD SUCCESSFUL
echo APK: %cd%\app\build\outputs\apk\release\app-release.apk
exit /b 0
