$ErrorActionPreference = "Stop"
$ProjectRef = "mvoitbxqwpemvcqakhcs"
$Functions = @(
  "customers", "backup", "analytics", "collections", "faqs", "messages",
  "upload", "products", "posts", "my-orders", "discounts", "gallery",
  "genres", "drive-mappings", "audit", "chat", "stats", "bundles",
  "stream", "homepage", "settings", "orders"
)

Write-Host "Linking Supabase project $ProjectRef..."
supabase link --project-ref $ProjectRef
if ($LASTEXITCODE -ne 0) { throw "Supabase link failed." }

foreach ($FunctionName in $Functions) {
  Write-Host "Deploying Edge Function: $FunctionName"
  supabase functions deploy $FunctionName --project-ref $ProjectRef
  if ($LASTEXITCODE -ne 0) { throw "Deployment failed for function: $FunctionName" }
}

Write-Host "All 22 Edge Functions deployed. Now verify required Edge Function secrets and test each integration."
