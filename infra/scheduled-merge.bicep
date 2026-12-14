targetScope = 'resourceGroup'

param location string = resourceGroup().location
param appInsightsName string = 'appi-sertxito-prod-a96f'
param scheduledMergeStorageName string = 'stmergesertxitoa96f'
param scheduledMergeDeploymentContainer string = 'app-package-scheduled-merge'
param keyVaultName string = 'kv-sertxito-merge-a96f'
param scheduledMergeFunctionName string = 'func-sertxito-merge-a96f'
param scheduledMergePlanName string = 'plan-sertxito-merge-a96f'
param repositoryOwner string = 'Sertxito'
param repositoryName string = 'web'
param sessionId string
param deployedBy string
param createdAt string
param environmentName string

var tags = {
  'app-onboard-skill': 'true'
  'app-onboard-session-id': sessionId
  'created-at': createdAt
  environment: environmentName
  'deployed-by': deployedBy
  component: 'scheduled-merge'
}

// Existing component created by main.bicep; only read here, never modified.
resource appInsights 'Microsoft.Insights/components@2020-02-02' existing = {
  name: appInsightsName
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
  name: 'scheduled-merge-key-vault'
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
    appInsightsConnectionString: appInsights.properties.ConnectionString
    keyVaultUri: keyVault.outputs.keyVaultUri
    repositoryOwner: repositoryOwner
    repositoryName: repositoryName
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
  name: 'scheduled-merge-key-vault-reader'
  params: {
    keyVaultName: keyVault.outputs.keyVaultName
    principalId: scheduledMergeFunction.outputs.principalId
  }
}

output scheduledMergeFunctionHostName string = scheduledMergeFunction.outputs.functionAppHostName
output keyVaultUri string = keyVault.outputs.keyVaultUri
