' Abre o revisor.ps1 sem nenhuma janela piscando.
' Uso: wscript.exe revisor.vbs            -> fica aberto perto do relógio (inicia com o Windows)
'      wscript.exe revisor.vbs corrigir   -> corrige uma vez
Set fso = CreateObject("Scripting.FileSystemObject")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
modo = "residente"
If WScript.Arguments.Count > 0 Then modo = WScript.Arguments(0)
CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & pasta & "\revisor.ps1"" -Modo " & modo, 0, False
