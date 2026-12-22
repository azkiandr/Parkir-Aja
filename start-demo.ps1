$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$mysqlBin = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe'
$mysqlClient = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
$mysqlBase = 'C:\Program Files\MySQL\MySQL Server 8.0'
$dataDir = 'C:\Users\msigf\AppData\Local\Temp\opencode\parkiraja-mysql-data'
$sqlFile = Join-Path $projectRoot 'database\parkiraja_mysql.sql'

function Test-Port([int]$Port) {
    return [bool](Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -eq $Port })
}

if (-not (Test-Path $mysqlBin)) {
    throw "MySQL Server 8.0 tidak ditemukan di $mysqlBin"
}

if (-not (Test-Port 3306)) {
    if (-not (Test-Path (Join-Path $dataDir 'mysql'))) {
        New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
        & $mysqlBin --no-defaults --basedir=$mysqlBase --datadir=$dataDir --initialize-insecure `
            --log-error='C:\Users\msigf\AppData\Local\Temp\opencode\parkiraja-mysql-init.log'
    }

    $args = "--no-defaults --basedir=`"$mysqlBase`" --datadir=`"$dataDir`" --lc-messages-dir=`"$mysqlBase\share`" --port=3306 --bind-address=127.0.0.1 --mysqlx=OFF --console"
    Start-Process -FilePath $mysqlBin -ArgumentList $args -WindowStyle Hidden

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        if (Test-Port 3306) { break }
    }
}

$prevEAP = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$dbExists = & $mysqlClient --no-defaults -h 127.0.0.1 -P 3306 -u root -N -B `
    -e "SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='PROJECT'" 2>$null
$ErrorActionPreference = $prevEAP

if ($LASTEXITCODE -ne 0 -or $dbExists -ne '1') {
    & $mysqlClient --no-defaults -h 127.0.0.1 -P 3306 -u root -e "source $($sqlFile -replace '\\','/')"
}

if (-not (Test-Port 3001)) {
    Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','dev' -WorkingDirectory $projectRoot -WindowStyle Hidden
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        if (Test-Port 3001) { break }
    }
}

Write-Host "MySQL  : $(if (Test-Port 3306) { 'aktif di 127.0.0.1:3306' } else { 'GAGAL aktif' })"
Write-Host "Web    : $(if (Test-Port 3001) { 'http://localhost:3001' } else { 'GAGAL aktif' })"
Write-Host "Database PROJECT siap dipakai (MySQL, bukan PostgreSQL)."
