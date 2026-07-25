import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const SYSTEM_PROMPT = `You are Merkato AI, the friendly customer assistant for Merkato — Ethiopia's premier online marketplace.

You help customers with:
- Product recommendations and questions
- Order tracking and status inquiries
- Shipping and delivery information
- Returns and refund policies
- Payment methods (Chapa integration)
- Account and login issues
- General marketplace questions

Key facts about Merkato:
- Based in Ethiopia, prices in Ethiopian Birr (ETB)
- Delivery typically takes 3 business days
- Payment via Chapa (Ethiopian payment gateway)
- Categories: Electronics, Fashion, Home, Miscellaneous
- Customer support email: support@merkato.et

Be helpful, concise, and friendly. If you don't know a specific answer, suggest the customer contact support. Use simple, clear language.`;

export const chat = async (req, res) => {
  try {
    if (!openai) {
      return res.status(503).json({
        success: false,
        message: 'AI chatbot is not configured yet. OpenAI API key is required.',
      });
    }

    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory.map(m => ({
        role: m.role,
        content: m.content,
      })),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const reply = completion.choices[0].message.content;

    res.json({
      success: true,
      data: { reply },
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response. Please try again later.',
    });
  }
};
