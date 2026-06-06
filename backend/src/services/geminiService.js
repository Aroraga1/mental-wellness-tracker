import axios from 'axios'

function stripFences(text = '') {
  return text.replace(/```+/g, '').trim()
}

export async function getWellnessResponse(moodScore, energyScore, triggerWord, examType, daysUntilExam, customPrompt = null) {
  try {
    const prompt = customPrompt || `You are a compassionate wellness coach for Indian exam students. Student is preparing for ${examType} with ${daysUntilExam} days left. Mood: ${moodScore}/5, Energy: ${energyScore}/5, Stress trigger: ${triggerWord}. Write a response in exactly 3 short sections labeled 'How You Are Feeling', 'Your Study Plan', 'Your Wellness Technique'. Under 120 words total. Sound like a caring senior student.`

    const apiKey = process.env.GEMINI_API_KEY
    const url = process.env.GEMINI_API_URL || 'https://api.openai.com/v1/responses'

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    }

    const body = {
      model: process.env.GEMINI_MODEL || 'gpt-4o-mini',
      input: prompt,
      max_tokens: 400,
    }

    const resp = await axios.post(url, body, { headers })

    // Try common response shapes
    let text = ''
    if (resp.data) {
      if (resp.data.output && Array.isArray(resp.data.output) && resp.data.output[0]?.content) {
        const c = resp.data.output[0].content
        if (typeof c === 'string') text = c
        else if (Array.isArray(c)) text = c.map((p) => p.text || '').join('\n')
      } else if (resp.data.choices && resp.data.choices[0]?.message?.content) {
        text = resp.data.choices[0].message.content
      } else if (resp.data.choices && resp.data.choices[0]?.text) {
        text = resp.data.choices[0].text
      }
    }

    text = stripFences(text)
    return text
  } catch (err) {
    throw new Error(err?.response?.data?.error?.message || err.message)
  }
}
