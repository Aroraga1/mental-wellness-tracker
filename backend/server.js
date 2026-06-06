import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './src/routes/auth.js'
import checkinRoutes from './src/routes/checkin.js'
import insightsRoutes from './src/routes/insights.js'
import userRoutes from './src/routes/user.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/checkin', checkinRoutes)
app.use('/api/insights', insightsRoutes)
app.use('/api/user', userRoutes)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
