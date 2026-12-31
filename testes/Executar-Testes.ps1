[CmdletBinding()]
param([string]$Chrome="$env:ProgramFiles\Google\Chrome\Application\chrome.exe")
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$fixture=Join-Path $env:TEMP ('portal-astral-test-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory "$fixture\login-companion","$fixture\portal-astral","$fixture\testes" | Out-Null
Copy-Item -LiteralPath "$root\login-companion\portal-astral-join.mjs" "$fixture\login-companion"
Copy-Item -LiteralPath "$root\login-companion\portal-astral.config.example.mjs" "$fixture\login-companion\portal-astral.config.mjs"
Copy-Item -Path "$root\portal-astral\*" "$fixture\portal-astral"
Copy-Item -LiteralPath "$PSScriptRoot\login.html","$PSScriptRoot\pause.html" "$fixture\testes"
if(!(Test-Path -LiteralPath $Chrome)){throw 'Chrome não encontrado. Informe -Chrome com caminho do executável Chromium.'}
foreach($case in @('login','login-guard','login-mobile','pause','pause-disabled','pause-mobile')){
 $profile=Join-Path $fixture ("profile-"+$case)
 $file=if($case.StartsWith('login')){"$fixture\testes\login.html"}else{"$fixture\testes\pause.html"}
 $url=[uri]::new($file).AbsoluteUri
 if($case -match 'guard|disabled'){$url+='?wrong=1'}
 $size=if($case -match 'mobile'){'500,900'}else{'1440,900'}
 $dom="$fixture\$case.txt";$log="$fixture\$case.log"
 Start-Process -FilePath $Chrome -ArgumentList @('--headless=new','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check','--allow-file-access-from-files',"--user-data-dir=$profile","--window-size=$size",'--virtual-time-budget=5000','--dump-dom',$url) -RedirectStandardOutput $dom -RedirectStandardError $log -WindowStyle Hidden -Wait
 if([IO.File]::ReadAllText($dom) -notmatch 'id="TEST-PASS"'){throw "Falha $case; logs $fixture"}
 Write-Host "$case PASS"
}
Write-Host "Testes concluídos; arquivos temporários em $fixture. Nenhuma instalação real alterada."