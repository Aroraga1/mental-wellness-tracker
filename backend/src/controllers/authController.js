import supabase from '../db/supabaseClient.js'

async function verifyTokenFromHeader(req) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) return null
  const token = auth.split(' ')[1]
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data || !data.user) return null
  return data.user
}

export async function register(req, res) {
  try {
    const user = await verifyTokenFromHeader(req)
    if (!user) return res.status(401).json({ error: 'Invalid token' })

    const { name, exam_type, exam_date } = req.body

    const { error } = await supabase.from('users').insert([
      { id: user.id, name, exam_type, exam_date },
    ])
    if (error) return res.status(500).json({ error: error.message })
    return res.json({ success: true })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

export async function login(req, res) {
  try {
    const user = await verifyTokenFromHeader(req)
    if (!user) return res.status(401).json({ error: 'Invalid token' })

    const { data, error } = await supabase.from('users').select('*').eq('id', user.id).single()
    if (error) return res.status(500).json({ error: error.message })
    return res.json({ user: data })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
