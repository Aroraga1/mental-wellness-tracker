import supabase from '../db/supabaseClient.js'
import { getWellnessResponse } from '../services/geminiService.js'

export async function getWeeklyInsight(req, res) {
  try {
    const userId = req.user.id

    const { data: checkins, error } = await supabase
      .from('checkins')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(7)

    if (error) return res.status(500).json({ error: error.message })

    const moodScores = checkins.map((c) => c.mood_score)
    const energyScores = checkins.map((c) => c.energy_score)
    const triggerWords = checkins.map((c) => c.trigger_word)

    const prompt = `Analyze this student's last 7 days wellness data: ${JSON.stringify({ moodScores, energyScores, triggerWords })}. Write a 3-sentence weekly insight: 1) their toughest pattern, 2) a positive trend, 3) one focus for this week. Under 80 words. Warm and specific tone.`

    const insightText = await getWellnessResponse(0, 0, '', 'weekly insight', 0, prompt)

    // Detect crisis: last 3 checkins mood <= 2
    const recent3 = moodScores.slice(0, 3)
    const crisisDetected = recent3.length === 3 && recent3.every((m) => typeof m === 'number' && m <= 2)

    return res.json({ insightText, crisisDetected })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
