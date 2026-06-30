# 🌐 RDF SHACL Ontology Viewer

A comprehensive web application for transforming Entity-Relationship (ER) schemas into SHACL (Shapes Constraint Language) ontologies, generating semantic documentation, and merging with the GIST core ontology.

## ✨ Features

### 1. **Schema Selector** 📊
- Browse popular pre-built ER schemas (E-Commerce, University, Hospital Management, Social Network)
- Visualize database relationships with interactive graph diagrams
- Upload custom ER schemas in JSON format
- Real-time schema visualization using Cytoscape.js

### 2. **ER to SHACL Converter** 🔄
- Transform Entity-Relationship schemas to SHACL format using Claude GenAI
- Preserve semantic relationships and constraints
- Generate Turtle format RDF output
- Download or copy converted schemas
- AI-enhanced conversion for better semantic representation

### 3. **Ontology Documentation Generator** 📚
- Generate JSON documentation from SHACL schemas
- Create Markdown documentation for easy sharing
- Extract class and property definitions automatically
- Display ontology statistics (classes, properties, etc.)
- Claude GenAI powered analysis and documentation generation

### 4. **GIST Ontology Integration** 🔀
- Merge user-defined schemas with GIST core ontology
- Add governance, security, and compliance context
- Enhance semantic clarity with security mapping
- Support for risk management concepts
- Generate merged TTL output for integration

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool
- **Cytoscape.js** - Graph visualization
- **Zustand** - State management
- **Axios** - HTTP client

### Backend
- **Express.js** - REST API server
- **Node.js** - JavaScript runtime
- **Claude Anthropic API** - AI-powered conversions
- **N3.js** - RDF/Turtle support
- **dotenv** - Environment configuration

## 📋 Prerequisites

- Node.js 16+ and npm/yarn
- Claude API key from Anthropic
- Git (optional)

## 🚀 Getting Started

### 1. Clone or Extract the Project

```bash
cd RDF-KG
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Claude API key:

```
CLAUDE_API_KEY=sk-ant-your-api-key-here
PORT=3000
NODE_ENV=development
```

### 3. Install Dependencies

```bash
npm install
```

This will install dependencies for both frontend and backend (workspace feature).

### 4. Run Development Server

**Option A: Run both frontend and backend concurrently**

```bash
npm run dev
```

**Option B: Run separately**

```bash
# Terminal 1: Start backend (port 3000)
npm run dev:backend

# Terminal 2: Start frontend (port 5173)
npm run dev:frontend
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health

## 📁 Project Structure

```
RDF-KG/
├── frontend/                 # React + TypeScript app
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # Zustand store
│   │   ├── types/           # TypeScript types
│   │   ├── hooks/           # Custom React hooks
│   │   ├── App.tsx          # Main app component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── public/              # Static assets
│   ├── index.html           # HTML template
│   ├── vite.config.ts       # Vite configuration
│   └── package.json
│
├── backend/                  # Express.js server
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   │   └── claudeService.js  # Claude AI integration
│   │   └── index.js         # Server entry point
│   ├── package.json
│   └── .env                 # Backend configuration
│
├── public/                   # Shared static files
│   └── schemas/             # ER schema samples
│
├── config/                   # Configuration files
│   └── gist-core.ttl        # GIST ontology reference
│
├── .env.example             # Example environment file
├── .gitignore               # Git ignore rules
├── package.json             # Root workspace package.json
└── README.md                # This file
```

## 📖 Usage Guide

### Step 1: Select a Schema

1. Click the **"Schema Selector"** tab
2. Choose from popular pre-built schemas or upload your own
3. View the database relationship visualization

### Step 2: Convert to SHACL

1. Navigate to **"ER to SHACL Converter"** tab
2. Ensure a schema is selected
3. Toggle "Use Claude GenAI" for enhanced conversion (recommended)
4. Click **"Convert to SHACL"**
5. Copy or download the generated SHACL graph in Turtle format

### Step 3: Generate Documentation

1. Go to **"Ontology Documentation"** tab
2. Select output format (JSON or Markdown)
3. Click **"Generate Documentation"**
4. Review the generated classes and properties
5. Download for integration or sharing

### Step 4: Merge with GIST

1. Navigate to **"GIST Merge"** tab
2. Click **"Merge with GIST"** button
3. View merge summary and statistics
4. Download the enhanced ontology with governance context

## 🔌 API Endpoints

### Schemas
- `GET /api/schemas/popular` - List popular schemas
- `GET /api/schemas/:name` - Get specific schema
- `POST /api/schemas/upload` - Upload custom schema

### Conversion
- `POST /api/convert/er-to-shacl` - Convert ER to SHACL
- `POST /api/convert/shacl-to-doc` - Convert SHACL to documentation

### Merging
- `POST /api/merge/with-gist` - Merge with GIST ontology

### Visualization
- `POST /api/visualize/graph` - Generate visualization data

### Health
- `GET /api/health` - Server health check

## 🤖 Claude GenAI Integration

The application uses Claude 3.5 Sonnet for intelligent transformations:

- **ER to SHACL**: Generates comprehensive SHACL shapes with proper constraints
- **Documentation**: Analyzes SHACL graphs and creates structured documentation
- **GIST Merging**: Intelligently maps domain concepts to governance frameworks

## 📦 Building for Production

### Build Frontend

```bash
npm run build -w frontend
```

Output: `frontend/dist/`

### Build Backend

```bash
npm run build -w backend
```

Note: Backend uses ES modules, no build step needed for Node.js

### Production Deployment

```bash
# Install production dependencies
npm ci --production

# Start backend
npm start
```

## 🧪 Testing

```bash
# Run application in development
npm run dev

# Test individual components via the UI
```

## 🐛 Troubleshooting

### API Connection Issues

- Ensure backend is running on port 3000
- Check `.env` file has correct API key
- Verify CORS settings in `backend/src/index.js`

### Claude API Errors

- Verify Claude API key is correct in `.env`
- Check API key has appropriate permissions
- Review rate limits and quota

### Graph Visualization Not Showing

- Ensure Cytoscape.js is properly installed
- Check browser console for errors
- Try refreshing the page

### Port Already in Use

```bash
# Kill process using port 3000
# On Windows (PowerShell):
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force

# On macOS/Linux:
lsof -ti:3000 | xargs kill -9
```

## 📚 Documentation References

- [SHACL (Shapes Constraint Language)](https://www.w3.org/TR/shacl/)
- [RDF Turtle Format](https://www.w3.org/TR/turtle/)
- [GIST Ontology](http://ontologies.semanticarts.com/)
- [Claude API Documentation](https://docs.anthropic.com/)
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com/)

## 🔐 Security Notes

- Never commit `.env` file with API keys
- Use environment variables for sensitive data
- Validate all user inputs on frontend and backend
- Rate limiting is recommended for production

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API error messages in browser console
3. Check backend logs in terminal
4. Consult the documentation references

---

**Happy ontology building! 🚀**
