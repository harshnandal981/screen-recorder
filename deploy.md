# Deployment Guide

## Quick Deploy Options

### 1. Netlify (Recommended)

**Option A: Drag & Drop**
1. Run `npm run build`
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag the `build` folder to the deployment area
4. Your app will be live in seconds!

**Option B: Git Integration**
1. Push code to GitHub
2. Connect GitHub repo to Netlify
3. Auto-deploy on every push

### 2. Vercel

```bash
npm install -g vercel
npm run build
vercel --prod
```

### 3. GitHub Pages

1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to package.json:
   ```json
   "homepage": "https://yourusername.github.io/screen-recorder",
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d build"
   }
   ```
3. Run: `npm run deploy`

### 4. Firebase Hosting

```bash
npm install -g firebase-tools
npm run build
firebase login
firebase init hosting
firebase deploy
```

## Environment Requirements

- HTTPS is **required** for screen recording APIs
- All deployment platforms provide HTTPS by default
- Local development works on `http://localhost`

## Post-Deployment Checklist

- [ ] Test screen recording functionality
- [ ] Verify audio capture (if supported)
- [ ] Check mobile responsiveness
- [ ] Test download functionality
- [ ] Validate error handling

## Live Demo

Once deployed, share your demo video showing:
1. Starting a recording
2. Pausing/resuming
3. Stopping and saving
4. Different browser compatibility

## Performance Tips

- Enable gzip compression on your hosting platform
- Use CDN for faster global access
- Monitor bundle size with `npm run build --analyze`
- Consider code splitting for larger applications
