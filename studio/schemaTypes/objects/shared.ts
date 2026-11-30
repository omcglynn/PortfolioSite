import {defineField} from 'sanity'

/** On every list type: keep an item in the Studio without showing it on the site. */
export const hiddenField = defineField({
  name: 'hidden',
  title: 'Hide on site',
  type: 'boolean',
  initialValue: false,
  description: 'Keep this in the Studio but leave it off owenmc.me.',
})

/** Shared free-form tags, also used to filter the media browser. */
export const tagsField = defineField({
  name: 'tags',
  type: 'array',
  of: [{type: 'string'}],
  options: {layout: 'tags'},
})

export const linkObject = defineField({
  name: 'link',
  type: 'object',
  fields: [
    defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      description: 'Full URL, or a site path like /assets/documents/paper.pdf.',
      validation: (r) => r.required().uri({allowRelative: true, scheme: ['http', 'https', 'mailto']}),
    }),
  ],
})

/** A contact value with its own "show publicly" switch. */
export const publicValue = (name: string, title: string, type: 'string' | 'email' = 'string') =>
  defineField({
    name,
    title,
    type: 'object',
    options: {columns: 2},
    fields: [
      defineField({name: 'value', type}),
      defineField({name: 'public', title: 'Show publicly', type: 'boolean', initialValue: true}),
    ],
  })

export const stringList = (name: string, title?: string, description?: string) =>
  defineField({name, title, description, type: 'array', of: [{type: 'string'}]})
