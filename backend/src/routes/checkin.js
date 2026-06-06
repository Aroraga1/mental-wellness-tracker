import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { createCheckin, getHistory } from '../controllers/checkinController.js'

const router = express.Router()

router.use(authMiddleware)

router.post('/', createCheckin)
router.get('/history', getHistory)

export default router
