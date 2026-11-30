import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: 'icxqx7f7', dataset: 'production'},
  // Hosted at https://owenmc.sanity.studio. After the first deploy, `sanity deploy` prints an
  // appId; adding it under `deployment.appId` replaces this deprecated option.
  studioHost: 'owenmc',
})
