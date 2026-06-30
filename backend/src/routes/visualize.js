import { Router } from 'express'

const router = Router()

// POST visualize graph
router.post('/graph', async (req, res) => {
  try {
    const { graph, format } = req.body

    if (!graph) {
      return res.status(400).json({
        success: false,
        error: 'Graph is required',
      })
    }

    // Parse graph and extract nodes/edges for visualization
    const parseGraph = (graphText) => {
      const nodes = new Map()
      const edges = []

      // Simple parsing of TTL format
      const lines = graphText.split('\n')
      let currentSubject = ''

      lines.forEach((line) => {
        const trimmed = line.trim()

        if (!trimmed || trimmed.startsWith('#')) return

        // Parse subject patterns
        if (trimmed.match(/^[a-zA-Z0-9:_]+\s+/)) {
          const match = trimmed.match(/^([a-zA-Z0-9:_]+)\s+/)
          if (match) {
            currentSubject = match[1]
            if (!nodes.has(currentSubject)) {
              nodes.set(currentSubject, {
                id: currentSubject,
                label: currentSubject.split(':').pop(),
                type: 'Node',
              })
            }
          }
        }

        // Parse object patterns (relationships)
        if (trimmed.includes('a ') && currentSubject) {
          const typeMatch = trimmed.match(/a\s+([a-zA-Z0-9:_]+)/);
          if (typeMatch) {
            nodes.set(currentSubject, {
              id: currentSubject,
              label: currentSubject.split(':').pop(),
              type: typeMatch[1].split(':').pop(),
            })
          }
        }
      })

      return {
        nodes: Array.from(nodes.values()),
        edges,
      }
    }

    const visualization = parseGraph(graph)

    res.json({
      success: true,
      ...visualization,
    })
  } catch (error) {
    console.error('Visualization error:', error)
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
})

export default router
