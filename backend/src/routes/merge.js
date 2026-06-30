import { Router } from 'express'
import { mergeWithGIST } from '../utils/claudeService.js'

const router = Router()

// POST merge SHACL with GIST
router.post('/with-gist', async (req, res) => {
  try {
    const { shaclGraph } = req.body

    if (!shaclGraph) {
      return res.status(400).json({
        success: false,
        error: 'SHACL graph is required',
      })
    }

    console.log('Merging with GIST core ontology...')
    const mergedGraph = await mergeWithGIST(shaclGraph)

    res.json({
      success: true,
      shaclGraph: mergedGraph,
    })
  } catch (error) {
    console.error('Merge error:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

export default router
