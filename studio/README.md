# owenmc.me Studio

Sanity Studio for the portfolio's content. Hosted at https://owenmc.sanity.studio and redeployed by
`.github/workflows/studio.yml` whenever `studio/` changes on `main`.

```sh
cd studio
npm ci
npm run dev      # http://localhost:3333
```

- `schemaTypes/documents`: things you add more of (projects, jobs, documents, photo albums, wallpapers, playlists, IE favorites, links). Each has drag-and-drop order and a "Hide on site" switch.
- `schemaTypes/singletons`: one-of-a-kind pages (Site Settings, Profile, Education, Skills, Contact, Resume).
- `schemaTypes/objects`: shared fields, including the image/GIF/video media list.
- `structure.ts`: the sidebar, laid out like the XP desktop.

Icons import from their own subpath (`@sanity/icons/Folder`); the root entry no longer exports them.
