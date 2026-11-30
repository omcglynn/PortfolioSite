import {imageItem, videoItem} from './objects/media'
import {project} from './documents/project'
import {job} from './documents/job'
import {fileDocument} from './documents/fileDocument'
import {photoAlbum} from './documents/photoAlbum'
import {favorite, link, playlist, wallpaper} from './documents/desktop'
import {contact, education, profile, resume, siteSettings, skills} from './singletons'

export {SINGLETONS} from './singletons'

export const schemaTypes = [
  imageItem,
  videoItem,
  project,
  job,
  fileDocument,
  photoAlbum,
  wallpaper,
  playlist,
  favorite,
  link,
  siteSettings,
  profile,
  education,
  skills,
  contact,
  resume,
]
