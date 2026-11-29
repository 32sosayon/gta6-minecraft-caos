# Uso: .\guardar.ps1 "mensaje de la version"
# Guarda la version en git, la sube a GitHub y GitHub construye el APK y lo publica en Releases.
param([string]$Mensaje = "nueva version")
$gh = if (Get-Command gh -ErrorAction SilentlyContinue) { "gh" } else { "C:\Users\Admin\gh-cli\bin\gh.exe" }
& $gh auth status *> $null
if ($LASTEXITCODE -ne 0) { Write-Host "Falta iniciar sesion: ejecuta primero  & '$gh' auth login"; exit 1 }
git add -A
git commit -m $Mensaje
if (-not (git remote)) {
  & $gh repo create gta6-minecraft-caos --private --source . --remote origin --push
} else {
  git push origin main
}
Write-Host "Listo. El APK aparece en Releases en ~5 minutos."
