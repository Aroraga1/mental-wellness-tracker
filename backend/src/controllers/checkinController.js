import supabase from '../db/supabaseClient.js'
import { getWellnessResponse } from '../services/geminiService.js'

function startOfDayISO(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export async function createCheckin(req, res) {
  try {
    const userId = req.user.id
    const { moodScore, energyScore, triggerWord, triggerNote } = req.body

    const aiResponse = await getWellnessResponse(moodScore, energyScore, triggerWord, req.body.examType || 'exam', req.body.daysUntilExam || 0)

    const { error: insertErr } = await supabase.from('checkins').insert([
      {
        user_id: userId,
        mood_score: moodScore,
        energy_score: energyScore,
        trigger_word: triggerWord,
        trigger_note: triggerNote || null,
        ai_response: aiResponse,
      },
    ])
    if (insertErr) return res.status(500).json({ error: insertErr.message })

    // Update streaks
    const { data: streakRow } = await supabase.from('streaks').select('*').eq('user_id', userId).single()

    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    let currentStreak = 1
    let longestStreak = 1
    let lastCheckinDate = startOfDayISO(today)

    if (streakRow && streakRow.last_checkin_date) {
      const lastDate = new Date(streakRow.last_checkin_date)
      const lastDateISO = startOfDayISO(lastDate)
      if (lastDateISO === startOfDayISO(yesterday)) {
        currentStreak = (streakRow.current_streak || 0) + 1
      } else {
        currentStreak = 1
      }
      longestStreak = Math.max(streakRow.longest_streak || 0, currentStreak)
    }

    const { error: upsertErr } = await supabase.from('streaks').upsert([
      {
        user_id: userId,
        current_streak: currentStreak,
        longest_streak: longestStreak,
        last_checkin_date: lastCheckinDate,
      },
    ], { onConflict: ['user_id'] })

    if (upsertErr) return res.status(500).json({ error: upsertErr.message })

    return res.json({ aiResponse, currentStreak })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}

export async function getHistory(req, res) {
  try {
    const userId = req.user.id
    const days = parseInt(req.query.days || '30', 10)
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)

    const { data, error } = await supabase
      .from('checkins')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', cutoff.toISOString())
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: error.message })
    return res.json({ history: data })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
