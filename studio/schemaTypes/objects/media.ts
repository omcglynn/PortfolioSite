import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {PlayIcon} from '@sanity/icons/Play'

const MAX_VIDEO_MB = 50

/** Alt text is a warning, not an error, so a bulk upload publishes right away. */
const altField = defineField({
  name: 'alt',
  title: 'Alt text',
  type: 'string',
  description: 'Describe the picture for screen readers.',
  validation: (rule) => rule.warning().required(),
})

const captionField = defineField({name: 'caption', type: 'string'})

/** A still or animated image. GIFs and animated webp are served untransformed so they keep moving. */
export const imageItem = defineType({
  name: 'imageItem',
  title: 'Image or GIF',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true, accept: 'image/*'},
  fields: [altField, captionField],
})

/** A short demo clip. mp4 is about a tenth the size of the same GIF. */
export const videoItem = defineType({
  name: 'videoItem',
  title: 'Video',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'file',
      type: 'file',
      description: `mp4 or webm, under ${MAX_VIDEO_MB} MB. Plays muted and looping.`,
      options: {accept: 'video/mp4,video/webm'},
      validation: (rule) =>
        rule.required().custom(async (file, context) => {
          const ref = (file as {asset?: {_ref?: string}} | undefined)?.asset?._ref
          if (!ref) return true
          const size: number | null = await context
            .getClient({apiVersion: '2025-02-19'})
            .fetch('*[_id == $ref][0].size', {ref})
          return size && size > MAX_VIDEO_MB * 1024 * 1024 ? `Keep videos under ${MAX_VIDEO_MB} MB.` : true
        }),
    }),
    defineField({name: 'poster', type: 'image', description: 'Shown before the video plays.'}),
    altField,
    captionField,
  ],
  preview: {
    select: {title: 'caption', alt: 'alt', media: 'poster'},
    prepare: ({title, alt, media}) => ({title: title || alt || 'Video', subtitle: 'Video', media: media ?? PlayIcon}),
  },
})

/** Images, GIFs and videos in one list. Drop many files on it at once to bulk upload. */
export const mediaField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description: description ?? 'Drag in as many files as you like, then drag to reorder.',
    of: [defineArrayMember({type: 'imageItem'}), defineArrayMember({type: 'videoItem'})],
    options: {layout: 'grid'},
  })
