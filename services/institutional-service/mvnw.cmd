@echo off
setlocal
set "MAVEN_VERSION=3.9.11"
set "MAVEN_ROOT=%USERPROFILE%\.m2\wrapper\dists"
set "MAVEN_HOME=%MAVEN_ROOT%\apache-maven-%MAVEN_VERSION%"
set "MAVEN_ARCHIVE=%MAVEN_ROOT%\apache-maven-%MAVEN_VERSION%-bin.zip"

if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
  if not exist "%MAVEN_ROOT%" mkdir "%MAVEN_ROOT%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.11/apache-maven-3.9.11-bin.zip' -OutFile '%MAVEN_ARCHIVE%'; Expand-Archive -LiteralPath '%MAVEN_ARCHIVE%' -DestinationPath '%MAVEN_ROOT%' -Force; Remove-Item -LiteralPath '%MAVEN_ARCHIVE%' -Force"
  if errorlevel 1 exit /b 1
)

call "%MAVEN_HOME%\bin\mvn.cmd" %*
exit /b %ERRORLEVEL%
