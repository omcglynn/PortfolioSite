import {defineField, defineType} from 'sanity'
import {DocumentPdfIcon} from '@sanity/icons/DocumentPdf'
import {orderRankField} from '@sanity/orderable-document-list'
import {hiddenField, tagsField} from '../objects/shared'

export const DOCUMENT_FOLDERS = ['Documents', 'Certifications', 'Papers']

/** A file in My Computer > My Documents. Named fileDocument because "document" is reserved. */
export const fileDocument = defineType({
  name: 'fileDocument',
  title: 'Document',
  type: 'document',
  icon: DocumentPdfIcon,
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'file',
      type: 'file',
      options: {accept: '.pdf,.txt,.md'},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'fileName',
      type: 'string',
      description: 'Name shown in Explorer, e.g. "secCert.pdf". Defaults to the uploaded name.',
    }),
    defineField({
      name: 'folder',
      type: 'string',
      options: {list: DOCUMENT_FOLDERS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'Documents',
      validation: (r) => r.required(),
    }),
    defineField({name: 'description', type: 'text', rows: 2}),
    tagsField,
    hiddenField,
    orderRankField({type: 'fileDocument', hidden: true}),
  ],
  preview: {
    select: {title: 'title', folder: 'folder', name: 'file.asset.originalFilename'},
    prepare: ({title, folder, name}) => ({title, subtitle: [folder, name].filter(Boolean).join(' · ')}),
  },
})
