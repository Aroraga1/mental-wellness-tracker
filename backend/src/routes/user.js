import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { getProfile, updateProfile } from '../controllers/userController.js'

const router = express.Router()

router.use(authMiddleware)

router.get('/profile', getProfile)
router.patch('/profile', updateProfile)

export default router
