import React, { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import type { GraphNode, GraphEdge } from '../types'
import './GraphVisualizer.css'

interface GraphVisualizerProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

const GraphVisualizer: React.FC<GraphVisualizerProps> = ({ nodes, edges }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<any>(null)

  useEffect(() => {
    if (!containerRef.current || nodes.length === 0) return

    const cyElements = [
      ...nodes.map((node) => ({
        data: { id: node.id, label: node.label }
      })),
      ...edges.map((edge) => ({
        data: { id: edge.id, source: edge.source, target: edge.target, label: edge.label }
      }))
    ]

    if (!cyRef.current) {
      cyRef.current = cytoscape({
        container: containerRef.current,
        elements: cyElements,
        style: [
          {
            selector: 'node',
            style: {
              'content': 'data(label)',
              'text-valign': 'center',
              'text-halign': 'center',
              'background-color': '#667eea',
              'width': 60,
              'height': 60,
              'color': '#fff',
              'font-size': 12,
              'border-width': 2,
              'border-color': '#764ba2',
            }
          },
          {
            selector: 'edge',
            style: {
              'curve-style': 'bezier',
              'line-color': '#764ba2',
              'target-arrow-color': '#764ba2',
              'target-arrow-shape': 'triangle',
              'width': 2,
              'label': 'data(label)',
              'font-size': 11,
              'text-background-color': '#fff',
              'text-background-opacity': 0.8,
              'text-background-padding': '2px'
            }
          }
        ],
        layout: {
          name: 'cose',
          animate: true,
          animationDuration: 500,
          padding: 50,
        }
      })
    } else {
      cyRef.current.elements().remove()
      cyRef.current.add(cyElements)
      cyRef.current.layout({ name: 'cose', directed: true }).run()
    }
  }, [nodes, edges])

  return <div ref={containerRef} className="graph-visualizer" />
}

export default GraphVisualizer
