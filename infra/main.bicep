targetScope = 'resourceGroup'

@minLength(1)
@maxLength(64)
param environmentName string

param location string = resourceGroup().location
param sessionId string
param deployedBy string
param createdAt string

@description('App Service plan name')
param appServicePlanName string = 'asp-sertxito-prod-a96f'
@description('Web app name')
param webAppName string = 'app-sertxito-prod-a96f'
@description('Log Analytics workspace name')
param logAnalyticsName string = 'log-sertxito-prod-a96f'
@description('Application Insights component name')
param appInsightsName string = 'appi-sertxito-prod-a96f'
@description('Pipeline user-assigned identity name')
param pipelineIdentityName string = 'id-sertxito-cicd-a96f'
@description('Storage account for Durable Functions state (globally unique, lowercase)')
param scheduledMergeStorageName string = 'stmergesertxitoa96f'
@description('Deployment container of the scheduled merge Function App')
param scheduledMergeDeploymentContainer string = 'app-package-scheduled-merge'
@description('Key Vault holding the GitHub token and webhook secret')
param keyVaultName string = 'kv-sertxito-merge-a96f'
@description('Scheduled merge Function App name')
param scheduledMergeFunctionName string = 'func-sertxito-merge-a96f'
@description('Consumption plan name for the scheduled merge Function App')
param scheduledMergePlanName string = 'plan-sertxito-merge-a96f'
@description('OIDC subject GitHub presents for the production environment (immutable-ID format)')
param githubOidcSubject string = 'repo:Sertxito@25170262/web@1437160341:environment:production'

var tags = {
  'app-onboard-skill': 'true'
  'app-onboard-session-id': sessionId
  'created-at': createdAt
  environment: environmentName
  'deployed-by': deployedBy
}

module logAnalytics './modules/log-analytics.bicep' = {
  name: 'log-analytics'
  params: {
    location: location
    workspaceName: logAnalyticsName
    tags: tags
  }
}

module appInsights './modules/app-insights.bicep' = {
  name: 'app-insights'
  params: {
    location: location
    appInsightsName: appInsightsName
    workspaceResourceId: logAnalytics.outputs.workspaceId
    tags: tags
  }
}

module appServicePlan './modules/app-service-plan.bicep' = {
  name: 'app-service-plan'
  params: {
    location: location
    planName: appServicePlanName
    tags: tags
  }
}

module webApp './modules/app-service.bicep' = {
  name: 'web-app'
  params: {
    location: location
    appServicePlanId: appServicePlan.outputs.planId
    appServiceName: webAppName
    appInsightsConnectionString: appInsights.outputs.connectionString
    tags: tags
  }
}

module pipelineIdentity './modules/pipeline-identity.bicep' = {
  name: 'pipeline-identity'
  params: {
    location: location
    identityName: pipelineIdentityName
    githubOidcSubject: githubOidcSubject
    tags: tags
  }
}

module storage './modules/storage.bicep' = {
  name: 'scheduled-merge-storage'
  params: {
    location: location
    storageAccountName: scheduledMergeStorageName
    deploymentContainerName: scheduledMergeDeploymentContainer
    tags: tags
  }
}

module keyVault './modules/key-vault.bicep' = {
  name: 'key-vault'
  params: {
    location: location
    keyVaultName: keyVaultName
    tags: tags
  }
}

module scheduledMergeFunction './modules/scheduled-merge-function.bicep' = {
  name: 'scheduled-merge-function'
  params: {
    location: location
    functionAppName: scheduledMergeFunctionName
    planName: scheduledMergePlanName
    storageAccountName: storage.outputs.storageAccountName
    deploymentContainerName: scheduledMergeDeploymentContainer
    blobEndpoint: storage.outputs.blobEndpoint
    appInsightsConnectionString: appInsights.outputs.connectionString
    keyVaultUri: keyVault.outputs.keyVaultUri
    repositoryOwner: 'Sertxito'
    repositoryName: 'web'
    tags: tags
  }
}

module storageRoles './modules/storage-roles.bicep' = {
  name: 'scheduled-merge-storage-roles'
  params: {
    storageAccountName: storage.outputs.storageAccountName
    principalId: scheduledMergeFunction.outputs.principalId
  }
}

module keyVaultReader './modules/key-vault-secrets-reader.bicep' = {
  name: 'key-vault-secrets-reader'
  params: {
    keyVaultName: keyVault.outputs.keyVaultName
    principalId: scheduledMergeFunction.outputs.principalId
  }
}

output webAppName string = webApp.outputs.appServiceName
output webAppDefaultHostName string = webApp.outputs.defaultHostName
output pipelineIdentityClientId string = pipelineIdentity.outputs.clientId
output pipelineIdentityPrincipalId string = pipelineIdentity.outputs.principalId
output appInsightsName string = appInsights.outputs.appInsightsName
output scheduledMergeFunctionHostName string = scheduledMergeFunction.outputs.functionAppHostName
output keyVaultUri string = keyVault.outputs.keyVaultUri
