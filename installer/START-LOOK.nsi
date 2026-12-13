; START LOOK Windows installer. The release workflow supplies publish/ and assets/start-look.ico.
Unicode true
Name "START LOOK"
!ifndef APP_VERSION
  !define APP_VERSION "0.0.0"
!endif
OutFile "START-LOOK-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\START LOOK"
InstallDirRegKey HKCU "Software\START LOOK" "InstallDir"
RequestExecutionLevel user
Icon "assets\start-look.ico"
UninstallIcon "assets\start-look.ico"
ShowInstDetails show
ShowUnInstDetails show

!include "MUI2.nsh"
!include "Sections.nsh"
!define MUI_ABORTWARNING
!define MUI_ICON "assets\start-look.ico"
!define MUI_UNICON "assets\start-look.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "assets\installer.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "assets\installer.bmp"
!define MUI_FINISHPAGE_RUN "$INSTDIR\START-LOOK.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch START LOOK"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "English"

; Windows 11 rounds the installer window when supported. Older Windows safely ignores this.
Function .onInit
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 33, *i 2, i 4) i .r0'
FunctionEnd

Section "START LOOK application (required)" SEC_APP
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "publish\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\START LOOK" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "DisplayName" "START LOOK"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "Publisher" "START LOOK"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK" "NoRepair" 1
SectionEnd

Section /o "Create a desktop shortcut" SEC_DESKTOP
  CreateShortcut "$DESKTOP\START LOOK.lnk" "$INSTDIR\START-LOOK.exe" "" "$INSTDIR\START-LOOK.exe" 0
SectionEnd

Section /o "Run START LOOK when I sign in" SEC_STARTUP
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "STARTLOOK" '"$INSTDIR\START-LOOK.exe" --tray --silent'
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\START LOOK.lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "STARTLOOK"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\START LOOK"
  DeleteRegKey HKCU "Software\START LOOK"
  RMDir /r "$INSTDIR"
SectionEnd
