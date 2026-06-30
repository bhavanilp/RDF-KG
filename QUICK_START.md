# Quick Start Guide

## Prerequisites
- Node.js 16+ installed
- Claude API key from https://console.anthropic.com

## Setup (5 minutes)

### 1. Configure Environment
```bash
# Copy the example file
copy .env.example .env

# Edit .env and add your Claude API key
# Windows: Open .env in any text editor and set:
# CLAUDE_API_KEY=sk-ant-your-key-here
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Servers
```bash
# Start both frontend and backend (recommended)
npm run dev

# Or start them separately:
# Terminal 1:
npm run dev:backend

# Terminal 2:
npm run dev:frontend
```

### 4. Open in Browser
- **Frontend**: http://localhost:5173
- **API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health

## First Time Usage

1. **Select a Schema**
   - Navigate to "Schema Selector" tab
   - Choose from: E-Commerce, University, Hospital Management, or Social Network
   - Or upload your own JSON schema

2. **Convert to SHACL**
   - Go to "ER to SHACL Converter" tab
   - Click "Convert to SHACL" button
   - Download or copy the generated Turtle/RDF

3. **Generate Documentation**
   - Switch to "Ontology Documentation" tab
   - Choose JSON or Markdown format
   - Click "Generate Documentation"
   - Review and download

4. **Merge with GIST**
   - Go to "GIST Merge" tab
   - Click "Merge with GIST" button
   - Get enhanced ontology with governance context

## Troubleshooting

### "Cannot connect to server"
- Verify backend is running: `npm run dev:backend`
- Check if port 3000 is available
- Restart backend with: `npm run dev:backend`

### "API key not working"
- Verify key is in .env file (not .env.example)
- Check key starts with `sk-ant-`
- Ensure key has access to Claude 3.5 Sonnet

### "Port already in use"
```powershell
# Windows: Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force

# Retry:
npm run dev:backend
```

## Production Build

```bash
# Build both applications
npm run build

# Start production backend
npm start
```

## Getting Help

- Check `.github/copilot-instructions.md` for detailed project info
- Review `README.md` for full documentation
- Check backend logs for API errors
- Review browser console for frontend errors

---

**Enjoy building semantic ontologies! 🚀**
