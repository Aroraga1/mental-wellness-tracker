import supabase from '../db/supabaseClient.js'

export default async function authMiddleware(req, res, next) {
  try {
    const auth = req.headers.authorization
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header' })
    }
    const token = auth.split(' ')[1]
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data || !data.user) {
      return res.status(401).json({ error: 'Invalid token' })
    }
    req.user = data.user
    next()
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
