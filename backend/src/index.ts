import './polyfill'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import convert from './routes/convert-route'

type Bindings = {
  OPENAI_API_KEY: string
  OPENAI_BASE_URL: string
  AI_MODEL: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/*', cors())

app.get('/', (c) => {
  return c.text('PDF Bank Statement Converter API')
})

app.route('/api/convert', convert)

export default app
