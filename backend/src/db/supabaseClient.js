import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_KEY

let supabase = null

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey)
} else {
  console.warn('SUPABASE_URL or SUPABASE_SERVICE_KEY not set — exporting stub supabase client')

  // Minimal stub to avoid crashing; methods return errors so routes can respond gracefully.
  supabase = {
    auth: {
      async getUser() {
        return { data: { user: null }, error: new Error('Supabase not configured') }
      },
    },
    from() {
      return {
        select: async () => ({ data: null, error: new Error('Supabase not configured') }),
        insert: async () => ({ data: null, error: new Error('Supabase not configured') }),
        update: async () => ({ data: null, error: new Error('Supabase not configured') }),
        upsert: async () => ({ data: null, error: new Error('Supabase not configured') }),
        eq: () => ({ select: async () => ({ data: null, error: new Error('Supabase not configured') }) }),
        order: () => ({ limit: async () => ({ data: null, error: new Error('Supabase not configured') }) }),
        single: async () => ({ data: null, error: new Error('Supabase not configured') }),
        gte: () => ({ order: async () => ({ data: null, error: new Error('Supabase not configured') }) }),
      }
    },
  }
}

export default supabase
