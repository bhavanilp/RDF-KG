import React from 'react'
import { useAppStore } from './store/appStore'
import SchemaSelector from './components/SchemaSelector'
import ERToSHACLConverter from './components/ERToSHACLConverter'
import OntologyDocGenerator from './components/OntologyDocGenerator'
import GISTMerger from './components/GISTMerger'
import Header from './components/Header'
import './App.css'

const App: React.FC = () => {
  const { activeTab, setActiveTab } = useAppStore()

  return (
    <div className="app-container">
      <Header />
      
      <nav className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'schema' ? 'active' : ''}`}
          onClick={() => setActiveTab('schema')}
        >
          Schema Selector
        </button>
        <button
          className={`tab-button ${activeTab === 'converter' ? 'active' : ''}`}
          onClick={() => setActiveTab('converter')}
        >
          ER to SHACL Converter
        </button>
        <button
          className={`tab-button ${activeTab === 'doc' ? 'active' : ''}`}
          onClick={() => setActiveTab('doc')}
        >
          Ontology Documentation
        </button>
        <button
          className={`tab-button ${activeTab === 'merge' ? 'active' : ''}`}
          onClick={() => setActiveTab('merge')}
        >
          GIST Merge
        </button>
      </nav>

      <div className="content-area">
        {activeTab === 'schema' && <SchemaSelector />}
        {activeTab === 'converter' && <ERToSHACLConverter />}
        {activeTab === 'doc' && <OntologyDocGenerator />}
        {activeTab === 'merge' && <GISTMerger />}
      </div>
    </div>
  )
}

export default App
