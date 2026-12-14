param location string
param functionAppName string
param planName string
param storageAccountName string
param deploymentContainerName string
param blobEndpoint string
param appInsightsConnectionString string
param keyVaultUri string
param repositoryOwner string
param repositoryName string
param tags object

// Flex Consumption: scales to zero, no idle cost, and deploys from blob storage with managed identity.
resource plan 'Microsoft.Web/serverfarms@2024-11-01' = {
  name: planName
  location: location
  tags: tags
  kind: 'functionapp'
  sku: {
    name: 'FC1'
    tier: 'FlexConsumption'
  }
  properties: {
    reserved: true
  }
}

resource functionApp 'Microsoft.Web/sites@2024-11-01' = {
  name: functionAppName
  location: location
  tags: tags
  kind: 'functionapp,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    functionAppConfig: {
      deployment: {
        storage: {
          type: 'blobContainer'
          value: '${blobEndpoint}${deploymentContainerName}'
          authentication: {
            type: 'SystemAssignedIdentity'
          }
        }
      }
      runtime: {
        name: 'node'
        version: '24'
      }
      scaleAndConcurrency: {
        maximumInstanceCount: 2
        instanceMemoryMB: 512
      }
    }
    siteConfig: {
      minTlsVersion: '1.2'
      ftpsState: 'Disabled'
      appSettings: [
        {
          // Durable Functions state, read and written with the Function App identity (no keys).
          name: 'AzureWebJobsStorage__accountName'
          value: storageAccountName
        }
        {
          name: 'AzureWebJobsStorage__credential'
          value: 'managedidentity'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsightsConnectionString
        }
        {
          // Key Vault references: the function reads secrets with its managed identity.
          name: 'GITHUB_TOKEN'
          value: '@Microsoft.KeyVault(SecretUri=${keyVaultUri}secrets/github-merge-token/)'
        }
        {
          name: 'GITHUB_WEBHOOK_SECRET'
          value: '@Microsoft.KeyVault(SecretUri=${keyVaultUri}secrets/github-webhook-secret/)'
        }
        {
          name: 'REPOSITORY_OWNER'
          value: repositoryOwner
        }
        {
          name: 'REPOSITORY_NAME'
          value: repositoryName
        }
      ]
    }
  }
}

output functionAppName string = functionApp.name
output functionAppHostName string = functionApp.properties.defaultHostName
output principalId string = functionApp.identity.principalId
