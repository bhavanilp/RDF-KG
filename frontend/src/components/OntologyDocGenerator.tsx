import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { apiService } from '../services/api'
import './OntologyDocGenerator.css'

const OntologyDocGenerator: React.FC = () => {
  const { shaclGraph, ontologyDoc, setOntologyDoc, loading, setLoading, error, setError } =
    useAppStore()
  const [docFormat, setDocFormat] = useState<'json' | 'markdown'>('json')
  const [generatedContent, setGeneratedContent] = useState<string>('')

  const handleGenerate = async () => {
    if (!shaclGraph) {
      setError('Please convert a schema to SHACL first')
      return
    }

    setLoading(true)
    try {
      const result = await apiService.convertSHACLToDoc(shaclGraph)
      if (result.success) {
        if (result.jsonDoc) {
          setOntologyDoc(result.jsonDoc)
        }
        let content = ''
        if (docFormat === 'json' && result.jsonDoc) {
          content = JSON.stringify(result.jsonDoc, null, 2)
        } else if (docFormat === 'markdown') {
          content = result.markdownDoc || ''
        }
        setGeneratedContent(content)
        setError(null)
      } else {
        setError(result.error || 'Generation failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation error')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent)
    alert('Content copied to clipboard!')
  }

  const downloadDoc = () => {
    const element = document.createElement('a')
    const extension = docFormat === 'json' ? 'json' : 'md'
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(generatedContent)
    )
    element.setAttribute('download', `ontology.${extension}`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="doc-generator-container">
      <div className="doc-generator-content">
        <h2>Ontology Documentation Generator</h2>
        <p className="description">Generate JSON and Markdown documentation from SHACL schemas</p>

        <div className="control-panel">
          <div className="format-selector">
            <label>
              <input
                type="radio"
                value="json"
                checked={docFormat === 'json'}
                onChange={(e) => setDocFormat(e.target.value as 'json' | 'markdown')}
              />
              <span>📋 JSON Format</span>
            </label>
            <label>
              <input
                type="radio"
                value="markdown"
                checked={docFormat === 'markdown'}
                onChange={(e) => setDocFormat(e.target.value as 'json' | 'markdown')}
              />
              <span>📝 Markdown Format</span>
            </label>
          </div>

          <button
            className="generate-button"
            onClick={handleGenerate}
            disabled={!shaclGraph || loading}
          >
            {loading ? '⏳ Generating...' : '✨ Generate Documentation'}
          </button>
        </div>

        {error && <div className="error-message">❌ {error}</div>}

        {generatedContent && (
          <div className="output-section">
            <div className="output-header">
              <h3>Generated {docFormat === 'json' ? 'JSON' : 'Markdown'} Documentation</h3>
              <div className="output-actions">
                <button onClick={copyToClipboard} className="action-button">
                  📋 Copy
                </button>
                <button onClick={downloadDoc} className="action-button">
                  ⬇️ Download
                </button>
              </div>
            </div>

            {docFormat === 'markdown' ? (
              <div className="markdown-preview">
                <pre>{generatedContent}</pre>
              </div>
            ) : (
              <pre className="output-box">{generatedContent}</pre>
            )}

            {ontologyDoc && (
              <div className="ontology-stats">
                <div className="stat-card">
                  <span className="stat-label">Classes</span>
                  <span className="stat-value">{ontologyDoc.classes.length}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Properties</span>
                  <span className="stat-value">{ontologyDoc.properties.length}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Generated</span>
                  <span className="stat-value">
                    {new Date(ontologyDoc.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {!generatedContent && !error && (
          <div className="empty-state">
            <p>👈 Convert a schema to SHACL first, then generate documentation</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default OntologyDocGenerator
