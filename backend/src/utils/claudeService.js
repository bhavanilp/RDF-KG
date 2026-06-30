const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'

function toSafeLocalName(value = '') {
  return String(value)
    .trim()
    .replace(/[^A-Za-z0-9_]/g, '_')
    .replace(/^_+/, '') || 'Entity'
}

function mapSqlTypeToXsd(type = '') {
  const t = String(type).toLowerCase()
  if (t.includes('int')) return 'xsd:integer'
  if (t.includes('decimal') || t.includes('numeric') || t.includes('float') || t.includes('double')) {
    return 'xsd:decimal'
  }
  if (t.includes('bool')) return 'xsd:boolean'
  if (t.includes('date') || t.includes('time')) return 'xsd:dateTime'
  return 'xsd:string'
}

function generateFallbackSHACLFromER(schema) {
  const tables = Array.isArray(schema?.tables) ? schema.tables : []
  const prefixes = [
    '@prefix sh: <http://www.w3.org/ns/shacl#> .',
    '@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .',
    '@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .',
    '@prefix ex: <http://example.org/schema#> .',
    '',
  ]

  const blocks = tables.map((table) => {
    const tableName = toSafeLocalName(table?.name)
    const cols = Array.isArray(table?.columns) ? table.columns : []

    const propertyBlocks = cols
      .map((col) => {
        const colName = toSafeLocalName(col?.name)
        const datatype = mapSqlTypeToXsd(col?.type)
        const minCount = col?.nullable === false ? ' ;\n    sh:minCount 1' : ''
        const nodeKind = col?.references ? ' ;\n    sh:nodeKind sh:IRI' : ''
        return `  sh:property [\n    sh:path ex:${colName} ;\n    sh:datatype ${datatype}${minCount}${nodeKind}\n  ] ;`
      })
      .join('\n')

    return `ex:${tableName}Shape a sh:NodeShape ;\n  sh:targetClass ex:${tableName} ;\n${propertyBlocks}\n.`
  })

  return [...prefixes, ...blocks].join('\n')
}

function extractTextFromAnthropicMessage(message) {
  if (!message || !Array.isArray(message.content)) return ''
  const textParts = message.content
    .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text)
  return textParts.join('\n').trim()
}

async function callClaude(prompt, maxTokens = 4096) {
  if (!process.env.CLAUDE_API_KEY) {
    throw new Error('CLAUDE_API_KEY is not configured')
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.CLAUDE_API_KEY,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: maxTokens,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  })

  const text = await response.text()
  let payload

  try {
    payload = text ? JSON.parse(text) : {}
  } catch {
    payload = { raw: text }
  }

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || `Anthropic API error (${response.status})`
    const error = new Error(message)
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload
}

function generateFallbackOntologyDocs(shaclGraph) {
  const shapeMatches = [...String(shaclGraph || '').matchAll(/([A-Za-z0-9_:-]+Shape)\s+a\s+sh:NodeShape/gi)]
  const propertyMatches = [...String(shaclGraph || '').matchAll(/sh:path\s+([A-Za-z0-9_:-]+)/gi)]

  const classes = shapeMatches.map((match) => ({
    name: match[1].replace(/Shape$/i, ''),
    description: 'Derived from SHACL node shape',
    properties: [],
  }))

  const properties = propertyMatches.map((match) => ({
    name: match[1].split(':').pop(),
    type: 'xsd:string',
    description: 'Derived from SHACL property path',
    domain: [],
    range: [],
  }))

  return {
    title: 'Ontology Documentation',
    description: 'Generated from SHACL graph',
    classes,
    properties,
    timestamp: new Date().toISOString(),
  }
}

function generateFallbackMarkdownDocs(shaclGraph) {
  const docs = generateFallbackOntologyDocs(shaclGraph)
  const classList = docs.classes.length
    ? docs.classes.map((item) => `- ${item.name}: ${item.description}`).join('\n')
    : '- No classes detected in SHACL graph'
  const propertyList = docs.properties.length
    ? docs.properties.map((item) => `- ${item.name}: ${item.description}`).join('\n')
    : '- No properties detected in SHACL graph'

  return `# ${docs.title}\n\n${docs.description}\n\n## Classes\n${classList}\n\n## Properties\n${propertyList}\n\n## Source\nGenerated locally from the provided SHACL graph.`
}

export async function generateSHACLFromER(schema) {
  const fallback = generateFallbackSHACLFromER(schema)

  if (!process.env.CLAUDE_API_KEY) {
    return fallback
  }

  const prompt = `
You are an expert in RDF SHACL (Shapes Constraint Language) and semantic web technologies.

Convert the following Entity-Relationship schema to SHACL format (Turtle syntax).
Generate comprehensive SHACL shapes that define constraints and properties for each entity and relationship.

Entity-Relationship Schema:
${JSON.stringify(schema, null, 2)}

Generate SHACL shapes in Turtle format that:
1. Define a shape for each table/entity
2. Include property definitions with data types
3. Add cardinality constraints based on nullable/required fields
4. Define relationships between shapes
5. Use proper RDF prefixes

Respond with ONLY valid Turtle SHACL code, no explanations.
`

  try {
    const message = await callClaude(prompt, 4096)
    const text = extractTextFromAnthropicMessage(message)
    return text || fallback
  } catch (error) {
    console.error('Claude ER->SHACL failed, using fallback:', error?.message || error)
    return fallback
  }
}

export async function generateOntologyDocs(shaclGraph) {
  const fallback = generateFallbackOntologyDocs(shaclGraph)

  if (!process.env.CLAUDE_API_KEY) {
    return fallback
  }

  const prompt = `
You are an expert in semantic web and RDF ontologies.

Analyze the following SHACL graph and generate comprehensive ontology documentation in JSON format.
Include class definitions, property definitions, constraints, and relationships.

SHACL Graph:
${shaclGraph}

Generate a JSON object with the following structure:
{
  "title": "Ontology Title",
  "description": "Description of the ontology",
  "classes": [
    {
      "name": "ClassName",
      "description": "Class description",
      "properties": ["property1", "property2"]
    }
  ],
  "properties": [
    {
      "name": "propertyName",
      "type": "datatype",
      "description": "Property description",
      "domain": ["Class1"],
      "range": ["Class2"]
    }
  ],
  "timestamp": "${new Date().toISOString()}"
}

Respond with ONLY valid JSON, no explanations.
`

  try {
    const message = await callClaude(prompt, 4096)

    const text = extractTextFromAnthropicMessage(message)
    if (!text) {
      return fallback
    }

    try {
      return JSON.parse(text)
    } catch (e) {
      console.error('Failed to parse Claude response as JSON:', text)
      return fallback
    }
  } catch (error) {
    console.error('Claude SHACL->Doc JSON failed, using fallback:', error?.message || error)
    return fallback
  }
}

export async function generateMarkdownDocs(shaclGraph) {
  const fallback = generateFallbackMarkdownDocs(shaclGraph)

  if (!process.env.CLAUDE_API_KEY) {
    return fallback
  }

  const prompt = `
You are an expert technical writer specializing in semantic web and ontologies.

Convert the following SHACL graph into well-formatted Markdown documentation.
Include sections for:
- Overview
- Class Definitions
- Property Definitions
- Constraints and Rules
- Examples

SHACL Graph:
${shaclGraph}

Generate comprehensive Markdown documentation.
Respond with ONLY valid Markdown, no additional explanations.
`

  try {
    const message = await callClaude(prompt, 4096)

    const text = extractTextFromAnthropicMessage(message)
    return text || fallback
  } catch (error) {
    console.error('Claude SHACL->Doc Markdown failed, using fallback:', error?.message || error)
    return fallback
  }
}

export async function mergeWithGIST(shaclGraph) {
  const prompt = `
You are an expert in semantic web ontologies and the GIST (Global Information Security Technology) core ontology.

Merge the following domain-specific SHACL schema with GIST core ontology concepts.
- Identify mappings between the domain schema and GIST concepts
- Enhance property definitions with governance, security, and risk management aspects
- Add GIST references and relationships

Original SHACL Graph:
${shaclGraph}

Generate the merged SHACL graph in Turtle format that:
1. Preserves all original schema definitions
2. Adds GIST namespace prefix
3. Maps entities to appropriate GIST concepts
4. Includes governance and security metadata
5. Maintains semantic consistency

Use GIST namespace: http://ontologies.semanticarts.com/gist/

Respond with ONLY valid Turtle SHACL code, no explanations.
`

  const message = await client.messages.create({
  model: "claude-3-5-sonnet-20241022",
  max_tokens: 8192,
  messages: [
    {
      role: "user",
      content: await callClaude(prompt, 8192)
    }
  ]
  })

  const text = extractTextFromAnthropicMessage(message)
  return text || shaclGraph
}
