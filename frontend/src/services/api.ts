import axios, { AxiosInstance } from 'axios'
import type { ERSchema, ConversionResult } from '../types'

const baseURL = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:3000/api'

const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const apiService = {
  // Schema endpoints
  getPopularSchemas: async () => {
    const response = await api.get('/schemas/popular')
    return response.data
  },

  getSchemaById: async (schemaId: string) => {
    const response = await api.get(`/schemas/${schemaId}`)
    return response.data
  },

  // Conversion endpoints
  convertERToSHACL: async (schema: ERSchema) => {
    const response = await api.post('/convert/er-to-shacl', { schema })
    return response.data as ConversionResult
  },

  convertSHACLToDoc: async (shaclGraph: string) => {
    const response = await api.post('/convert/shacl-to-doc', { shaclGraph })
    return response.data as ConversionResult
  },

  // Merge endpoints
  mergeWithGIST: async (shaclGraph: string) => {
    const response = await api.post('/merge/with-gist', { shaclGraph })
    return response.data as ConversionResult
  },

  // Visualization endpoints
  visualizeGraph: async (graph: string, format: 'ttl' | 'jsonld' = 'ttl') => {
    const response = await api.post('/visualize/graph', { graph, format })
    return response.data
  },

  // Upload custom schema
  uploadSchema: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/schemas/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

export default api
