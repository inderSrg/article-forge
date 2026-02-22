# ArticleForge PWA - Complete Setup & Deployment Guide

## 🎯 Overview

ArticleForge is a **Progressive Web App** that transforms raw article content into polished, publishable pieces with AI-powered refinement, governance compliance, and multi-platform publishing capabilities.

### Key Features
- ✅ **AI Content Refinement** - Uses Claude API to structure and enhance articles
- ✅ **Story Pattern Detection** - Identifies hero, villain, challenge, and overcome narrative elements
- ✅ **Multi-Version Iteration** - Generate alternative versions with custom prompts
- ✅ **Governance Compliance** - Built-in rules for regulatory adherence
- ✅ **Cross-Platform Publishing** - Sync to Medium, Dev.to, WordPress, and custom websites
- ✅ **Offline Capable** - Works without internet connection using Service Workers
- ✅ **Installable** - Can be installed as native app on iOS, Android, desktop

---

## 📦 Project Structure

```
article-forge/
├── index.html                 # PWA entry point with manifest linking
├── service-worker.js          # Service Worker for offline + caching
├── manifest.json              # PWA manifest (icons, shortcuts, theme)
├── article-forge-pwa.jsx      # React component (main app logic)
├── article-forge.config.js    # Configuration for publishing APIs
├── public/
│   ├── icon-192.png          # App icon (192x192)
│   ├── icon-512.png          # App icon (512x512)
│   └── offline.html          # Offline fallback page
├── src/
│   ├── components/           # Reusable React components
│   ├── services/             # API services (Claude, publish APIs)
│   ├── utils/                # Helper functions
│   ├── hooks/                # Custom React hooks
│   └── styles/               # Global CSS
├── api/
│   ├── claude.js             # Claude API wrapper
│   ├── publish.js            # Publishing service
│   └── storage.js            # Local storage management
├── docs/
│   ├── SETUP.md              # This file
│   ├── API-INTEGRATION.md    # API setup guide
│   └── USAGE-GUIDE.md        # User guide
└── package.json              # Dependencies
```

---

## 🚀 Quick Start

### 1. Prerequisites
```bash
# Required
- Node.js 16+ (for build tools)
- Anthropic Claude API key (get free at console.anthropic.com)
- Modern browser (Chrome, Firefox, Safari, Edge)
- HTTPS for PWA (production requirement)

# Optional (for publishing integrations)
- Medium API key
- Dev.to API key
- WordPress site with API access
```

### 2. Installation

```bash
# Clone or create project
git clone <repository-url> article-forge
cd article-forge

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Add your Claude API key
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-4-20250514

# Install dependencies
npm install

# Run development server
npm run dev
# App runs at http://localhost:3000

# Build for production
npm run build

# Serve with HTTPS (required for PWA)
npm run serve:https
```

---

## 🔑 API Configuration

### Claude API Setup

1. Get your API key from [Anthropic Console](https://console.anthropic.com)
2. Add to environment: `ANTHROPIC_API_KEY=sk-ant-...`
3. The app uses `claude-sonnet-4-20250514` by default

```javascript
// Using the API in your component
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    // API key is injected from backend in production
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Transform this content: ${content}`
    }]
  })
});
```

### Publishing API Integration

#### Medium
```javascript
// .env
MEDIUM_API_KEY=xxxxx
MEDIUM_USER_ID=xxxxx

// Usage
const published = await publishToMedium({
  title: article.headline,
  content: article.fullContent,
  tags: ['enterprise-architecture', 'technology'],
  publishStatus: 'draft' // or 'public'
});
```

#### Dev.to
```javascript
// .env
DEVTO_API_KEY=xxxxx

// Usage
const published = await publishToDevTo({
  title: article.headline,
  body_markdown: article.markdownContent,
  tags: ['architecture', 'enterprise'],
  published: false // or true
});
```

#### WordPress
```javascript
// .env
WORDPRESS_SITE=https://yourblog.com
WORDPRESS_USER=admin
WORDPRESS_PASSWORD=xxxxx

// Usage
const published = await publishToWordPress({
  title: article.headline,
  content: article.htmlContent,
  status: 'draft', // or 'publish'
  categories: [2, 3] // category IDs
});
```

---

## 🛠️ Development

### Project Setup with Vite (Recommended)

```bash
npm create vite@latest article-forge -- --template react
cd article-forge
npm install

# Copy ArticleForge files
cp ../article-forge-pwa.jsx src/
cp ../service-worker.js public/
cp ../manifest.json public/
cp ../index.html index.html
```

### Alternative: Create React App

```bash
npx create-react-app article-forge
cd article-forge

# Copy files
cp ../article-forge-pwa.jsx src/
cp ../service-worker.js public/
cp ../manifest.json public/
```

### Development Server

```bash
# Start dev server with hot reload
npm run dev

# Test Service Worker (in production build)
npm run build
npm run preview

# Test PWA install
# Open DevTools > Application > Manifest
# Should show all manifest fields correctly loaded
```

---

## 📱 PWA Features Configuration

### Install Behavior

Users can install the app from:
- **Browser address bar** - "Install" button appears automatically
- **App menu** - "Install app" option
- **iOS** - Share menu → "Add to Home Screen"
- **Android** - Browser menu → "Install app"

### Custom Install Prompt

```javascript
// In your React component
const [installPrompt, setInstallPrompt] = useState(null);

useEffect(() => {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    setInstallPrompt(e);
  });
}, []);

const handleInstall = async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  const { outcome } = await installPrompt.userChoice;
  console.log(`User response: ${outcome}`);
  setInstallPrompt(null);
};

return <button onClick={handleInstall}>Install App</button>;
```

### Offline Functionality

The Service Worker provides:
- **Cache First** - Static assets served from cache
- **Network First** - API calls try network, fall back to cache
- **Stale While Revalidate** - Serve cached while fetching updates

Activities available offline:
- ✅ Upload and edit content (stored locally)
- ✅ Generate article previews (if API response cached)
- ✅ Access previously generated articles
- ❌ Publish to platforms (queued for sync when online)

---

## 🔒 Security & Best Practices

### Environment Variables
```bash
# .env (NEVER commit to git)
ANTHROPIC_API_KEY=sk-ant-...
MEDIUM_API_KEY=...
DEVTO_API_KEY=...
WORDPRESS_PASSWORD=...

# .env.example (OK to commit - no real values)
ANTHROPIC_API_KEY=your_api_key_here
MEDIUM_API_KEY=your_key_here
```

### HTTPS Requirement
PWA features require HTTPS in production:
```bash
# Local development with HTTPS
npx http-server --ssl --cert cert.pem --key key.pem

# Or use ngrok for quick HTTPS tunnel
npx ngrok http 3000
```

### Content Security Policy
```html
<!-- In index.html -->
<meta http-equiv="Content-Security-Policy" 
  content="default-src 'self' https:; 
           script-src 'self' 'unsafe-inline' https://api.anthropic.com;
           img-src 'self' data: https:;">
```

### API Key Management (Best Practice)
```javascript
// ❌ NEVER expose API key in client code
// ❌ fetch('https://api.anthropic.com/v1/messages', {
//     headers: { Authorization: `Bearer ${process.env.REACT_APP_API_KEY}` }
//   })

// ✅ Call your backend instead
const response = await fetch('/api/refine-article', {
  method: 'POST',
  body: JSON.stringify({ content: rawContent })
});
// Backend safely handles API key
```

---

## 📤 Deployment

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in dashboard
# > Settings > Environment Variables
# Add: ANTHROPIC_API_KEY, MEDIUM_API_KEY, etc.

# Custom domain
vercel --prod
```

### Deploy to Netlify

```bash
# Create netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[dev]
  command = "npm run dev"
  framework = "react"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

# Deploy
netlify deploy
```

### Deploy to Docker

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "run", "serve"]
```

```bash
docker build -t article-forge .
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=sk-ant-... \
  -e MEDIUM_API_KEY=... \
  article-forge
```

### Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Deploy to S3
aws s3 sync dist/ s3://your-bucket-name/ --delete

# Invalidate CloudFront
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/*"
```

---

## ✅ Testing Checklist

### Before Launch

- [ ] **PWA Test**
  ```bash
  lighthouse https://your-app.com
  # Score should be 90+
  ```

- [ ] **Service Worker**
  - [ ] Open DevTools → Application → Service Workers
  - [ ] Should show "Active and running"
  - [ ] Go offline, app should still work

- [ ] **Manifest**
  - [ ] DevTools → Application → Manifest
  - [ ] All icons load
  - [ ] Theme color applies
  - [ ] Install button appears

- [ ] **API Integration**
  - [ ] Test with sample content
  - [ ] Verify Claude API responses
  - [ ] Check error handling
  - [ ] Confirm offline fallback works

- [ ] **Publishing**
  - [ ] Test Medium integration
  - [ ] Test Dev.to integration
  - [ ] Test WordPress integration
  - [ ] Verify draft vs publish

- [ ] **Performance**
  - [ ] First Contentful Paint < 1.5s
  - [ ] Largest Contentful Paint < 2.5s
  - [ ] Cumulative Layout Shift < 0.1
  - [ ] Time to Interactive < 3.5s

- [ ] **Security**
  - [ ] HTTPS enabled
  - [ ] No API keys exposed
  - [ ] CSP headers correct
  - [ ] No console errors

---

## 🐛 Troubleshooting

### Service Worker Not Updating
```javascript
// Force update
if (navigator.serviceWorker.controller) {
  navigator.serviceWorker.controller.postMessage({ 
    type: 'SKIP_WAITING' 
  });
}
```

### API Key Issues
```bash
# Check if API key is valid
curl https://api.anthropic.com/v1/models \
  -H "Authorization: Bearer sk-ant-..."
  
# Should return list of models
```

### PWA Not Installing
- [ ] Site must be HTTPS
- [ ] Must have valid manifest.json
- [ ] Must have Service Worker
- [ ] Status code must be 200
- [ ] No redirect chains

### Offline Content Not Syncing
```javascript
// Manually trigger sync
if ('serviceWorker' in navigator && 'SyncManager' in window) {
  const reg = await navigator.serviceWorker.ready;
  await reg.sync.register('sync-articles');
}
```

---

## 📚 Additional Resources

- [Anthropic Claude API Docs](https://docs.anthropic.com)
- [PWA Checklist](https://web.dev/pwa-checklist/)
- [Service Worker Guide](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Lighthouse Guide](https://developers.google.com/web/tools/lighthouse)

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Anthropic API documentation
3. Check browser console for errors
4. Test in incognito/private mode
5. Clear cache and Service Worker cache

---

## 📄 License

MIT License - Feel free to use and modify

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Status**: Production Ready
