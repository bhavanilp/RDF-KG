import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { apiService } from '../services/api'
import './GISTMerger.css'

const GISTMerger: React.FC = () => {
  const { shaclGraph, setMergedOntology, loading, setLoading, error, setError } = useAppStore()
  const [mergedOutput, setMergedOutput] = useState<string>('')
  const [showDetails, setShowDetails] = useState(false)

  const handleMerge = async () => {
    if (!shaclGraph) {
      setError('Please convert a schema to SHACL first')
      return
    }

    setLoading(true)
    try {
      const result = await apiService.mergeWithGIST(shaclGraph)
      if (result.success && result.shaclGraph) {
        setMergedOntology(result.shaclGraph)
        setMergedOutput(result.shaclGraph)
        setError(null)
      } else {
        setError(result.error || 'Merge failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Merge error')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(mergedOutput)
    alert('Merged ontology copied to clipboard!')
  }

  const downloadMerged = () => {
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(mergedOutput))
    element.setAttribute('download', 'merged-ontology.ttl')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="merge-container">
      <div className="merge-content">
        <h2>Merge with GIST Core Ontology</h2>
        <p className="description">
          Combine your SHACL schema with the GIST (Global Information Security Technology) core
          ontology for enhanced semantic alignment
        </p>

        <div className="gist-info">
          <div className="info-card">
            <h4>📚 GIST Core Ontology</h4>
            <p>
              GIST is a semantic framework designed by Basil Kolani & Phil Simon that provides a
              foundation for information security, governance, and risk management.
            </p>
            <ul>
              <li>✓ Security-focused ontology</li>
              <li>✓ Governance patterns</li>
              <li>✓ Risk management concepts</li>
              <li>✓ Compliance mappings</li>
            </ul>
          </div>

          <div className="info-card">
            <h4>🔗 Merging Benefits</h4>
            <p>Combining your schema with GIST provides:</p>
            <ul>
              <li>✓ Enhanced semantic clarity</li>
              <li>✓ Governance alignment</li>
              <li>✓ Risk classification</li>
              <li>✓ Compliance context</li>
            </ul>
          </div>
        </div>

        <div className="control-panel">
          <button
            className="merge-button"
            onClick={handleMerge}
            disabled={!shaclGraph || loading}
          >
            {loading ? '⏳ Merging...' : '🔀 Merge with GIST'}
          </button>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showDetails}
              onChange={(e) => setShowDetails(e.target.checked)}
            />
            <span>Show merge details</span>
          </label>
        </div>

        {error && <div className="error-message">❌ {error}</div>}

        {mergedOutput && (
          <div className="output-section">
            <div className="output-header">
              <h3>Merged Ontology (TTL Format)</h3>
              <div className="output-actions">
                <button onClick={copyToClipboard} className="action-button">
                  📋 Copy
                </button>
                <button onClick={downloadMerged} className="action-button">
                  ⬇️ Download
                </button>
              </div>
            </div>

            {showDetails && <pre className="output-box">{mergedOutput}</pre>}

            {!showDetails && (
              <div className="summary-box">
                <p>✓ Ontologies successfully merged!</p>
                <p className="merge-tips">
                  💡 Your schema is now enhanced with GIST core ontology concepts. Download to
                  integrate with your semantic web applications.
                </p>
                <button
                  className="view-details-button"
                  onClick={() => setShowDetails(true)}
                >
                  View Merged Ontology
                </button>
              </div>
            )}
          </div>
        )}

        {!mergedOutput && !error && (
          <div className="empty-state">
            <p>👈 Convert a schema to SHACL first, then merge with GIST</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default GISTMerger
