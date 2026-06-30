# RDF SHACL Ontology Viewer - Project Instructions

## Project Overview

This is a full-stack web application for transforming Entity-Relationship schemas into SHACL ontologies with AI-powered features.

### Key Features
- Interactive schema selection with visualization
- ER to SHACL conversion using Claude GenAI
- JSON/Markdown documentation generation
- GIST core ontology integration
- Beautiful graph visualizations

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Cytoscape.js
- **Backend**: Express.js + Claude Anthropic API + Node.js
- **Architecture**: Monorepo with npm workspaces

## Development Setup

1. Install dependencies: `npm install`
2. Configure `.env` with Claude API key
3. Run both services: `npm run dev`
4. Frontend runs on http://localhost:5173
5. Backend API runs on http://localhost:3000

## Project Structure

```
- frontend/: React/Vite application
- backend/: Express.js REST API
- public/: Shared static files
- config/: GIST ontology references
- lib/: Shared utility libraries
```

## Key Implementation Details

### Frontend Components
- SchemaSelector: Browse and upload ER schemas
- ERToSHACLConverter: Convert schemas to SHACL format
- OntologyDocGenerator: Generate JSON/Markdown docs
- GISTMerger: Merge with GIST ontology
- GraphVisualizer: Interactive graph visualization

### Backend Services
- `/api/schemas/*`: Schema management endpoints
- `/api/convert/*`: ER to SHACL and SHACL to doc conversion
- `/api/merge/*`: GIST ontology merging
- `/api/visualize/*`: Graph visualization data

### Claude Integration
- `generateSHACLFromER()`: Convert ER schemas to SHACL
- `generateOntologyDocs()`: Extract documentation
- `generateMarkdownDocs()`: Create markdown guides
- `mergeWithGIST()`: Semantic enhancement with GIST

## Important Notes

- Claude API key required in `.env`
- Backend must be running for frontend API calls
- Use npm workspaces for monorepo management
- SHACL output is in Turtle RDF format
- CORS enabled for local development

## Commands

```bash
npm run dev              # Run both frontend and backend
npm run dev:frontend     # Frontend only
npm run dev:backend      # Backend only
npm run build            # Build both applications
npm start                # Production backend start
```
