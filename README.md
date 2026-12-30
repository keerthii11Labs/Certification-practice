# i11Labs — Claude Certification Practice

Internal preparation application. The complete PDF 3 question bank contains **819 original practice questions**, including 139 objective-based questions and 10 mock exams across five certification tracks. It is not an official Anthropic exam product.

## Stack
- React 19 + TypeScript
- TanStack Router (hash-based routes compatible with static hosting)
- TanStack Query for fetching and caching the question bank
- Vite
- Browser localStorage for session state

## Run locally
Requires [Bun](https://bun.sh). Run `bun install`, then `bun run dev`.

```sh
bun install
bun run dev
```

Open the local URL printed by Vite. For the production build:

```sh
bun run test
bun run build
bun run preview
```

Deploy the generated `dist/` directory to any static hosting service.

## Practice modes
- Topic practice, by track or domain: immediate green/red feedback and full explanations. Multi-answer questions require selecting the specified number and pressing Check answer.
- Mock exams: learning mode, or a 120-minute timed mode with feedback hidden until submission.
- Flag, navigate, resume, review mistakes, view domain breakdowns, retake.

Answers, explanations, and chapter references come from `public/questions.json`. All progress and latest attempts are stored locally per browser/device. No sign-in, analytics, or central employee records are included. Timed exams are practice simulations, not secure or proctored tests: answer keys are visible in the downloaded question data.

## Verification
`bun run test` checks question count/keys/explanations and selection, scoring, timing, multi-answer, and persistence logic. The app was also tested in a browser.

## Host on your own GitHub account

This export is independent from ChatGPT Sites. No ChatGPT endpoint, login, API key, or hosting configuration is required. The question bank and logo are included.

1. Create a repository you own (prefer private for internal employee material), then commit the extracted project's files. For example:

   ```sh
   git init -b main
   git add .
   git commit -m "Add Claude certification practice application"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

2. In GitHub, open the repository Settings > Pages and choose **GitHub Actions** as the build and deployment source.
3. **Before publishing, confirm the Pages site's visibility.** A private repository does not necessarily make a Pages site private. A company-only site requires an appropriate access-control solution or private hosting. The bundled question bank includes answer keys; do not treat this as a secure assessment system.
4. Open Actions > Deploy React Practice to GitHub Pages > Run workflow. The included workflow runs manually, checks the question bank, builds the React app, and uploads `dist/`. The published link appears in the deployment after success.
5. Repeat the manual workflow when you want to update the site. The application uses relative asset URLs and hash-based client routes so it can also run below a repository path.

The included `dist/` is a prebuilt production version. It may also be served on your company's own web server or another static hosting service. GitHub Actions has not been run in your repository; local build and tests were already successful.

References:
- https://vite.dev/guide/static-deploy
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
