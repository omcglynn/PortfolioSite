import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {media} from 'sanity-plugin-media'
import {schemaTypes, SINGLETONS} from './schemaTypes'
import {structure} from './structure'

const singletons = new Set<string>(SINGLETONS)

export default defineConfig({
  name: 'default',
  title: 'owenmc.me',
  projectId: 'icxqx7f7',
  dataset: 'production',
  plugins: [structureTool({structure}), media(), visionTool({defaultApiVersion: '2025-02-19'})],
  schema: {
    types: schemaTypes,
    // Singletons can't be created from "New document"; they live at fixed ids in the sidebar.
    templates: (templates) => templates.filter(({schemaType}) => !singletons.has(schemaType)),
  },
  document: {
    actions: (actions, {schemaType}) =>
      singletons.has(schemaType)
        ? actions.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : actions,
  },
})
