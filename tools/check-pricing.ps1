# Legacy checker replaced: the authoritative check is verify-pricing.js.
# Run: node tools/verify-pricing.js
$root = Split-Path -Parent $PSScriptRoot
node (Join-Path $root "tools\verify-pricing.js")
exit $LASTEXITCODE
