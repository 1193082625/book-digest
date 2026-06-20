import OpenAI from 'openai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const client = new OpenAI({
  apiKey: process.env.QWEN_API_KEY,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
})

export async function POST(request: NextRequest) {
  try {
    const { bookName, authorName } = await request.json()

    if (!bookName?.trim()) {
      return NextResponse.json({ error: '书名不能为空' }, { status: 400 })
    }

    const query = authorName?.trim()
      ? `书名《${bookName}》 作者：${authorName}`
      : `书名《${bookName}》`

    const response = await client.chat.completions.create({
      model: 'deepseek-v4-flash',
      max_tokens: 1500,
      // @ts-ignore 千问联网搜索扩展参数
      extra_body: {
        enable_search: true,
        search_options: { search_strategy: 'pro' },
      },
      messages: [
        {
          role: 'system',
          content: [
            '你是一个专业的书籍检索助手。',
            '任务：根据用户提供的书名（和可选的作者名），找出所有匹配的书籍。',
            '注意：',
            '- 同一书名如果有不同作者或不同语言版本，分别列出',
            '- 如果是系列书籍，只列出该具体书名对应的书',
            '- 返回纯 JSON，不要任何 markdown 代码块、注释或其他文字',
          ].join('\n'),
        },
        {
          role: 'user',
          content: [
            `请搜索并列出所有匹配"${query}"的书籍。`,
            '',
            '严格按以下 JSON 格式返回，不要其他内容：',
            '{',
            '  "books": [',
            '    {',
            '      "id": "唯一标识（如 author-title-year）",',
            '      "title": "书名",',
            '      "author": "作者全名",',
            '      "description": "简短描述：出版年、出版社、类型、国家等关键信息，30字以内",',
            '      "language": "中文 / 英文 / 其他"',
            '    }',
            '  ]',
            '}',
          ].join('\n'),
        },
      ],
    })

    const text = response.choices[0]?.message?.content ?? ''
    const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()

    try {
      const data = JSON.parse(clean)
      return NextResponse.json(data)
    } catch {
      // 如果 JSON 解析失败，尝试提取 JSON 部分
      const match = clean.match(/\{[\s\S]*\}/)
      if (match) {
        const data = JSON.parse(match[0])
        return NextResponse.json(data)
      }
      return NextResponse.json({ books: [] })
    }
  } catch (e: any) {
    console.error('search-books error:', e)
    return NextResponse.json(
      { error: e.message || '搜索失败' },
      { status: 500 }
    )
  }
}
