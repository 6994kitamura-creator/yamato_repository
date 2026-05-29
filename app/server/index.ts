import express from 'express'
import cors from 'cors'
import { claimsRouter } from './routes/claims.js'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())
app.use('/api', claimsRouter)

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
