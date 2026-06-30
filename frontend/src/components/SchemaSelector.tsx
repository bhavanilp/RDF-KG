import React, { useEffect, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { apiService } from '../services/api'
import type { ERSchema } from '../types'
import GraphVisualizer from './GraphVisualizer'
import './SchemaSelector.css'

const SchemaSelector: React.FC = () => {
  const { selectedSchema, setSelectedSchema, loading, setLoading, error, setError } = useAppStore()
  const [schemas, setSchemas] = useState<ERSchema[]>([])
  const [visualizationData, setVisualizationData] = useState<any>(null)

  useEffect(() => {
    const loadSchemas = async () => {
      setLoading(true)
      try {
        const data = await apiService.getPopularSchemas()
        setSchemas(data.schemas || [])
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load schemas')
      } finally {
        setLoading(false)
      }
    }
    loadSchemas()
  }, [setLoading, setError])

  const handleSchemaSelect = (schema: ERSchema) => {
    setSelectedSchema(schema)
    // Prepare visualization data from schema
    if (schema.tables) {
      const nodes = schema.tables.map((table) => ({
        id: table.name,
        label: table.name,
        type: 'Table',
      }))

      const edges = schema.tables.flatMap((table) =>
        table.columns
          .filter((col) => col.references)
          .map((col) => ({
            id: `${table.name}-${col.references!.table}`,
            source: table.name,
            target: col.references!.table,
            label: col.name,
            type: 'ForeignKey',
          }))
      )

      setVisualizationData({ nodes, edges })
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    try {
      const uploadResponse = await apiService.uploadSchema(file)
      const uploadedSchema = uploadResponse?.schema

      if (!uploadedSchema) {
        throw new Error('Invalid upload response from server')
      }

      setSelectedSchema(uploadedSchema)

      if (uploadedSchema.tables) {
        const nodes = uploadedSchema.tables.map((table: any) => ({
          id: table.name,
          label: table.name,
          type: 'Table',
        }))

        const edges = uploadedSchema.tables.flatMap((table: any) =>
          table.columns
            .filter((col: any) => col.references)
            .map((col: any) => ({
              id: `${table.name}-${col.references.table}`,
              source: table.name,
              target: col.references.table,
              label: col.name,
              type: 'ForeignKey',
            }))
        )

        setVisualizationData({ nodes, edges })
      }
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload schema')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="schema-selector-container">
      <div className="schema-selector-content">
        <h2>Select or Upload an ER Schema</h2>

        <div className="upload-section">
          <label htmlFor="schema-upload" className="upload-label">
            📁 Upload Custom Schema (JSON or SQL)
          </label>
          <input
            id="schema-upload"
            type="file"
            accept=".json,.sql,.ddl,text/plain,application/json"
            onChange={handleFileUpload}
            disabled={loading}
            className="file-input"
          />
        </div>

        <div className="schemas-grid">
          {schemas.map((schema) => (
            <button
              key={schema.name}
              className={`schema-card ${
                selectedSchema?.name === schema.name ? 'selected' : ''
              }`}
              onClick={() => handleSchemaSelect(schema)}
              disabled={loading}
            >
              <span className="schema-icon">
                {schema.type === 'mysql' && '🐬'}
                {schema.type === 'postgresql' && '🐘'}
                {schema.type === 'mongodb' && '🍃'}
              </span>
              <span className="schema-name">{schema.name}</span>
              <span className="schema-type">{schema.type}</span>
              <span className="schema-description">{schema.description}</span>
            </button>
          ))}
        </div>

        {error && <div className="error-message">❌ {error}</div>}
        {loading && <div className="loading-spinner">Loading schemas...</div>}

        {selectedSchema && visualizationData && (
          <div className="visualization-section">
            <h3>Schema Visualization</h3>
            <GraphVisualizer nodes={visualizationData.nodes} edges={visualizationData.edges} />
            <div className="schema-details">
              <h4>Selected Schema: {selectedSchema.name}</h4>
              <p>{selectedSchema.description}</p>
              {selectedSchema.tables && (
                <div className="tables-list">
                  <h5>Tables ({selectedSchema.tables.length})</h5>
                  <ul>
                    {selectedSchema.tables.map((table) => (
                      <li key={table.name}>
                        <strong>{table.name}</strong> ({table.columns.length} columns)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SchemaSelector
