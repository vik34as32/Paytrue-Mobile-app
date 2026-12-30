@echo off
setlocal

REM Safe Android clean for React Native New Architecture (RN 0.86+)
REM Avoid plain "gradlew clean" when codegen/jni folders are missing.

cd /d "%~dp0.."

echo [1/4] Removing android build caches...
if exist "android\app\.cxx" rmdir /s /q "android\app\.cxx"
if exist "android\app\build" rmdir /s /q "android\app\build"
if exist "android\build" rmdir /s /q "android\build"

echo [2/4] Generating codegen for native modules...
cd android
call gradlew.bat ^
  :react-native-async-storage_async-storage:generateCodegenArtifactsFromSchema ^
  :react-native-community_datetimepicker:generateCodegenArtifactsFromSchema ^
  :lottie-react-native:generateCodegenArtifactsFromSchema ^
  :react-native-image-picker:generateCodegenArtifactsFromSchema ^
  :react-native-vector-icons:generateCodegenArtifactsFromSchema ^
  :bam.tech_react-native-image-resizer:generateCodegenArtifactsFromSchema ^
  :react-native-gesture-handler:generateCodegenArtifactsFromSchema ^
  :react-native-safe-area-context:generateCodegenArtifactsFromSchema ^
  :react-native-screens:generateCodegenArtifactsFromSchema ^
  :react-native-svg:generateCodegenArtifactsFromSchema ^
  :react-native-reanimated:generateCodegenArtifactsFromSchema ^
  :react-native-worklets:generateCodegenArtifactsFromSchema
if errorlevel 1 goto :fail

echo [3/4] Running gradlew clean...
call gradlew.bat clean
if errorlevel 1 goto :fail

echo [4/4] Done. Now run: npm run android
goto :eof

:fail
echo.
echo Clean failed. Try closing Android Studio/Metro, then rerun this script.
exit /b 1
