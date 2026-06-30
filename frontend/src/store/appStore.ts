import { create } from 'zustand'
import type { ERSchema, OntologyDoc } from '../types'

interface AppStore {
  selectedSchema: ERSchema | null
  setSelectedSchema: (schema: ERSchema) => void
  
  shaclGraph: string | null
  setSHACLGraph: (graph: string) => void
  
  ontologyDoc: OntologyDoc | null
  setOntologyDoc: (doc: OntologyDoc) => void
  
  mergedOntology: string | null
  setMergedOntology: (ontology: string) => void
  
  loading: boolean
  setLoading: (loading: boolean) => void
  
  error: string | null
  setError: (error: string | null) => void
  
  activeTab: 'schema' | 'converter' | 'doc' | 'merge'
  setActiveTab: (tab: 'schema' | 'converter' | 'doc' | 'merge') => void
}

export const useAppStore = create<AppStore>((set) => ({
  selectedSchema: null,
  setSelectedSchema: (schema) => set({ selectedSchema: schema }),
  
  shaclGraph: null,
  setSHACLGraph: (graph) => set({ shaclGraph: graph }),
  
  ontologyDoc: null,
  setOntologyDoc: (doc) => set({ ontologyDoc: doc }),
  
  mergedOntology: null,
  setMergedOntology: (ontology) => set({ mergedOntology: ontology }),
  
  loading: false,
  setLoading: (loading) => set({ loading }),
  
  error: null,
  setError: (error) => set({ error }),
  
  activeTab: 'schema',
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
