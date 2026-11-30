import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {DocumentPdfIcon} from '@sanity/icons/DocumentPdf'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {BookIcon} from '@sanity/icons/Book'
import {TagsIcon} from '@sanity/icons/Tags'
import {UserIcon} from '@sanity/icons/User'
import {linkObject, publicValue, stringList} from '../objects/shared'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'seo', title: 'SEO and sharing', default: true},
    {name: 'desktop', title: 'Desktop'},
    {name: 'eggs', title: 'Easter eggs'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'seo', validation: (r) => r.required()}),
    defineField({name: 'description', type: 'text', rows: 2, group: 'seo', validation: (r) => r.max(160).warning()}),
    defineField({name: 'shareImage', type: 'image', group: 'seo', description: '1200 × 630, shown when the link is shared.'}),
    defineField({name: 'defaultWallpaper', type: 'reference', to: [{type: 'wallpaper'}], group: 'desktop'}),
    defineField({
      name: 'balloon',
      title: 'Tray balloon',
      type: 'object',
      group: 'desktop',
      description: 'The one balloon tip shown per visit. Leave empty for none.',
      fields: [defineField({name: 'title', type: 'string'}), defineField({name: 'body', type: 'text', rows: 2})],
    }),
    defineField({
      name: 'eggs',
      title: 'Easter eggs',
      type: 'object',
      group: 'eggs',
      options: {columns: 2},
      fields: ['loginScreen', 'bsod', 'bonziBuddy', 'konamiBonziWalk', 'minesweeperTada', 'trayBalloon'].map((name) =>
        defineField({name, type: 'boolean', initialValue: true}),
      ),
    }),
  ],
  preview: {prepare: () => ({title: 'Site Settings'})},
})

export const profile = defineType({
  name: 'profile',
  title: 'Profile',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'shortName', type: 'string'}),
    defineField({name: 'photo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'headline', type: 'string'}),
    defineField({name: 'tagline', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 6}),
    defineField({
      name: 'stats',
      type: 'array',
      description: 'Up to 3 big numbers on the About window.',
      validation: (r) => r.max(3),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stat',
          fields: [defineField({name: 'value', type: 'string'}), defineField({name: 'label', type: 'string'})],
          preview: {select: {title: 'value', subtitle: 'label'}},
        }),
      ],
    }),
    stringList('hobbies', 'Hobbies'),
    defineField({name: 'leadership', type: 'text', rows: 2}),
  ],
  preview: {select: {title: 'name', media: 'photo'}},
})

export const education = defineType({
  name: 'education',
  title: 'Education',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({name: 'school', type: 'string'}),
    defineField({name: 'degree', type: 'string'}),
    defineField({name: 'graduation', type: 'string', description: 'e.g. "May 2027"'}),
    defineField({name: 'gpa', title: 'GPA', type: 'string'}),
    defineField({name: 'summary', type: 'text', rows: 2, description: 'One-sentence version used in timelines.'}),
    stringList('coursework', 'Coursework'),
    stringList('honors', 'Honors'),
    defineField({
      name: 'certifications',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'fileDocument'}]})],
    }),
  ],
  preview: {select: {title: 'school', subtitle: 'degree'}},
})

export const skills = defineType({
  name: 'skills',
  title: 'Skills',
  type: 'document',
  icon: TagsIcon,
  fields: [
    defineField({
      name: 'groups',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'skillGroup',
          fields: [
            defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'items', type: 'array', of: [{type: 'string'}], options: {layout: 'tags'}}),
          ],
          preview: {select: {title: 'title', items: 'items'}, prepare: ({title, items}) => ({title, subtitle: items?.join(', ')})},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Skills'})},
})

export const contact = defineType({
  name: 'contact',
  title: 'Contact',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    publicValue('email', 'Email', 'email'),
    publicValue('phone', 'Phone'),
    publicValue('homeLocale', 'Home'),
    publicValue('schoolLocale', 'School'),
    defineField({
      name: 'links',
      type: 'array',
      description: 'GitHub, LinkedIn, Spotify and so on.',
      of: [
        defineArrayMember({
          name: 'contactLink',
          type: 'object',
          fields: [
            defineField({
              name: 'kind',
              type: 'string',
              description: 'The site finds GitHub, LinkedIn and Spotify by this, not by the label.',
              options: {list: ['github', 'linkedin', 'spotify', 'other'], layout: 'radio', direction: 'horizontal'},
              initialValue: 'other',
            }),
            ...(linkObject as unknown as {fields: ReturnType<typeof defineField>[]}).fields,
          ],
          preview: {select: {title: 'label', subtitle: 'href'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Contact'})},
})

export const resume = defineType({
  name: 'resume',
  title: 'Resume',
  type: 'document',
  icon: DocumentPdfIcon,
  fields: [
    defineField({
      name: 'file',
      type: 'file',
      options: {accept: 'application/pdf'},
      description: 'Always published at owenmc.me/assets/documents/resume.pdf.',
      validation: (r) => r.required(),
    }),
    defineField({name: 'updatedAt', title: 'Last updated', type: 'date'}),
  ],
  preview: {select: {subtitle: 'updatedAt'}, prepare: ({subtitle}) => ({title: 'Resume', subtitle})},
})

export const SINGLETONS = ['siteSettings', 'profile', 'education', 'skills', 'contact', 'resume'] as const
