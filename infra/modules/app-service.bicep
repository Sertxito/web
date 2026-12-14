param location string
param appServicePlanId string
param appServiceName string
param appInsightsConnectionString string
param tags object

resource appService 'Microsoft.Web/sites@2026-08-01' = {
  name: appServiceName
  location: location
  tags: tags
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: appServicePlanId
    httpsOnly: true
    siteConfig: {
      appSettings: [
        {
          name: 'SCM_DO_BUILD_DURING_DEPLOYMENT'
          value: 'false'
        }
        {
          name: 'ENABLE_ORYX_BUILD'
          value: 'false'
        }
        {
          name: 'WEBSITE_RUN_FROM_PACKAGE'
          value: '0'
        }
        {
          name: 'NODE_ENV'
          value: 'production'
        }
        {
          name: 'HOSTNAME'
          value: '0.0.0.0'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsightsConnectionString
        }
        {
          name: 'ApplicationInsightsAgent_EXTENSION_VERSION'
          value: '~3'
        }
      ]
    }
  }
}

// Runtime settings live in sites/config/web; declaring them here keeps what-if in sync with production.
resource siteConfigWeb 'Microsoft.Web/sites/config@2026-08-01' = {
  parent: appService
  name: 'web'
  properties: {
    linuxFxVersion: 'NODE|24-lts'
    appCommandLine: 'node server.js'
    minTlsVersion: '1.2'
    ftpsState: 'Disabled'
    alwaysOn: true
    http20Enabled: true
    healthCheckPath: '/'
    scmType: 'None'
    localMySqlEnabled: false
    netFrameworkVersion: 'v4.0'
  }
}

resource scmAuth 'Microsoft.Web/sites/basicPublishingCredentialsPolicies@2026-08-01' = {
  parent: appService
  name: 'scm'
  properties: {
    // Deployments authenticate with Entra ID (GitHub OIDC), so basic auth stays off.
    allow: false
  }
}

resource ftpAuth 'Microsoft.Web/sites/basicPublishingCredentialsPolicies@2026-08-01' = {
  parent: appService
  name: 'ftp'
  properties: {
    allow: false
  }
}

output appServiceName string = appService.name
output appServiceId string = appService.id
output defaultHostName string = appService.properties.defaultHostName
output principalId string = appService.identity.principalId
