param([string]$Chrome="$env:ProgramFiles\Google\Chrome\Application\chrome.exe")
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent;$temp=Join-Path $env:TEMP ('astral-editor-test-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory "$temp\login-companion","$temp\portal-astral","$temp\testes" | Out-Null
Copy-Item -Path "$root\portal-astral\*" "$temp\portal-astral";Copy-Item -LiteralPath "$root\login-companion\portal-astral-join.mjs","$root\login-companion\portal-astral-preflight.js" "$temp\login-companion";Copy-Item -LiteralPath "$root\login-companion\portal-astral.config.example.mjs" "$temp\login-companion\portal-astral.config.mjs";Copy-Item -Path "$PSScriptRoot\*.html" "$temp\testes"
foreach($case in @('editor','editor-mobile','login','login-mobile','login-auto','login-auto-mobile','login-preflight','gm','pause','pause-mobile','legacy')){
 $profile=Join-Path $temp ("profile-"+$case);$file=$case.Replace('-mobile','');$url=[uri]::new("$temp\testes\$file.html").AbsoluteUri;$size=if($case -match 'mobile'){'500,900'}else{'1440,900'}
 Start-Process -FilePath $Chrome -ArgumentList @('--headless=new','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check','--allow-file-access-from-files',"--user-data-dir=$profile","--window-size=$size",'--virtual-time-budget=40000','--dump-dom',$url) -RedirectStandardOutput "$temp\$case.txt" -RedirectStandardError "$temp\$case.log" -WindowStyle Hidden -Wait
 if([IO.File]::ReadAllText("$temp\$case.txt") -notmatch '<body[^>]*id="TEST-PASS"'){throw "Falha em $case; logs $temp"}
 Write-Host "$case PASS"
}
Write-Host "Testes concluídos em $temp. Foundry real não foi alterado."

$env:CHROME_PATH=$Chrome; node (Join-Path $PSScriptRoot "Executar-Midia.cjs");if($LASTEXITCODE){throw "Falha no teste isolado de mídia"}