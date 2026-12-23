# NeuraScope

AI and tech news on a radar, plus one AI lesson a day. Built with Next.js. No secret keys needed.

    npm install
    npm run dev          # http://localhost:3000
    npm run build        # production build
    npm run check:links  # verify every lesson's video and article link

- **News sources:** edit `FEEDS` in `lib/feeds.ts`. Refreshed at most every 30 minutes, when someone visits.
- **Lessons:** add to `LESSONS` in `lib/lessons.ts`. One is shown per day, in order, then the course loops.
- **For a future mobile app:** `/api/news`, `/api/lesson`, `/api/lesson?date=YYYY-MM-DD`, `/api/lesson?slug=rag`.
- **Progress:** kept in the visitor's browser. Signing in with Google (optional) syncs it through Firebase. Set it up in `lib/firebase-config.ts` and publish `firestore.rules`.
- Saved stories stay in the visitor's browser.

## Deploy

Push this folder to GitHub, import the repository at vercel.com/new, and click Deploy.

## Author

**Atharv Kanungo**

- GitHub: [Atharvk13](https://github.com/Atharvk13)
- LinkedIn: [atharv-kanungo](https://www.linkedin.com/in/atharv-kanungo-6a8b771b6)
- Instagram: [atharvkanungo_13](https://instagram.com/atharvkanungo_13)
