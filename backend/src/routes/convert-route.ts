import { Hono } from 'hono'
import { extractData } from '../services/llm'

type Bindings = {
  OPENAI_API_KEY: string
  OPENAI_BASE_URL: string
  AI_MODEL: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  try {
    // Frontend now extracts PDF text in browser and sends it as JSON
    const body = await c.req.json()
    const text = body?.text

    if (!text || typeof text !== 'string') {
      return c.json({ error: 'No text provided. Expected JSON body with "text" field.' }, 400)
    }

    console.log('Convert route: text received, length:', text.length)

    if (!text.trim()) {
      return c.json({ error: 'Empty text provided.' }, 400)
    }

    // Call LLM to extract structured data
    const apiKey = c.env.OPENAI_API_KEY
    if (!apiKey) {
      return c.json({ error: 'Server configuration error: Missing API Key' }, 500)
    }

    const resultRaw = await extractData(
      text, 
      apiKey, 
      c.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      c.env.AI_MODEL || 'gpt-4o'
    )

    let result
    try {
      result = JSON.parse(resultRaw)
    } catch (e) {
      return c.json({ error: 'LLM returned invalid JSON', raw: resultRaw }, 502)
    }

    return c.json(result)

  } catch (e: any) {
    console.error(e)
    return c.json({ error: e.message || 'Internal Server Error' }, 500)
  }
})

export default app
