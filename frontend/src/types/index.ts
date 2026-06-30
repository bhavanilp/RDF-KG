export interface ERSchema {
  name: string
  type: 'mysql' | 'postgresql' | 'mongodb'
  description: string
  tables?: Table[]
}

export interface Table {
  name: string
  columns: Column[]
  primaryKey?: string
}

export interface Column {
  name: string
  type: string
  nullable?: boolean
  references?: Reference
}

export interface Reference {
  table: string
  column: string
}

export interface SHACLShape {
  '@context'?: any
  '@id': string
  '@type': string[]
  property?: SHACLProperty[]
}

export interface SHACLProperty {
  '@id'?: string
  path: string
  datatype?: string
  minCount?: number
  maxCount?: number
  nodeKind?: string
}

export interface OntologyDoc {
  title: string
  description: string
  classes: ClassDef[]
  properties: PropertyDef[]
  timestamp: string
}

export interface ClassDef {
  name: string
  description: string
  properties: string[]
}

export interface PropertyDef {
  name: string
  type: string
  description: string
  domain?: string[]
  range?: string[]
}

export interface GraphNode {
  id: string
  label: string
  type: string
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  label: string
  type: string
}

export interface ConversionResult {
  success: boolean
  shaclGraph?: string
  jsonDoc?: OntologyDoc
  markdownDoc?: string
  error?: string
}
