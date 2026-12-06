; Napkin installer customisation (electron-builder includes build/installer.nsh automatically).
;
; By default the one-click installer opens the app when it finishes through the Start menu
; shortcut it has just created. On some machines Windows can't resolve that brand-new
; shortcut yet and shows "Windows no puede encontrar el archivo ...\Napkin.lnk", and the app
; doesn't open. Launching the executable directly avoids that.
!macro customInstall
  StrCpy $launchLink "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
!macroend
