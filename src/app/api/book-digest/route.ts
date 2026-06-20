import OpenAI from 'openai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const client = new OpenAI({
  apiKey: process.env.QWEN_API_KEY,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
})

export async function POST(request: NextRequest) {
  try {
    const { book } = await request.json()

    if (!book?.title) {
      return NextResponse.json({ error: '书籍信息不完整' }, { status: 400 })
    }

    const response = await client.chat.completions.create({
      model: 'deepseek-v4-flash',
      max_tokens: 4000,
      // @ts-ignore 千问联网搜索扩展参数
      extra_body: {
        enable_search: true,
        search_options: { search_strategy: 'pro' },
      },
      messages: [
        {
          role: 'system',
          content: [
            '你是一位博学的书评人和文学解读者，擅长用简洁生动的语言提炼书籍精华。',
            '任务：为指定书籍生成四部分内容——概述、全部章节概述、精华语句、推荐理由。',
            '写作要求：',
            '- 概述：像讲故事一样，有起承转合，让没读过的人也能感受到全书精髓，控制在1000字以内',
            '- 章节概述：列出该书的 ALL 章节（必须完整覆盖全书所有章节/部分/篇章，不能遗漏），每条100字左右，提炼核心内容',
            '- 精华语句：选取最能代表该书思想或风格的句子，附上简短来源说明',
            '- 推荐理由：说明为什么值得读这本书、可以从中学到什么（200字以内）',
            '- 返回纯 JSON，不要任何 markdown 代码块或其他文字',
          ].join('\n'),
        },
        {
          role: 'user',
          content: [
            `请为以下书籍生成解读内容：`,
            `书名：《${book.title}》`,
            `作者：${book.author}`,
            book.description ? `版本信息：${book.description}` : '',
            '',
            '严格按以下 JSON 格式返回，不要其他内容：',
            '{',
            '  "overview": "书籍概述，1000字以内，像把全书浓缩成一个故事",',
            '  "chapters": [',
            '    {',
            '      "title": "章节名称或部分标题",',
            '      "summary": "该章节/部分的核心内容，100字左右"',
            '    }',
            '  ],',
            '  "quotes": [',
            '    {',
            '      "text": "精华语句原文（如原文是外语，提供中文翻译）",',
            '      "context": "出处说明，如第几章或哪个人物所说，20字以内"',
            '    }',
            '  ],',
            '  "recommendation": "推荐理由：这本书能学到什么，为什么值得读（200字以内）"',
            '}',
          ].filter(Boolean).join('\n'),
        },
      ],
    })

    const text = response.choices[0]?.message?.content ?? ''
    const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()

    try {
      const data = JSON.parse(clean)
      return NextResponse.json(data)
    } catch {
      const match = clean.match(/\{[\s\S]*\}/)
      if (match) {
        const data = JSON.parse(match[0])
        return NextResponse.json(data)
      }
      return NextResponse.json({ error: '内容解析失败，请重试' }, { status: 500 })
    }
  } catch (e: any) {
    console.error('book-digest error:', e)
    return NextResponse.json(
      { error: e.message || '生成失败，请重试' },
      { status: 500 }
    )
  }
}
