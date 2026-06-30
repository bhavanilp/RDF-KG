import { Router } from 'express'
import {
  generateSHACLFromER,
  generateOntologyDocs,
  generateMarkdownDocs,
} from '../utils/claudeService.js'

const router = Router()

// POST convert ER to SHACL
router.post('/er-to-shacl', async (req, res) => {
  try {
    const { schema } = req.body

    if (!schema) {
      return res.status(400).json({
        success: false,
        error: 'Schema is required',
      })
    }

    console.log('Converting ER schema to SHACL...')
    const shaclGraph = await generateSHACLFromER(schema)

    res.json({
      success: true,
      shaclGraph,
    })
  } catch (error) {
    console.error('Conversion error:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

// POST convert SHACL to documentation
router.post('/shacl-to-doc', async (req, res) => {
  try {
    const { shaclGraph } = req.body

    if (!shaclGraph) {
      return res.status(400).json({
        success: false,
        error: 'SHACL graph is required',
      })
    }

    console.log('Generating ontology documentation...')
    const [jsonDoc, markdownDoc] = await Promise.all([
      generateOntologyDocs(shaclGraph),
      generateMarkdownDocs(shaclGraph),
    ])

    res.json({
      success: true,
      jsonDoc,
      markdownDoc,
    })
  } catch (error) {
    console.error('Documentation generation error:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

export default router
