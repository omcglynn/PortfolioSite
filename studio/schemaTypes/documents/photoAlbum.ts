import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'
import {orderRankField} from '@sanity/orderable-document-list'
import {mediaField} from '../objects/media'
import {hiddenField, tagsField} from '../objects/shared'

/** A folder in My Pictures. Albums nest through `parent` (Adventures > japan24). */
export const photoAlbum = defineType({
  name: 'photoAlbum',
  title: 'Photo album',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({name: 'title', title: 'Folder name', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'parent',
      title: 'Inside album',
      type: 'reference',
      to: [{type: 'photoAlbum'}],
      description: 'Leave empty for a top-level folder in My Pictures.',
      options: {filter: ({document}) => ({filter: '_id != $id', params: {id: document._id.replace(/^drafts\./, '')}})},
    }),
    mediaField('photos', 'Photos and videos', 'Select a whole folder of files at once, then drag to reorder.'),
    defineField({
      name: 'notes',
      type: 'array',
      description: 'Text files shown in the folder, like feelinLocal.md.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'albumNote',
          fields: [
            defineField({name: 'fileName', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'body', type: 'text', rows: 8}),
          ],
          preview: {select: {title: 'fileName'}},
        }),
      ],
    }),
    defineField({name: 'inProgress', title: 'Still adding photos', type: 'boolean', initialValue: false, description: 'Shows the "in progress" marker on the folder.'}),
    tagsField,
    hiddenField,
    orderRankField({type: 'photoAlbum', hidden: true}),
  ],
  preview: {
    select: {title: 'title', parent: 'parent.title', media: 'photos.0'},
    prepare: ({title, parent, media}) => ({title, subtitle: parent ? `in ${parent}` : 'My Pictures', media}),
  },
})
