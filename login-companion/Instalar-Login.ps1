[CmdletBinding()]
param(
 [string]$FoundryApp="$env:ProgramFiles\Foundry Virtual Tabletop\resources\app",
 [ValidatePattern('^[A-Za-z0-9_-]+$')][string]$WorldId='all',
 [ValidateLength(0,120)][string]$Title='',


 [switch]$Rollback
)
$ErrorActionPreference='Stop'
$app=(Resolve-Path -LiteralPath $FoundryApp).Path
$template=Join-Path $app 'templates\views\join.hbs'
$asset=Join-Path $app 'public\scripts\portal-astral-join.mjs'
$preflight=Join-Path $app 'public\scripts\portal-astral-preflight.js'
$config=Join-Path $app 'public\scripts\portal-astral.config.mjs'
$backupDir=Join-Path $app 'portal-astral-local-backup'
$backup=Join-Path $backupDir 'join.hbs.original'
$statePath=Join-Path $backupDir 'install-state.json'
$originalHash='410F453FE725C5DEFE326478AEA434F00E7E911DB554CCEC6FD272FE4E4C099C'
function Hash([string]$p){(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash}
$pkg=Get-Content -LiteralPath (Join-Path $app 'package.json') -Raw | ConvertFrom-Json
if($pkg.release.generation -ne 14 -or $pkg.release.build -ne 369){throw 'Foundry precisa ser v14 build 369. Nenhuma alteração realizada.'}
if($Rollback){
 if(!(Test-Path -LiteralPath $statePath)){throw 'Nenhuma instalação reconhecida.'}
 $state=Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
 if((Hash $backup) -ne $originalHash -or (Hash $template) -ne $state.patchedHash -or (Hash $asset) -ne $state.assetHash -or (Hash $config) -ne $state.configHash){throw 'Arquivos modificados desde instalação. Preserve os dados e faça revisão manual; nada alterado.'}
 if($state.preflightHash){if(!(Test-Path -LiteralPath $preflight) -or (Hash $preflight) -ne $state.preflightHash){throw 'Preflight modificado; nada alterado.'}}
 Copy-Item -LiteralPath $backup -Destination $template -Force
 if((Hash $template) -ne $originalHash){throw 'Restauração não confirmada; conserve backup.'}
 if($state.preflightHash){Remove-Item -LiteralPath $preflight}
 Remove-Item -LiteralPath $asset,$config,$statePath
 Write-Host 'Portal removido. Template original confirmado. Backup local preservado.'
 exit
}
if(!$WorldId){throw 'Informe -WorldId (ID da pasta do mundo), sem nomes de jogadores.'}
if((Hash $template) -ne $originalHash){throw 'Template não é o original conhecido do build 369. Nenhuma alteração (não empilhe com outro patch).'}
if((Test-Path -LiteralPath $preflight) -or (Test-Path -LiteralPath $asset) -or (Test-Path -LiteralPath $config) -or (Test-Path -LiteralPath $statePath)){throw 'Instalação anterior ou arquivos existentes encontrados. Nada alterado.'}
$source=Join-Path $PSScriptRoot 'portal-astral-join.mjs'
$preflightSource=Join-Path $PSScriptRoot 'portal-astral-preflight.js'
if(!(Test-Path -LiteralPath $preflightSource)){throw 'Arquivo preflight ausente.'}
if(!(Test-Path -LiteralPath $source)){throw 'Arquivo companion ausente.'}
if(!(Test-Path -LiteralPath $backupDir)){New-Item -ItemType Directory -Path $backupDir | Out-Null}
if(Test-Path -LiteralPath $backup){if((Hash $backup) -ne $originalHash){throw 'Backup existente divergente.'}}else{Copy-Item -LiteralPath $template -Destination $backup}
if((Hash $backup) -ne $originalHash){throw 'Backup inválido.'}
$createdAsset=$false;$createdConfig=$false;$createdPreflight=$false
try{
 Copy-Item -LiteralPath $source -Destination $asset
 $createdAsset=$true
 Copy-Item -LiteralPath $preflightSource -Destination $preflight
 $createdPreflight=$true
 $cfg=@{worldId=$WorldId;title=$Title}|ConvertTo-Json -Compress
 [IO.File]::WriteAllText($config,"export const CONFIG=Object.freeze($cfg);",[Text.UTF8Encoding]::new($false))
 $createdConfig=$true
 $patch='<script src="scripts/portal-astral-preflight.js"></script>'+[Environment]::NewLine+[IO.File]::ReadAllText($template)+[Environment]::NewLine+'<!-- Portal Astral (optional, scoped to configured world) -->'+[Environment]::NewLine+'<script type="module" src="scripts/portal-astral-join.mjs"></script>'+[Environment]::NewLine
 [IO.File]::WriteAllText($template,$patch,[Text.UTF8Encoding]::new($false))
 $state=@{originalHash=$originalHash;patchedHash=(Hash $template);assetHash=(Hash $asset);configHash=(Hash $config);preflightHash=(Hash $preflight)}|ConvertTo-Json
 [IO.File]::WriteAllText($statePath,$state,[Text.UTF8Encoding]::new($false))
 if((Hash $preflight) -ne (Hash $preflightSource)){throw 'Preflight diferente após cópia.'}
 if((Hash $asset) -ne (Hash $source)){throw 'Asset diferente após cópia.'}
 Write-Host 'Companion instalado e backup verificado. Nenhum processo reiniciado.'
 Write-Host "Mundo configurado: $WorldId"
}catch{
 if((Hash $template) -ne $originalHash){Copy-Item -LiteralPath $backup -Destination $template -Force}
 if($createdAsset){Remove-Item -LiteralPath $asset}
 if($createdConfig){Remove-Item -LiteralPath $config}
 if($createdPreflight){Remove-Item -LiteralPath $preflight}
 if(Test-Path -LiteralPath $statePath){Remove-Item -LiteralPath $statePath}
 throw
}
