import {defineArrayMember, defineField, defineType} from 'sanity'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {orderRankField} from '@sanity/orderable-document-list'
import {mediaField} from '../objects/media'
import {hiddenField, linkObject, stringList, tagsField} from '../objects/shared'

export const PROJECT_KINDS = [
  {title: 'Featured (real work)', value: 'featured'},
  {title: 'Project (class, hackathon)', value: 'project'},
  {title: 'Paper', value: 'paper'},
]

export const project = defineType({
  name: 'project',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'media', title: 'Media'},
    {name: 'links', title: 'Links'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    defineField({name: 'name', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'settings',
      description: 'Becomes the window id (project:<slug>). Changing it resets visitors’ quest progress for this project.',
      options: {source: 'name'},
      validation: (r) => r.required(),
    }),
    defineField({name: 'title', title: 'Window title', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'kind',
      title: 'Group',
      type: 'string',
      group: 'content',
      options: {list: PROJECT_KINDS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'project',
      validation: (r) => r.required(),
    }),
    defineField({name: 'type', title: 'Type of project', type: 'string', group: 'content', description: 'e.g. "Website (client work)"'}),
    defineField({name: 'year', type: 'string', group: 'content'}),
    defineField({name: 'role', type: 'string', group: 'content'}),
    defineField({name: 'tagline', type: 'string', group: 'content', description: 'One punchy line, the window headline.', validation: (r) => r.required()}),
    defineField({name: 'summary', type: 'text', rows: 4, group: 'content', validation: (r) => r.required()}),
    {...stringList('highlights', 'Highlights', 'Short, results-focused bullets under the headline.'), group: 'content'},
    {...stringList('features', 'Features'), group: 'content'},
    defineField({name: 'stack', type: 'array', of: [{type: 'string'}], options: {layout: 'tags'}, group: 'content'}),
    defineField({
      name: 'story',
      type: 'object',
      group: 'content',
      options: {collapsible: true, collapsed: true},
      fields: [defineField({name: 'text', type: 'text', rows: 3}), {...linkObject}],
    }),
    defineField({name: 'icon', type: 'image', group: 'media', description: 'Desktop and Explorer icon (square PNG).'}),
    {...mediaField('gallery', 'Screenshots and demos'), group: 'media'},
    defineField({name: 'live', title: 'Live site or demo', type: 'url', group: 'links'}),
    defineField({name: 'code', title: 'Source code', type: 'url', group: 'links'}),
    defineField({name: 'codeNote', title: 'Note when there is no code link', type: 'string', group: 'links'}),
    defineField({
      name: 'documents',
      title: 'Related documents',
      type: 'array',
      group: 'links',
      of: [defineArrayMember({type: 'reference', to: [{type: 'fileDocument'}]})],
    }),
    defineField({name: 'showOnDesktop', title: 'Show on desktop', type: 'boolean', initialValue: false, group: 'settings'}),
    {...tagsField, group: 'settings'},
    {...hiddenField, group: 'settings'},
    orderRankField({type: 'project', hidden: true}),
  ],
  orderings: [
    {title: 'Year, newest first', name: 'yearDesc', by: [{field: 'year', direction: 'desc'}]},
    {title: 'Name', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'name', year: 'year', kind: 'kind', hidden: 'hidden', media: 'icon'},
    prepare: ({title, year, kind, hidden, media}) => ({
      title,
      subtitle: [PROJECT_KINDS.find((k) => k.value === kind)?.title.split(' (')[0], year, hidden && 'Hidden']
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
