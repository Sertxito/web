#requires -Version 7
<#
.SYNOPSIS
  One-time setup of GitHub Actions -> Azure OIDC for Sertxito/web.

.DESCRIPTION
  Run after the first `az deployment group create` of infra/main.bicep (which creates the
  pipeline managed identity and its federated credential). Requires:
    - az CLI logged in with Owner (or User Access Administrator) on the resource group
    - gh CLI logged in with admin rights on the repository
#>
param(
  [string]$Repo = "Sertxito/web",
  [string]$ResourceGroup = "sertxito",
  [string]$IdentityName = "id-sertxito-cicd-a96f",
  [string]$WebAppName = "app-sertxito-prod-a96f",
  [string]$Environment = "production",
  [switch]$ProtectMain
)

$ErrorActionPreference = "Stop"

$subscriptionId = az account show --query id -o tsv
$tenantId = az account show --query tenantId -o tsv
$rgId = az group show --name $ResourceGroup --query id -o tsv

$identity = az identity show --resource-group $ResourceGroup --name $IdentityName -o json | ConvertFrom-Json
if (-not $identity) { throw "Identity $IdentityName not found. Deploy infra/main.bicep first." }

Write-Host "Assigning Contributor on $ResourceGroup to $IdentityName..."
$existing = az role assignment list --assignee $identity.principalId --scope $rgId --role Contributor --query "[0].id" -o tsv
if (-not $existing) {
  az role assignment create `
    --assignee-object-id $identity.principalId `
    --assignee-principal-type ServicePrincipal `
    --role Contributor `
    --scope $rgId | Out-Null
}

Write-Host "Creating GitHub environment '$Environment'..."
gh api --method PUT "repos/$Repo/environments/$Environment" --silent

Write-Host "Setting environment variables..."
$vars = [ordered]@{
  AZURE_CLIENT_ID       = $identity.clientId
  AZURE_TENANT_ID       = $tenantId
  AZURE_SUBSCRIPTION_ID = $subscriptionId
  AZURE_RESOURCE_GROUP  = $ResourceGroup
  AZURE_WEBAPP_NAME     = $WebAppName
}
foreach ($name in $vars.Keys) {
  gh variable set $name --repo $Repo --env $Environment --body $vars[$name]
}

if ($ProtectMain) {
  Write-Host "Requiring the CI check on main..."
  $body = @{
    required_status_checks        = @{ strict = $true; contexts = @("Lint, test and build") }
    enforce_admins                = $false
    required_pull_request_reviews = $null
    restrictions                  = $null
  } | ConvertTo-Json -Depth 5
  $body | gh api --method PUT "repos/$Repo/branches/main/protection" --input - --silent
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "Branch protection not applied (private repos need GitHub Pro/Team). CI still runs on every PR; check it before merging."
  }
}

Write-Host "Done. Merges to main will now deploy to https://$WebAppName.azurewebsites.net"
