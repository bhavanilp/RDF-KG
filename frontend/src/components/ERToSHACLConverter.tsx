import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { apiService } from '../services/api'
import './ERToSHACLConverter.css'

const ERToSHACLConverter: React.FC = () => {
  const { selectedSchema, setSHACLGraph, loading, setLoading, error, setError } = useAppStore()
  const [shaclOutput, setSHACLOutput] = useState<string>('')
  const [useAI, setUseAI] = useState(true)

  const handleConvert = async () => {
    if (!selectedSchema) {
      setError('Please select a schema first')
      return
    }

    setLoading(true)
    try {
      const result = await apiService.convertERToSHACL(selectedSchema)
      if (result.success && result.shaclGraph) {
        setSHACLGraph(result.shaclGraph)
        setSHACLOutput(result.shaclGraph)
        setError(null)
      } else {
        setError(result.error || 'Conversion failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion error')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shaclOutput)
    alert('SHACL graph copied to clipboard!')
  }

  const downloadSHACL = () => {
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(shaclOutput))
    element.setAttribute('download', 'schema.ttl')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="converter-container">
      <div className="converter-content">
        <h2>ER to SHACL Converter</h2>
        <p className="description">Convert Entity-Relationship schemas to SHACL format using Claude GenAI</p>

        <div className="control-panel">
          <div className="control-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                disabled={loading}
              />
              <span>Use Claude GenAI for Enhanced Conversion</span>
            </label>
          </div>

          <button
            className="convert-button"
            onClick={handleConvert}
            disabled={!selectedSchema || loading}
          >
            {loading ? '⏳ Converting...' : '🔄 Convert to SHACL'}
          </button>
        </div>

        {error && <div className="error-message">❌ {error}</div>}

        {shaclOutput && (
          <div className="output-section">
            <div className="output-header">
              <h3>SHACL Output (Turtle Format)</h3>
              <div className="output-actions">
                <button onClick={copyToClipboard} className="action-button">
                  📋 Copy
                </button>
                <button onClick={downloadSHACL} className="action-button">
                  ⬇️ Download
                </button>
              </div>
            </div>
            <pre className="output-box">{shaclOutput}</pre>
          </div>
        )}

        {!shaclOutput && !error && (
          <div className="empty-state">
            <p>👈 Select a schema and click convert to generate SHACL</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ERToSHACLConverter
