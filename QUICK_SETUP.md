# ArticleForge - 10-Minute Setup Guide

## Step 1: Get Your API Key (2 minutes)

1. Go to **[console.anthropic.com](https://console.anthropic.com)**
2. Sign up if you don't have an account
3. Click **"API Keys"** in the left sidebar
4. Click **"Create Key"**
5. Copy the key that appears (looks like `sk-ant-...`)
6. **Save it somewhere safe** (you'll need it in a moment)

## Step 2: Choose Your Setup Method

### Option A: Vercel Deploy (Easiest - 3 minutes)
```
1. Fork/clone this repository on GitHub
2. Go to vercel.com and sign in
3. Click "New Project"
4. Select your GitHub repository
5. Click "Deploy"
6. Add environment variable:
   - Name: ANTHROPIC_API_KEY
   - Value: sk-ant-... (your key from Step 1)
7. Click "Deploy"
8. Your app is live! Share the URL
```

### Option B: Run Locally (Most Control - 5 minutes)

**Prerequisites**: Node.js 16+ installed

```bash
# 1. Clone the repository
git clone <repo-url> article-forge
cd article-forge

# 2. Install dependencies
npm install

# 3. Create .env file
cat > .env << EOF
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
VITE_MODE=development
EOF

# 4. Start development server
npm run dev

# 5. Open http://localhost:3000 in your browser
```

### Option C: Docker (For Cloud - 3 minutes)

```bash
# Build the image
docker build -t article-forge .

# Run the container
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE \
  article-forge

# Open http://localhost:3000
```

## Step 3: Test It Out (2 minutes)

### Using the Example Article:
1. Open ArticleForge in your browser
2. Click the upload area (or paste content)
3. Copy-paste this sample:
```
the problem with enterprise architects
they are too focused on systems and not people
they need to understand what stakeholders care about
not just technology but business outcomes
money, risk, time to value
they should tell stories not show diagrams
a hero fighting a villain with challenges and outcomes
when you frame it right people understand
also they need to understand power in organization
who has budget, who has influence
you need to map this and align with their goals
```
4. Click "Transform & Refine"
5. Wait ~10 seconds for Claude to process
6. See your polished article appear!

## Step 4: Add Your Content

### Types of Content You Can Upload:
- ✅ Plain text files (.txt)
- ✅ Markdown (.md)
- ✅ Word documents (.docx)
- ✅ Pasted content (in the textarea)
- ✅ Notes and outlines
- ✅ Blog drafts
- ✅ Meeting notes
- ✅ Presentation scripts

### What ArticleForge Does:
1. **Analyzes** your content for key themes
2. **Structures** it with headline, sections, conclusion
3. **Identifies** story patterns (hero, villain, challenge, outcome)
4. **Adds** business focus (ROI, risk, value, timing)
5. **Generates** key insights and social quotes
6. **Creates** publication-ready format

## Step 5: Publish Your Article

### Option 1: Publish to Medium
```
1. Get Medium API key at medium.com/me/settings
2. In ArticleForge, select Medium during publishing
3. Choose "Draft" or "Publish"
4. Click "Publish Now"
5. Article appears on Medium!
```

### Option 2: Publish to Dev.to
```
1. Get Dev.to API key at dev.to/settings/account
2. In ArticleForge, select Dev.to
3. Click "Publish Now"
4. Article appears on Dev.to!
```

### Option 3: Publish to WordPress
```
1. Get WordPress site URL & credentials
2. Enable REST API in WordPress settings
3. In ArticleForge, select WordPress
4. Enter site details
5. Click "Publish Now"
6. Article appears on your site!
```

### Option 4: Just Get the Content
```
1. Review the article in ArticleForge
2. Click "Export" (to copy/download)
3. Paste into your own publishing tool
4. Publish wherever you want
```

## Step 6: Iterate & Improve (Optional)

### Generate Alternative Versions:
1. In the **Review** step, see the "Improve This Version" section
2. Add a custom prompt, for example:
   - "Make this more technical"
   - "Add CEO perspective"
   - "Emphasize the risk aspects"
   - "Shorten to 5-minute read"
3. Click "Generate New Version"
4. Compare versions and pick the best

### Keep Versions You Like:
- Each new version is saved
- Switch between versions anytime
- Version history shows what changed

## Troubleshooting

### "API Key Invalid"
- Did you copy the entire key? (Should start with `sk-ant-`)
- Is it the right key from step 1?
- Try generating a new key

### "App won't load"
- Try refreshing the page (F5)
- Clear cache (Ctrl+Shift+Delete)
- Try a different browser

### "Publish fails"
- Check API key for that platform
- Try publishing as "Draft" first
- Verify your account has API access enabled

### "Offline mode"
- ArticleForge stores drafts locally
- You can work offline and publish later
- Your articles auto-save in IndexedDB

## Tips for Best Results

### 1. Give Claude Context
Instead of:
```
"here's my notes about programming"
```

Try:
```
"I'm a technical architect who needs to explain 
to business stakeholders why we should modernize 
our monolithic system. Here are my key points..."
```

### 2. Use Specific Prompts
Instead of:
```
"make it better"
```

Try:
```
"Reframe this from a CEO's perspective focused on 
competitive advantage and time-to-market rather 
than technical implementation"
```

### 3. Target Your Audience
Mention in the initial content:
- Who you're writing for (executives, engineers, customers)
- What they care about (money, speed, reliability, learning)
- What action you want them to take

### 4. Review for Accuracy
- Claude is powerful but can make errors
- Review technical details carefully
- Edit facts that aren't quite right
- Add specific examples or case studies

## Next Steps

1. ✅ Deploy the app (using Option A, B, or C above)
2. ✅ Get your API key
3. ✅ Try the example content
4. ✅ Upload your own content
5. ✅ Publish to a platform
6. ✅ Share your article!

## What's Included

| File | Purpose |
|------|---------|
| `article-forge-pwa.jsx` | Main React component |
| `service-worker.js` | Offline functionality |
| `manifest.json` | PWA configuration |
| `index.html` | Entry point |
| `api-services.js` | API integrations |
| `SETUP_GUIDE.md` | Detailed documentation |
| `README.md` | Full feature overview |

## Cost Breakdown

| Item | Cost |
|------|------|
| ArticleForge app | Free |
| Claude API per article | ~$0.01 - $0.05 |
| Publishing platforms | Free |
| Hosting (Vercel) | Free tier available |

**Your first article refining costs less than a coffee!**

## Get Help

1. Read `SETUP_GUIDE.md` for detailed documentation
2. Check `example-article-refined.json` to see sample output
3. Review `api-services.js` to understand integrations
4. Check Claude API docs: https://docs.anthropic.com

## Key Features

✨ **AI-Powered** - Uses Claude 3.5 Sonnet  
📱 **PWA** - Works on phone, tablet, desktop  
📡 **Offline** - Works without internet  
🔄 **Multi-Version** - Generate alternatives  
🌐 **Multi-Platform** - Medium, Dev.to, WordPress  
🔒 **Private** - Your content stays on your device  
⚡ **Fast** - Optimized performance  
🎨 **Beautiful** - Modern, responsive design  

---

**You're ready! Start with Step 1 (API Key) and you'll have a working content publishing platform in 10 minutes.**
