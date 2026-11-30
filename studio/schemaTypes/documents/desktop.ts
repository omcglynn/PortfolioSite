import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {LinkIcon} from '@sanity/icons/Link'
import {PlayIcon} from '@sanity/icons/Play'
import {StarIcon} from '@sanity/icons/Star'
import {orderRankField} from '@sanity/orderable-document-list'
import {hiddenField} from '../objects/shared'

export const wallpaper = defineType({
  name: 'wallpaper',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'image',
      type: 'image',
      description: 'Upload, or pick a photo you already uploaded with "Select".',
      options: {hotspot: true},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Id',
      type: 'slug',
      description: 'Remembered by visitors who picked this wallpaper; avoid changing it.',
      options: {source: 'name'},
      validation: (r) => r.required(),
    }),
    hiddenField,
    orderRankField({type: 'wallpaper', hidden: true}),
  ],
  preview: {select: {title: 'name', media: 'image'}},
})

const SPOTIFY_PLAYLIST = /^https:\/\/open\.spotify\.com\/playlist\/[A-Za-z0-9]+/

/** Only the link is stored; the build scrapes the title, cover and tracks. */
export const playlist = defineType({
  name: 'playlist',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'url',
      title: 'Spotify link',
      type: 'url',
      description: 'Share > Copy link to playlist. Title and songs are filled in at build time.',
      validation: (r) => r.required().custom((v) => !v || SPOTIFY_PLAYLIST.test(v) || 'Paste an open.spotify.com/playlist/... link.'),
    }),
    defineField({name: 'note', type: 'string', description: 'Only for you, so you can tell playlists apart here.'}),
    hiddenField,
    orderRankField({type: 'playlist', hidden: true}),
  ],
  preview: {
    select: {note: 'note', url: 'url'},
    prepare: ({note, url}) => ({title: note || url?.split('/playlist/')[1]?.split('?')[0] || 'Playlist', subtitle: url}),
  },
})

export const favorite = defineType({
  name: 'favorite',
  title: 'IE favorite',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'url', title: 'URL', type: 'url', validation: (r) => r.required().uri({scheme: ['http', 'https']})}),
    defineField({
      name: 'archived',
      title: 'Wayback date',
      type: 'string',
      description: 'YYYYMMDD to load the archive.org copy from that day. Leave empty for owenmc.me pages.',
      validation: (r) => r.regex(/^\d{4}(\d{2}){0,2}$/, {name: 'YYYYMMDD'}),
    }),
    hiddenField,
    orderRankField({type: 'favorite', hidden: true}),
  ],
  preview: {select: {title: 'label', subtitle: 'url'}},
})

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'url', title: 'URL', type: 'url', validation: (r) => r.required()}),
    defineField({
      name: 'place',
      type: 'string',
      options: {
        list: [
          {title: 'Start menu', value: 'start-menu'},
          {title: 'Desktop', value: 'desktop'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'start-menu',
      validation: (r) => r.required(),
    }),
    defineField({name: 'icon', type: 'image', description: 'Optional; defaults to the My Network Places icon.'}),
    hiddenField,
    orderRankField({type: 'link', hidden: true}),
  ],
  preview: {select: {title: 'label', subtitle: 'url', media: 'icon'}},
})
