# Zet het F1 Scoreboard op een USB-stick voor de laptop zonder internet.
param([string]$Drive)

$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

function Stop-Script([string]$Message) {
    Write-Host ""
    Write-Host "GESTOPT: $Message" -ForegroundColor Red
    exit 1
}

if (-not $Drive) {
    $sticks = @(Get-Volume | Where-Object { $_.DriveType -eq "Removable" -and $_.DriveLetter -and $_.Size -gt 0 })
    if ($sticks.Count -eq 0) { Stop-Script "Geen USB-stick gevonden. Steek hem in, of geef de letter op met -Drive E" }
    if ($sticks.Count -gt 1) { Stop-Script "Meerdere USB-sticks gevonden. Geef de letter op met -Drive E" }
    $Drive = [string]$sticks[0].DriveLetter
}
$target = $Drive.Substring(0, 1).ToUpper() + ":\"
if ($target -eq "$env:SystemDrive\") { Stop-Script "$target is de Windows-schijf, geen USB-stick." }
if (-not (Test-Path $target)) { Stop-Script "$target bestaat niet." }
if ((Get-Volume -DriveLetter $target[0]).SizeRemaining -lt 2GB) { Stop-Script "Maak minstens 2 GB vrij op $target" }

docker info --format "{{.ServerVersion}}" | Out-Null
if ($LASTEXITCODE -ne 0) { Stop-Script "Start eerst Docker Desktop en wacht op 'Engine running'." }
if ((git -C $repo branch --show-current) -ne "main") { Stop-Script "Schakel eerst over naar de branch main." }
if (git -C $repo status --porcelain --untracked-files=no) { Stop-Script "Er zijn wijzigingen die nog niet zijn gecommit." }

Write-Host "App bouwen..."
docker compose --project-directory $repo -p f1-scoreboard build app
if ($LASTEXITCODE -ne 0) { Stop-Script "Bouwen mislukt." }
docker image inspect postgres:15-alpine --format "{{.Id}}" | Out-Null
if ($LASTEXITCODE -ne 0) {
    docker pull postgres:15-alpine
    if ($LASTEXITCODE -ne 0) { Stop-Script "De database-image kon niet worden opgehaald." }
}

Write-Host "Bestanden naar $target schrijven..."
docker save -o "${target}f1-app.tar" f1-scoreboard-app:latest
if ($LASTEXITCODE -ne 0) { Stop-Script "De app kon niet worden opgeslagen." }
docker save -o "${target}f1-db.tar" postgres:15-alpine
if ($LASTEXITCODE -ne 0) { Stop-Script "De database-image kon niet worden opgeslagen." }
git -C $repo bundle create "${target}f1-code.bundle" main
if ($LASTEXITCODE -ne 0) { Stop-Script "De code kon niet worden opgeslagen." }

# Linux heeft regeleinden zonder CR nodig.
$text = [IO.File]::ReadAllText((Join-Path $PSScriptRoot "F1-BIJWERKEN.sh")).Replace("`r`n", "`n")
[IO.File]::WriteAllText("${target}F1-BIJWERKEN.sh", $text, (New-Object Text.UTF8Encoding($false)))

Get-ChildItem $target -File -Filter "f1-*" | Select-Object Name, @{n = "MB"; e = { [math]::Round($_.Length / 1MB, 1) } } | Format-Table -AutoSize
Write-Host "KLAAR. Werp de stick veilig uit." -ForegroundColor Green
