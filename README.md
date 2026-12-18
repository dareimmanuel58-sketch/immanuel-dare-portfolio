# Immanuel Dare e-portfolio

Static HTML, CSS and JavaScript. No build step.

Live at https://www.dareimmanuel.online

## Run locally

```
npx serve .
```

## Edit

- `index.html`: home page
- `projects/`: one page per project
- `styles.css`: colours and sizes are variables at the top
- `assets/cv/`: replace the PDF to update the CV (keep the file name)

## Deploy

Import the repository in Vercel with the "Other" preset. Every push to `main` deploys.
Security headers are in `vercel.json`.
