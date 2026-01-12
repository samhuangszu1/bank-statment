import OpenAI from 'openai'

export async function extractData(text: string, apiKey: string, baseUrl: string, model: string = 'gpt-4o') {
  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseUrl,
  })

  // Truncate text if it's absurdly long, though modern models handle 128k context.
  // A bank statement shouldn't exceed that.
  
  try {
    const completion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: "system",
          content: `You are a data extraction engine. Extract bank statement transactions from the text below.
    If there are multiple accounts (different account number / account name / card number), you MUST separate transactions by account.
    Output ONLY valid JSON in the following format:

    {
      "accounts": [
        {
          "account": "<account identifier>",
          "currency": "<currency code like CNY, USD>",
          "transactions": [
            {"date": "YYYY-MM-DD", "description": "text", "amount": 100.00, "balance": 5000.00}
          ]
        }
      ]
    }

    Rules:
    - If amount is debit (expenditure), make it negative.
    - If amount is credit (income), make it positive.
    - Ignore headers/footers/page numbers.
    - If you cannot find an account identifier, use "unknown".
    - Output must be valid JSON only. No markdown formatting.
`
        },
        {
          role: "user",
          content: `TEXT DATA:\n${text}`
        }
      ],
      response_format: { type: "json_object" }
    })

    const content = completion.choices[0].message.content
    return content || '{}'
  } catch (error) {
    console.error('LLM Error:', error)
    throw new Error('Failed to extract data using LLM')
  }
}
