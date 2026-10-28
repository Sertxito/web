# Pipeline setup (GitHub Actions → Azure App Service)

## Flow

| Event | Workflow | What happens |
|-------|----------|--------------|
| PR to `main` | `ci.yml` | `npm ci`, lint, typecheck, unit tests, build, standalone package + HTTP smoke tests. No Azure access. |
| PR to `main` touching `infra/` | `infra.yml` | `az bicep build` only. |
| Merge/push to `main` | `deploy.yml` | Runs CI, then deploys the tested `app.zip` to `app-sertxito-prod-a96f` via OIDC and checks HTTP 200. |
| Merge/push to `main` touching `infra/` | `infra.yml` | `what-if` + `az deployment group create` on resource group `sertxito`. |

Authentication uses the user-assigned managed identity `id-sertxito-cicd-a96f` with a federated credential for
`repo:Sertxito@25170262/web@1437160341:environment:production` (GitHub's immutable-ID subject format, set by
`githubOidcSubject` in `infra/main.parameters.json`). No secrets are stored in GitHub. If login fails with
`AADSTS700213`, copy the "subject claim" printed by `azure/login` into that parameter.

## One-time setup

1. Provision the infrastructure once from your machine (Owner on the subscription):

   ```powershell
   az deployment group create --resource-group sertxito --template-file infra/main.bicep --parameters infra/main.parameters.json
   ```

2. Grant the pipeline identity access and configure GitHub (needs `az` and `gh` logged in):

   ```powershell
   ./scripts/setup-azure-auth-for-pipeline.ps1 -ProtectMain
   ```

   This assigns **Contributor** on `sertxito` to the identity, creates the `production` environment and sets
   `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP` and `AZURE_WEBAPP_NAME`.
   `-ProtectMain` requires the `Lint, test and build` check before merging into `main`. Branch protection on private repositories needs GitHub Pro/Team; on GitHub Free the script only warns, and you must confirm the CI check is green before merging.

3. Open a PR to `main`; after merge the site deploys automatically.

To require manual approval before production, add reviewers in **Settings → Environments → production**.

## Custom domain (`www.sertxito.es`)

1. At your DNS provider create:
   - `CNAME www → app-sertxito-prod-a96f.azurewebsites.net`
   - `TXT asuid.www → ` value of `az webapp show -g sertxito -n app-sertxito-prod-a96f --query customDomainVerificationId -o tsv`
2. Bind the hostname and a free managed certificate:

   ```powershell
   az webapp config hostname add -g sertxito --webapp-name app-sertxito-prod-a96f --hostname www.sertxito.es
   az webapp config ssl create -g sertxito -n app-sertxito-prod-a96f --hostname www.sertxito.es
   az webapp config ssl bind -g sertxito -n app-sertxito-prod-a96f --certificate-thumbprint <thumbprint> --ssl-type SNI
   ```
