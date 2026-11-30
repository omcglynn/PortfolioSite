import type {StructureResolver} from 'sanity/structure'
import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {CaseIcon} from '@sanity/icons/Case'
import {CogIcon} from '@sanity/icons/Cog'
import {DesktopIcon} from '@sanity/icons/Desktop'
import {DocumentPdfIcon} from '@sanity/icons/DocumentPdf'
import {EyeClosedIcon} from '@sanity/icons/EyeClosed'
import {FolderIcon} from '@sanity/icons/Folder'
import {ImageIcon} from '@sanity/icons/Image'
import {ImagesIcon} from '@sanity/icons/Images'
import {LinkIcon} from '@sanity/icons/Link'
import {PlayIcon} from '@sanity/icons/Play'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {StarIcon} from '@sanity/icons/Star'
import {UserIcon} from '@sanity/icons/User'
import {PROJECT_KINDS} from './schemaTypes/documents/project'
import {DOCUMENT_FOLDERS} from './schemaTypes/documents/fileDocument'

/** The sidebar mirrors the XP desktop: About Me, Projects, Files, Music, Desktop, Contact, Site Settings. */
export const structure: StructureResolver = (S, context) => {
  const singleton = (type: string, title: string) =>
    S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title))

  const ordered = (type: string, title: string, icon: React.ComponentType, filter?: string, params?: Record<string, unknown>) =>
    orderableDocumentListDeskItem({type, title, icon, S, context, id: `${type}-${title}`.toLowerCase().replace(/\W+/g, '-'), filter, params})

  return S.list()
    .title('owenmc.me')
    .items([
      S.listItem()
        .title('About Me')
        .icon(UserIcon)
        .child(
          S.list()
            .title('About Me')
            .items([
              singleton('profile', 'Profile'),
              ordered('job', 'Experience', CaseIcon),
              singleton('education', 'Education'),
              singleton('skills', 'Skills'),
            ]),
        ),
      S.listItem()
        .title('Projects')
        .icon(ProjectsIcon)
        .child(
          S.list()
            .title('Projects')
            .items([
              ordered('project', 'All projects', ProjectsIcon),
              S.divider(),
              ...PROJECT_KINDS.map(({title, value}) =>
                ordered('project', title.split(' (')[0], FolderIcon, 'kind == $kind', {kind: value}),
              ),
              S.listItem()
                .title('By year')
                .icon(FolderIcon)
                .child(S.documentTypeList('project').title('By year').defaultOrdering([{field: 'year', direction: 'desc'}])),
            ]),
        ),
      S.listItem()
        .title('Files')
        .icon(FolderIcon)
        .child(
          S.list()
            .title('Files')
            .items([
              singleton('resume', 'Resume'),
              S.divider(),
              ordered('fileDocument', 'All documents', DocumentPdfIcon),
              ...DOCUMENT_FOLDERS.map((folder) => ordered('fileDocument', folder, FolderIcon, 'folder == $folder', {folder})),
              S.divider(),
              ordered('photoAlbum', 'Photo albums', ImagesIcon, '!defined(parent)'),
              S.listItem()
                .title('All albums, nested')
                .icon(ImagesIcon)
                .child(
                  S.documentTypeList('photoAlbum')
                    .title('Albums')
                    .filter('_type == "photoAlbum" && !defined(parent)')
                    .child((id) =>
                      S.list()
                        .title('Album')
                        .items([
                          S.listItem().title('Edit this album').icon(ImageIcon).child(S.document().schemaType('photoAlbum').documentId(id)),
                          S.listItem()
                            .title('Albums inside')
                            .icon(ImagesIcon)
                            .child(
                              S.documentTypeList('photoAlbum')
                                .title('Albums inside')
                                .filter('_type == "photoAlbum" && parent._ref == $id')
                                .params({id}),
                            ),
                        ]),
                    ),
                ),
            ]),
        ),
      S.listItem()
        .title('Music')
        .icon(PlayIcon)
        .child(S.list().title('Music').items([ordered('playlist', 'Playlists', PlayIcon)])),
      S.listItem()
        .title('Desktop')
        .icon(DesktopIcon)
        .child(
          S.list()
            .title('Desktop')
            .items([
              ordered('wallpaper', 'Wallpapers', ImageIcon),
              ordered('favorite', 'IE favorites', StarIcon),
              ordered('link', 'Links', LinkIcon),
            ]),
        ),
      singleton('contact', 'Contact'),
      S.divider(),
      S.listItem()
        .title('Hidden on site')
        .icon(EyeClosedIcon)
        .child(S.documentList().title('Hidden on site').filter('hidden == true')),
      singleton('siteSettings', 'Site Settings').icon(CogIcon),
    ])
}
