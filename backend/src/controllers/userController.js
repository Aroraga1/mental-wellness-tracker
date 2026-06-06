import supabase from '../db/supabaseClient.js'

export async function getProfile(req, res) {
  try {
    const userId = req.user.id

    const { data: user, error: userErr } = await supabase.from('users').select('*').eq('id', userId).single()
    if (userErr) return res.status(500).json({ error: userErr.message })

    const { count, error: countErr } = await supabase.from('checkins').select('id', { count: 'exact', head: true }).eq('user_id', userId)
    if (countErr) return res.status(500).json({ error: countErr.message })

    const { data: streak, error: streakErr } = await supabase.from('streaks').select('*').eq('user_id', userId).single()
    if (streakErr && streakErr.code !== 'PGRST116') return res.status(500).json({ error: streakErr.message })

    return res.json({ user, totalCheckins: count || 0, streak: streak || null })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

export async function updateProfile(req, res) {
  try {
    const userId = req.user.id
    const { name, exam_type, exam_date } = req.body

    const { error } = await supabase.from('users').update({ name, exam_type, exam_date }).eq('id', userId)
    if (error) return res.status(500).json({ error: error.message })

    const { data } = await supabase.from('users').select('*').eq('id', userId).single()
    return res.json({ user: data })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
