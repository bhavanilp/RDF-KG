import { Router } from 'express'
import multer from 'multer'

const router = Router()

const upload = multer({ storage: multer.memoryStorage() })

function parseSQLToSchema(sqlText) {
  const tables = []
  const createTableRegex = /create\s+table\s+[`"']?([A-Za-z0-9_]+)[`"']?\s*\(([^;]+?)\)\s*;/gims
  let match

  while ((match = createTableRegex.exec(sqlText))) {
    const tableName = match[1]
    const body = match[2]
    const lines = body.split(/,\s*\n|,\s*/).map((l) => l.trim()).filter(Boolean)

    const columns = []
    let primaryKeys = []

    for (let line of lines) {
      // Handle constraints
      const pkMatch = line.match(/primary\s+key\s*\(([^)]+)\)/i)
      if (pkMatch) {
        const cols = pkMatch[1].split(/\s*,\s*/).map(c => c.replace(/[`"']/g, '').trim())
        primaryKeys = primaryKeys.concat(cols)
        continue
      }

      const fkMatch = line.match(/foreign\s+key\s*\(([^)]+)\)\s*references\s+[`"']?([A-Za-z0-9_]+)[`"']?\s*\(([^)]+)\)/i)
      if (fkMatch) {
        const cols = fkMatch[1].split(/\s*,\s*/).map(c => c.replace(/[`"']/g, '').trim())
        const refTable = fkMatch[2]
        const refCols = fkMatch[3].split(/\s*,\s*/).map(c => c.replace(/[`"']/g, '').trim())
        // attach references to existing columns
        cols.forEach((col, idx) => {
          const found = columns.find(c => c.name === col)
          if (found) found.references = { table: refTable, column: refCols[idx] || refCols[0] }
        })
        continue
      }

      // Column definition
      const colMatch = line.match(/^[`"']?([A-Za-z0-9_]+)[`"']?\s+([A-Za-z0-9_()]+)(.*)$/i)
      if (colMatch) {
        const colName = colMatch[1]
        const colType = colMatch[2]
        const rest = colMatch[3] || ''
        const nullable = !/not\s+null/i.test(rest)
        const isPKInline = /primary\s+key/i.test(rest)
        if (isPKInline) primaryKeys.push(colName)
        columns.push({ name: colName, type: colType.toUpperCase(), nullable })
      }
    }

    // attach primary key if found
    const table = { name: tableName, columns }
    if (primaryKeys.length === 1) table.primaryKey = primaryKeys[0]
    else if (primaryKeys.length > 1) table.primaryKey = primaryKeys[0]

    tables.push(table)
  }

  return { name: 'uploaded-sql-schema', type: 'sql', description: 'Uploaded SQL schema', tables }
}

// Popular ER schemas dataset
const popularSchemas = [
  {
    name: 'E-Commerce',
    type: 'mysql',
    description: 'Standard e-commerce database schema with products, orders, and customers',
    tables: [
      {
        name: 'Customers',
        columns: [
          { name: 'customer_id', type: 'INT', nullable: false },
          { name: 'email', type: 'VARCHAR(255)', nullable: false },
          { name: 'first_name', type: 'VARCHAR(100)', nullable: false },
          { name: 'last_name', type: 'VARCHAR(100)', nullable: false },
        ],
        primaryKey: 'customer_id',
      },
      {
        name: 'Products',
        columns: [
          { name: 'product_id', type: 'INT', nullable: false },
          { name: 'name', type: 'VARCHAR(255)', nullable: false },
          { name: 'price', type: 'DECIMAL', nullable: false },
          { name: 'category', type: 'VARCHAR(100)', nullable: true },
        ],
        primaryKey: 'product_id',
      },
      {
        name: 'Orders',
        columns: [
          { name: 'order_id', type: 'INT', nullable: false },
          { name: 'customer_id', type: 'INT', nullable: false },
          { name: 'order_date', type: 'DATETIME', nullable: false },
          { name: 'total_amount', type: 'DECIMAL', nullable: false },
          { name: 'customer_id', type: 'INT', references: { table: 'Customers', column: 'customer_id' } },
        ],
        primaryKey: 'order_id',
      },
    ],
  },
  {
    name: 'University',
    type: 'postgresql',
    description: 'Academic institution database with students, courses, and enrollment',
    tables: [
      {
        name: 'Students',
        columns: [
          { name: 'student_id', type: 'SERIAL', nullable: false },
          { name: 'name', type: 'VARCHAR(255)', nullable: false },
          { name: 'email', type: 'VARCHAR(255)', nullable: false },
          { name: 'enrollment_date', type: 'DATE', nullable: false },
        ],
        primaryKey: 'student_id',
      },
      {
        name: 'Courses',
        columns: [
          { name: 'course_id', type: 'SERIAL', nullable: false },
          { name: 'course_code', type: 'VARCHAR(20)', nullable: false },
          { name: 'title', type: 'VARCHAR(255)', nullable: false },
          { name: 'credits', type: 'INTEGER', nullable: false },
        ],
        primaryKey: 'course_id',
      },
      {
        name: 'Enrollments',
        columns: [
          { name: 'enrollment_id', type: 'SERIAL', nullable: false },
          { name: 'student_id', type: 'INTEGER', references: { table: 'Students', column: 'student_id' } },
          { name: 'course_id', type: 'INTEGER', references: { table: 'Courses', column: 'course_id' } },
          { name: 'grade', type: 'VARCHAR(2)', nullable: true },
        ],
        primaryKey: 'enrollment_id',
      },
    ],
  },
  {
    name: 'Hospital Management',
    type: 'postgresql',
    description: 'Healthcare system with patients, doctors, and medical records',
    tables: [
      {
        name: 'Patients',
        columns: [
          { name: 'patient_id', type: 'SERIAL', nullable: false },
          { name: 'ssn', type: 'VARCHAR(11)', nullable: false },
          { name: 'name', type: 'VARCHAR(255)', nullable: false },
          { name: 'dob', type: 'DATE', nullable: false },
          { name: 'address', type: 'TEXT', nullable: true },
        ],
        primaryKey: 'patient_id',
      },
      {
        name: 'Doctors',
        columns: [
          { name: 'doctor_id', type: 'SERIAL', nullable: false },
          { name: 'name', type: 'VARCHAR(255)', nullable: false },
          { name: 'specialty', type: 'VARCHAR(100)', nullable: false },
          { name: 'license_number', type: 'VARCHAR(50)', nullable: false },
        ],
        primaryKey: 'doctor_id',
      },
      {
        name: 'Medical_Records',
        columns: [
          { name: 'record_id', type: 'SERIAL', nullable: false },
          { name: 'patient_id', type: 'INTEGER', references: { table: 'Patients', column: 'patient_id' } },
          { name: 'doctor_id', type: 'INTEGER', references: { table: 'Doctors', column: 'doctor_id' } },
          { name: 'visit_date', type: 'DATE', nullable: false },
          { name: 'diagnosis', type: 'TEXT', nullable: true },
        ],
        primaryKey: 'record_id',
      },
    ],
  },
  {
    name: 'Social Network',
    type: 'mongodb',
    description: 'Social media platform with users, posts, and comments',
    tables: [
      {
        name: 'Users',
        columns: [
          { name: '_id', type: 'ObjectId', nullable: false },
          { name: 'username', type: 'String', nullable: false },
          { name: 'email', type: 'String', nullable: false },
          { name: 'bio', type: 'String', nullable: true },
          { name: 'followers', type: 'Array', nullable: true },
        ],
        primaryKey: '_id',
      },
      {
        name: 'Posts',
        columns: [
          { name: '_id', type: 'ObjectId', nullable: false },
          { name: 'user_id', type: 'ObjectId', references: { table: 'Users', column: '_id' } },
          { name: 'content', type: 'String', nullable: false },
          { name: 'created_at', type: 'Date', nullable: false },
          { name: 'likes_count', type: 'Number', nullable: false },
        ],
        primaryKey: '_id',
      },
    ],
  },
]

// GET popular schemas
router.get('/popular', (req, res) => {
  res.json({
    success: true,
    schemas: popularSchemas,
    count: popularSchemas.length,
  })
})

// GET specific schema by name
router.get('/:name', (req, res) => {
  const schema = popularSchemas.find((s) => s.name.toLowerCase() === req.params.name.toLowerCase())
  if (!schema) {
    return res.status(404).json({
      success: false,
      error: `Schema "${req.params.name}" not found`,
    })
  }
  res.json(schema)
})

// POST upload custom schema (accept JSON body or file upload)
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    // If a file was uploaded, handle it
    if (req.file && req.file.buffer) {
      const filename = req.file.originalname || 'uploaded'
      const content = req.file.buffer.toString('utf8')
      if (filename.toLowerCase().endsWith('.sql')) {
        const schema = parseSQLToSchema(content)
        return res.json({ success: true, schema })
      }
      // assume JSON
      try {
        const parsed = JSON.parse(content)
        return res.json({ success: true, schema: parsed })
      } catch (e) {
        return res.status(400).json({ success: false, error: 'Uploaded file is not valid JSON or SQL' })
      }
    }

    // Fallback: accept JSON in body
    const { name, type, description, tables } = req.body
    if (!name || !type || !tables) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, type, tables',
      })
    }

    const schema = {
      name,
      type: type.toLowerCase(),
      description: description || 'Custom uploaded schema',
      tables: tables || [],
    }

    res.json({ success: true, schema })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router
