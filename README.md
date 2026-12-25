# Mt. Vernon Community Missionary Baptist Church — website

Static site for Mount Vernon Community Missionary Baptist Church, 709 North Belmont Avenue, Indianapolis.

## Editing

- **Announcements and upcoming dates:** edit `js/updates.js`. Past dates hide themselves.
- **Sermon video, visitor card form:** settings at the top of `js/site.js`.
- **Page content:** edit `_src/pages/<page>.html` (shared header/footer in `_src/layout.html`), then run:

  ```
  python3 _src/build.py
  ```

  This regenerates the `.html` pages in the site folder. Commit and push to publish.

Designed by [Edit Me Lo](https://www.editmelo.com/).

- **Preview locally:** run `python3 _src/serve.py` and open http://localhost:8000. Pages use clean URLs (`/our-story`, not `our-story.html`), which `vercel.json` turns on for the live site.
- **Recent services:** `api/recent-services.js` runs on Vercel and gives the home page the last two Sunday services from the church YouTube channel. No setup or API key needed.
- **Forms:** the visitor card and assistance request forms send to the endpoints set at the top of `js/site.js` (`visitorCardEndpoint`, `assistanceEndpoint`). Until set, they ask people to call the church.
