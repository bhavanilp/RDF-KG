import React from 'react'
import './Header.css'

const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="logo-section">
          <h1>🌐 RDF SHACL Ontology Viewer</h1>
          <p className="subtitle">Transform ER Schemas to SHACL • Generate Documentation • Merge with GIST</p>
        </div>
      </div>
    </header>
  )
}

export default Header
