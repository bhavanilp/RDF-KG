import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import schemasRouter from './routes/schemas.js'
import convertRouter from './routes/convert.js'
import mergeRouter from './routes/merge.js'
import visualizeRouter from './routes/visualize.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// Routes
app.use('/api/schemas', schemasRouter)
app.use('/api/convert', convertRouter)
app.use('/api/merge', mergeRouter)
app.use('/api/visualize', visualizeRouter)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    status: err.status || 500,
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`)
  console.log(`📊 API Documentation available at http://localhost:${PORT}/api/health`)
})
