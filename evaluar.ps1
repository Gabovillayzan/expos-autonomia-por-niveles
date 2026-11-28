# Corre el examen (8 casos) y decide el nivel. Uso: .\evaluar.ps1   o   .\evaluar.ps1 guardar
$env:PROMPTFOO_DISABLE_TELEMETRY = "1"
$env:PROMPTFOO_DISABLE_UPDATE = "1"
npx -y promptfoo@0.126.0 eval -c promptfooconfig.yaml --no-cache -o logs/resultados.json
node scripts/promover.js
if ($args -contains "guardar") {
  $v = (Get-Content logs/control.json | ConvertFrom-Json).version
  Copy-Item logs/estado_evals.json "logs/respaldo/estado_evals_$v.json" -Force
  Write-Host "  Corrida guardada en logs/respaldo/estado_evals_$v.json"
}
