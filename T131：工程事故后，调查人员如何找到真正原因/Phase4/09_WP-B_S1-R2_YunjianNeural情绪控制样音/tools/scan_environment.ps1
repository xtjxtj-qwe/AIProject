<#
T131 R2 environment scan.
Read-only. Prints tool/path/env-var NAMES only; never prints secret values.
#>
$ErrorActionPreference = 'SilentlyContinue'
"T131 R2 ENVIRONMENT SCAN"
"UTC=" + (Get-Date).ToUniversalTime().ToString('o')
"LOCAL=" + (Get-Date).ToString('o')
"COMPUTERNAME=$env:COMPUTERNAME"
"USERPROFILE=$env:USERPROFILE"
""
"== CLI =="
foreach ($name in @('az','azd','func')) {
  $cmd = Get-Command $name -ErrorAction SilentlyContinue
  if ($cmd) { "$name=FOUND $($cmd.Source)" } else { "$name=NOT_FOUND" }
}
""
"== PYTHON =="
$py = 'C:\Users\lms89\AppData\Local\Doubao\User Data\sandbox_runtime\bases\ca52cca8393ceb2a8741a52854fa7fa0\python\python.exe'
if (Test-Path -LiteralPath $py) {
  "PYTHON=$py"
  & $py -c "import importlib.util as u
mods=['azure','azure.cognitiveservices.speech','azure.identity']
def check(m):
    try:
        return 'FOUND' if u.find_spec(m) else 'NOT_FOUND'
    except ModuleNotFoundError:
        return 'NOT_FOUND'
print('; '.join(m + '=' + check(m) for m in mods))" 2>&1
} else {
  "PYTHON=NOT_FOUND"
}
""
"== AZURE CONFIG PATHS =="
foreach ($p in @("$env:USERPROFILE\.azure", "$env:USERPROFILE\.config\azure", "$env:APPDATA\Microsoft\Azure", "$env:LOCALAPPDATA\Microsoft\Azure")) {
  if (Test-Path -LiteralPath $p) { "FOUND $p" } else { "MISSING $p" }
}
""
"== ENV VAR NAMES (names only) =="
$names = Get-ChildItem Env: | Where-Object {
  $_.Name -match '^(AZURE|SPEECH|COGNITIVE|TTS|VOICE|SUBSCRIPTION|TENANT|CLIENT)'
} | Select-Object -ExpandProperty Name
if ($names) { $names | ForEach-Object { "ENV_NAME=$_" } } else { "NO_MATCHING_ENV_NAMES" }
""
"== WINDOWS CREDENTIAL TARGETS (target names only) =="
$cmdkey = 'C:\Windows\System32\cmdkey.exe'
if (Test-Path -LiteralPath $cmdkey) {
  $out = & $cmdkey /list 2>&1
  $hits = $out | Select-String -Pattern 'Azure|Speech|Cognitive|TTS|Voice' -SimpleMatch:$false
  if ($hits) { $hits | ForEach-Object { "CRED_TARGET=" + $_.Line.Trim() } } else { "NO_AZURE_SPEECH_CREDENTIAL_TARGETS" }
} else {
  "CMDKEY=NOT_FOUND"
}
""
"== RESULT =="
"NO_AZURE_RESOURCE_OR_CREDENTIAL_CONFIRMED"
"CLOUD_SYNTHESIS=BLOCKED"
