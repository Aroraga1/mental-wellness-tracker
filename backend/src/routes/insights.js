import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { getWeeklyInsight } from '../controllers/insightController.js'

const router = express.Router()

router.use(authMiddleware)

router.get('/weekly', getWeeklyInsight)

export default router
