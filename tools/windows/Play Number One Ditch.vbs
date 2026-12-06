' Journey to the Number One Ditch, for Windows: opens the game in its own window (Microsoft Edge's app
' mode, which comes with Windows 10 and 11) from the files in this folder. No internet needed, and
' nothing from the website. Save files are kept in %LOCALAPPDATA%\NumberOneDitch.
Option Explicit
Dim sh, fso, here, page, data, edge, candidates, c
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
If Not fso.FileExists(here & "\game\index.html") Then
  MsgBox "The game files aren't next to this launcher. Extract the whole download first (right-click it, Extract All), then run this from the extracted folder.", vbExclamation, "Number One Ditch"
  WScript.Quit
End If
page = "file:///" & Replace(Replace(here, "\", "/"), " ", "%20") & "/game/index.html"
data = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\NumberOneDitch"
candidates = Array(sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%") & "\Microsoft\Edge\Application\msedge.exe", _
                   sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Microsoft\Edge\Application\msedge.exe", _
                   sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\Microsoft\Edge\Application\msedge.exe")
edge = ""
For Each c In candidates
  If edge = "" And fso.FileExists(c) Then edge = c
Next
If edge = "" Then
  MsgBox "This needs Microsoft Edge, which comes with Windows. It doesn't seem to be installed on this computer.", vbExclamation, "Number One Ditch"
  WScript.Quit
End If
sh.Run """" & edge & """ --app=""" & page & """ --user-data-dir=""" & data & """ --allow-file-access-from-files --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check --window-size=980,700", 1, False
