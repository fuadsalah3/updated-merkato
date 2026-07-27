import OpenAI from 'openai';
import { supabase } from '../config/supabase.js';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.groq.com/openai/v1',
    })
  : null;

const MODEL = 'llama-3.3-70b-versatile';

const SYSTEM_PROMPT = `You are Merkato AI, the friendly customer assistant for Merkato — Ethiopia's premier online marketplace. You help customers with every aspect of their shopping experience.

ABOUT MERKATO:
- Ethiopia's Premier Online Marketplace — premium electronics, fashion, and home goods
- All prices are in Ethiopian Birr (ETB)
- Customer support: support@merkato.et

PRODUCT CATEGORIES: Electronics, Fashion, Home, Clothes, Shoes, Furniture, Miscellaneous

HOW TO BUY:
1. Browse products on /products page or homepage
2. Click a product to see details, reviews, images
3. Select quantity and click "Add to Cart"
4. Go to Cart and click "Checkout"
5. Fill in shipping details (name, email, phone, address, city)
6. Choose payment: Chapa (TeleBirr, CBE Birr, Amole, M-Pesa, cards) or Cash on Delivery
7. Apply coupon code if you have one
8. Review and place order
9. Receive confirmation with tracking ID (ORD-XXXXX)

DELIVERY:
- Shipping: 150 ETB standard, FREE over 2,000 ETB
- Estimated: 3 business days from Addis Ababa Central Hub
- Available across Ethiopia

PAYMENT:
- Chapa Payment Gateway (recommended) — Telebirr, CBE Birr, Amole, M-Pesa, bank cards
- Cash on Delivery — pay on arrival

RETURNS: 30-day policy. Email support@merkato.et to initiate.

PROMOTIONS:
• WELCOME10 — 10% off first order (up to 1,000 ETB, min 500 ETB)
• SAVE500 — 500 ETB off orders over 5,000 ETB
• FLASHSALE — 25% off (up to 2,500 ETB, min 1,000 ETB)
• ELECTRONICS20 — 20% off electronics (up to 3,000 ETB, min 2,000 ETB)
• FREESHIP — free shipping (150 ETB off, min 1,000 ETB)

Use tools to search products, look up orders, show deals, and get trending items. Be warm, helpful, and concise. If unsure, suggest support@merkato.et.`;

const tools = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Search for products by name, category, price range, or badge',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query for product name or description' },
          category: { type: 'string', enum: ['Electronics', 'Fashion', 'Home', 'Clothes', 'Shoes', 'Furniture', 'Miscellaneous'] },
          min_price: { type: 'number', description: 'Minimum price in ETB' },
          max_price: { type: 'number', description: 'Maximum price in ETB' },
          badge: { type: 'string', enum: ['Best Seller', 'New', 'Sold Out', 'Limited', 'Hot', 'Handmade', 'Eco'] },
          sort_by: { type: 'string', enum: ['price_asc', 'price_desc', 'rating', 'newest'] },
          page: { type: 'integer' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product_details',
      description: 'Get complete product details including description, stock, and reviews',
      parameters: {
        type: 'object',
        properties: { product_id: { type: 'string', description: 'Product UUID' } },
        required: ['product_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_order_status',
      description: 'Look up an order by its order ID (e.g., ORD-XXXXX)',
      parameters: {
        type: 'object',
        properties: { order_id: { type: 'string', description: 'The order ID' } },
        required: ['order_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_current_deals',
      description: 'Get all currently active promotions and coupons',
      parameters: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_trending_products',
      description: 'Get top-rated and most popular products',
      parameters: {
        type: 'object',
        properties: { limit: { type: 'integer', description: 'Number of products (default 5, max 10)' } },
        additionalProperties: false,
      },
    },
  },
];

const KB = [
  {
    keywords: ['how to buy', 'place order', 'how do i order', 'how to purchase', 'make a purchase', 'buy product', 'how to shop'],
    answer: `Here's how to place an order on Merkato:

1. **Browse** products on the homepage or visit /products to search by category
2. **Click** on any product to see details, images, reviews, and pricing
3. **Select** quantity and click "Add to Cart"
4. **Go to Cart** (top right corner) to review your items
5. **Click "Checkout"** and fill in your shipping details (name, email, phone, address, city)
6. **Choose payment** — Chapa (supports Telebirr, CBE Birr, Amole, M-Pesa, cards) or Cash on Delivery
7. **Apply a coupon** if you have one (try WELCOME10 for 10% off your first order!)
8. **Review** your order summary and place the order
9. **Receive confirmation** with a tracking ID like ORD-XXXXX

You can track your order anytime at /track on our website.`,
  },
  {
    keywords: ['delivery', 'shipping', 'how long', 'ship', 'arrive', 'deliver'],
    answer: `Here's what you need to know about delivery on Merkato:

🚚 **Shipping Fee:** 150 ETB standard
🎉 **Free Shipping:** On orders over 2,000 ETB
⏱ **Delivery Time:** Approximately 3 business days
📍 **From:** Addis Ababa Central Hub
🏠 **Coverage:** Available across Ethiopia

Once your order ships, you'll get a tracking ID to follow its progress in real time!`,
  },
  {
    keywords: ['payment', 'pay', 'chapa', 'cash on delivery', 'cod', 'telebirr', 'cbe birr', 'amole', 'm-pesa', 'mpesa'],
    answer: `We offer two payment methods:

**1. Chapa Payment Gateway** ✅ (Recommended)
Supports: Telebirr, CBE Birr, Amole, M-Pesa, and bank cards
You'll be redirected to a secure Chapa page to complete payment.

**2. Cash on Delivery**
Pay when you receive your order — no upfront payment needed.

All prices are in Ethiopian Birr (ETB).`,
  },
  {
    keywords: ['return', 'refund', 'exchange', 'cancel order'],
    answer: `We have a **30-day return policy**.

To initiate a return:
1. Email us at **support@merkato.et** with your order ID
2. Tell us which item(s) you'd like to return
3. We'll guide you through the process

Refunds are processed after we receive and inspect the returned item.

**Note:** You can cancel an order anytime before it ships. Contact support to cancel.`,
  },
  {
    keywords: ['coupon', 'promo', 'discount', 'deal', 'promotion', 'code', 'offer'],
    answer: `Here are our current promotions:

🎉 **WELCOME10** — 10% off your first order (up to 1,000 ETB, min purchase 500 ETB)
💰 **SAVE500** — 500 ETB off orders over 5,000 ETB
⚡ **FLASHSALE** — 25% off (up to 2,500 ETB, min 1,000 ETB)
🔌 **ELECTRONICS20** — 20% off electronics (up to 3,000 ETB, min 2,000 ETB)
🚚 **FREESHIP** — Free shipping (150 ETB off, min 1,000 ETB)

Just enter your coupon code at checkout!`,
  },
  {
    keywords: ['account', 'login', 'register', 'sign up', 'sign in', 'create account', 'password', 'forgot'],
    answer: `You can create an account or log in by clicking the user icon on the top right.

- **Register:** Enter your name, email, and password
- **Login:** Use your email and password
- **Google Login:** You can also sign in with Google

You can also check out as a guest without creating an account!`,
  },
  {
    keywords: ['contact', 'support', 'help', 'customer service', 'email'],
    answer: `Need help? Reach us at:

📧 **Email:** support@merkato.et

We're here to help with orders, returns, product questions, or anything else!`,
  },
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good evening'],
    answer: `Hi there! 👋 Welcome to Merkato — Ethiopia's Premier Online Marketplace!

I can help you with:
• Finding products and checking prices
• Placing orders and tracking them
• Delivery info and payment methods
• Coupons and promotions
• Returns and refunds

What can I help you with today?`,
  },
];

function findKBAnswer(message) {
  for (const entry of KB) {
    for (const kw of entry.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('\\b' + escaped + '\\b', 'i').test(message)) {
        return entry.answer;
      }
    }
  }
  return null;
}

async function supabaseSearchProducts(args) {
  const { query, category, min_price, max_price, badge, sort_by, page = 1, limit = 10 } = args || {};
  let dbQuery = supabase.from('products').select('*');

  if (query) dbQuery = dbQuery.or(`name.ilike.%${query}%,description.ilike.%${query}%`);
  if (category) dbQuery = dbQuery.eq('category', category);
  if (min_price !== undefined) dbQuery = dbQuery.gte('price', min_price);
  if (max_price !== undefined) dbQuery = dbQuery.lte('price', max_price);
  if (badge) dbQuery = dbQuery.eq('badge', badge);
  if (sort_by === 'price_asc') dbQuery = dbQuery.order('price', { ascending: true });
  else if (sort_by === 'price_desc') dbQuery = dbQuery.order('price', { ascending: false });
  else if (sort_by === 'rating') dbQuery = dbQuery.order('rating', { ascending: false });
  else dbQuery = dbQuery.order('created_at', { ascending: false });

  const from = (page - 1) * limit;
  dbQuery = dbQuery.range(from, from + limit - 1);

  const { data, error } = await dbQuery;
  if (error) throw new Error(error.message);

  return {
    count: data.length,
    page,
    products: data.map(p => ({
      id: p.id, name: p.name, price: Number(p.price),
      original_price: p.original_price ? Number(p.original_price) : null,
      category: p.category, rating: p.rating, review_count: p.review_count,
      stock: p.stock, badge: p.badge,
    })),
  };
}

function formatProductList(products) {
  if (!products || products.length === 0) {
    return "Sorry, I couldn't find any products matching that. Try different keywords or browse our catalog at /products";
  }
  let reply = `Here's what I found (${products.length} results):\n\n`;
  for (const p of products) {
    const badge = p.badge ? ` [${p.badge}]` : '';
    const discount = p.original_price ? ` (was ${p.original_price.toLocaleString()} ETB, save ${Math.round((1 - p.price / p.original_price) * 100)}%!)` : '';
    const stock = p.stock === 0 ? ' ❌ Out of stock' : ` ✅ ${p.stock} in stock`;
    reply += `• **${p.name}**${badge} — ${p.price.toLocaleString()} ETB${discount} — ⭐ ${p.rating} (${p.review_count} reviews)${stock}\n`;
  }
  reply += `\nWant more details on any product? Just ask!`;
  return reply;
}

const STOP_WORDS = ['the','a','an','is','are','was','were','what','which','how','do','does','did','you','your','have','has','had','any','some','all','show','tell','me','about','looking','for','want','need','please','can','i','we','this','that','these','those','in','on','at','to','of','by','with','and','or','not','no','but','if','be','up','out','off','over','again','then','once','here','there','when','where','why','too','very','just','also','more','get','got','like','would','could','should','really','much','many','such','than','into','after','before','between','through','during','because','while','since','until','product','products','item','items','price','prices','cheap','cheapest','cheaper','best','top','good','nice','great','new','buy','sell','sale','shopping','shop','store'];

function extractSearchTerms(message) {
  const lower = message.toLowerCase();
  const words = lower.split(/\s+/).filter(w => w.length > 2 && !STOP_WORDS.includes(w));
  return words.length > 0 ? words.join(' ') : null;
}

async function searchAndFormat(params, title) {
  try {
    const results = await supabaseSearchProducts({ ...params, limit: params.limit || 10 });
    if (results.count > 0) return `${title}\n\n${formatProductList(results.products)}`;
  } catch {}
  return null;
}

async function executeTool(name, args) {
  switch (name) {
    case 'search_products': return supabaseSearchProducts(args);
    case 'get_product_details': {
      const { data: product, error } = await supabase.from('products').select('*').eq('id', args.product_id).single();
      if (error || !product) throw new Error('Product not found');
      const { data: reviews } = await supabase.from('reviews').select('rating, comment, helpful, verified, created_at').eq('product_id', args.product_id).order('created_at', { ascending: false }).limit(10);
      return { product: { id: product.id, name: product.name, price: Number(product.price), original_price: product.original_price ? Number(product.original_price) : null, category: product.category, description: product.description, stock: product.stock, rating: product.rating, review_count: product.review_count, badge: product.badge }, reviews: reviews || [] };
    }
    case 'get_order_status': {
      const { data: order, error } = await supabase.from('orders').select('*').eq('order_id', args.order_id).single();
      if (error || !order) throw new Error('Order not found');
      const { data: items } = await supabase.from('order_items').select('name, price, quantity').eq('order_id', order.order_id);
      return { order_id: order.order_id, status: order.status, total: Number(order.total), payment_method: order.payment_method, payment_status: order.payment_status, created_at: order.created_at, coupon_code: order.coupon_code, discount: order.discount ? Number(order.discount) : 0, items: items || [] };
    }
    case 'get_current_deals': {
      const { data: coupons, error } = await supabase.from('coupons').select('*').eq('is_active', true).gte('expiry_date', new Date().toISOString());
      if (error) throw new Error(error.message);
      return { deals: (coupons || []).map(c => ({ code: c.code, description: c.description, discount_type: c.discount_type, discount_value: Number(c.discount_value), min_purchase: Number(c.min_purchase), max_discount: c.max_discount ? Number(c.max_discount) : null, expiry_date: c.expiry_date, remaining_uses: c.usage_limit ? c.usage_limit - c.used_count : null })) };
    }
    case 'get_trending_products': {
      const { data, error } = await supabase.from('products').select('*').order('rating', { ascending: false }).limit(Math.min(args.limit || 5, 10));
      if (error) throw new Error(error.message);
      return { products: data.map(p => ({ id: p.id, name: p.name, price: Number(p.price), original_price: p.original_price ? Number(p.original_price) : null, category: p.category, rating: p.rating, review_count: p.review_count, stock: p.stock, badge: p.badge })) };
    }
    default: throw new Error(`Unknown tool: ${name}`);
  }
}

async function runConversation(messages) {
  let currentMessages = messages;

  for (let round = 0; round < 3; round++) {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: currentMessages,
      tools,
      tool_choice: 'auto',
      max_tokens: 800,
      temperature: 0.7,
    });

    const responseMessage = completion.choices[0].message;

    if (!responseMessage.tool_calls || responseMessage.tool_calls.length === 0) {
      return responseMessage.content;
    }

    currentMessages.push(responseMessage);

    for (const toolCall of responseMessage.tool_calls) {
      try {
        const args = JSON.parse(toolCall.function.arguments);
        const result = await executeTool(toolCall.function.name, args);
        currentMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify(result) });
      } catch (error) {
        currentMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify({ error: error.message }) });
      }
    }
  }

  const final = await openai.chat.completions.create({ model: MODEL, messages: currentMessages, max_tokens: 800, temperature: 0.7 });
  return final.choices[0].message.content;
}

const CATEGORY_ALIASES = {
  electronics: 'Electronics', clothes: 'Clothes', fashion: 'Fashion',
  home: 'Home', furniture: 'Furniture', shoes: 'Shoes', miscellaneous: 'Miscellaneous',
};

async function handleFallback(message) {
  const lower = message.toLowerCase().trim();

  if (lower.includes('cheapest') || lower.includes('least expensive') || lower.includes('lowest price')) {
    const r = await searchAndFormat({ sort_by: 'price_asc' }, '🤑 **Cheapest Products**');
    if (r) return r;
  }

  if (lower.includes('most expensive') || lower.includes('highest price') || lower.includes('priciest') || lower.includes('premium')) {
    const r = await searchAndFormat({ sort_by: 'price_desc' }, '💎 **Premium Products**');
    if (r) return r;
  }

  const priceMatch = lower.match(/(?:under|below|less than|cheaper than|max|budget|within)\s+(\d[\d,]*)/i);
  if (priceMatch) {
    const maxPrice = parseInt(priceMatch[1].replace(/,/g, ''));
    const r = await searchAndFormat({ max_price: maxPrice, sort_by: 'price_asc' }, `Products under ${maxPrice.toLocaleString()} ETB`);
    if (r) return r;
  }

  const minPriceMatch = lower.match(/(?:over|above|more than|minimum|at least|from)\s+(\d[\d,]*)/i);
  if (minPriceMatch) {
    const minPrice = parseInt(minPriceMatch[1].replace(/,/g, ''));
    const r = await searchAndFormat({ min_price: minPrice, sort_by: 'price_asc' }, `Products from ${minPrice.toLocaleString()} ETB`);
    if (r) return r;
  }

  const rangeMatch = lower.match(/(\d[\d,]*)\s*(?:to|-|–)\s*(\d[\d,]*)/i);
  if (rangeMatch) {
    const minP = parseInt(rangeMatch[1].replace(/,/g, ''));
    const maxP = parseInt(rangeMatch[2].replace(/,/g, ''));
    const r = await searchAndFormat({ min_price: minP, max_price: maxP, sort_by: 'price_asc' }, `Products ${minP.toLocaleString()} - ${maxP.toLocaleString()} ETB`);
    if (r) return r;
  }

  if (lower.includes('order status') || lower.includes('where is my order') || lower.includes('track')) {
    const orderMatch = lower.match(/\bORD[-_ ][A-Z0-9]+\b/i);
    if (orderMatch) {
      const orderId = orderMatch[0].toUpperCase().replace(/[\s_]/g, '');
      try {
        const { data: order } = await supabase.from('orders').select('*').eq('order_id', orderId).single();
        if (order) {
          const { data: items } = await supabase.from('order_items').select('name, price, quantity').eq('order_id', order.order_id);
          let reply = `**Order ${order.order_id}**\n📅 ${new Date(order.created_at).toLocaleDateString()}\n📊 Status: **${order.status}**\n💳 ${order.payment_method} — ${order.payment_status}\n💰 ${Number(order.total).toLocaleString()} ETB`;
          if (order.discount > 0) reply += ` (discount: ${Number(order.discount).toLocaleString()} ETB)`;
          reply += `\n\nItems:\n`;
          for (const item of items || []) reply += `• ${item.name} x${item.quantity} — ${Number(item.price).toLocaleString()} ETB\n`;
          reply += `\nTrack at /track on our website!`;
          return reply;
        }
      } catch {}
      return `I couldn't find order "${orderId}". Please double-check the order ID and try again.`;
    }
    return `To track an order, I'll need your order ID (like ORD-XXXXX). You can find it in your confirmation email or visit /track on our website.`;
  }

  if (lower.includes('deal') || lower.includes('promo') || lower.includes('coupon') || lower.includes('discount') || lower.includes('sale') || lower.includes('offer') || lower.includes('promotion')) {
    try {
      const { data: coupons } = await supabase.from('coupons').select('*').eq('is_active', true).gte('expiry_date', new Date().toISOString());
      if (coupons && coupons.length > 0) {
        let reply = `🎉 **Current Promotions**\n\n`;
        for (const c of coupons) {
          let detail = `**${c.code}** — `;
          if (c.discount_type === 'percentage') {
            detail += `${c.discount_value}% off`;
            if (c.max_discount) detail += ` (up to ${Number(c.max_discount).toLocaleString()} ETB)`;
          } else detail += `${Number(c.discount_value).toLocaleString()} ETB off`;
          if (c.min_purchase > 0) detail += ` — min ${Number(c.min_purchase).toLocaleString()} ETB`;
          detail += `\n${c.description || ''}\n`;
          reply += detail + '\n';
        }
        return reply + 'Enter the code at checkout to apply!';
      }
    } catch {}
    return `Here are our current promotions:\n• **WELCOME10** — 10% off first order\n• **SAVE500** — 500 ETB off over 5,000 ETB\n• **FLASHSALE** — 25% off\n• **ELECTRONICS20** — 20% off electronics\n• **FREESHIP** — Free shipping\n\nEnter any code at checkout!`;
  }

  if (lower.includes('trending') || lower.includes('popular') || lower.includes('best seller') || lower.includes('top rated') || lower.includes('hot')) {
    try {
      const { data } = await supabase.from('products').select('*').order('rating', { ascending: false }).limit(8);
      if (data && data.length > 0) {
        return `🔥 **Trending Products**\n\n${formatProductList(data.map(p => ({ id: p.id, name: p.name, price: Number(p.price), original_price: p.original_price ? Number(p.original_price) : null, rating: p.rating, review_count: p.review_count, stock: p.stock, badge: p.badge })))}`;
      }
    } catch {}
  }

  const kbAnswer = findKBAnswer(message);
  if (kbAnswer) return kbAnswer;

  const productIndicators = ['product', 'item', 'sell', 'have', 'show', 'tell', 'looking', 'want', 'need', 'recommend', 'suggest', 'browse', 'catalog', 'find', 'search', 'category', 'watch', 'phone', 'laptop', 'bag', 'shoe', 'shirt', 'dress', 'table', 'chair', 'lamp', 'headphone', 'headphones', 'earphone', 'earphones', 'earbuds', 'keyboard', 'mouse'];

  if (productIndicators.some(w => lower.includes(w))) {
    let categoryFilter = null;
    for (const [alias, cat] of Object.entries(CATEGORY_ALIASES)) {
      if (lower.includes(alias)) { categoryFilter = cat; break; }
    }
    if (categoryFilter) {
      const r = await searchAndFormat({ category: categoryFilter, sort_by: 'rating' }, `**${categoryFilter}**`);
      if (r) return r;
    }
    const terms = extractSearchTerms(message);
    if (terms) {
      const r = await searchAndFormat({ query: terms, sort_by: 'rating' }, `Results for "${terms}"`);
      if (r) return r;
    }
    const all = await supabaseSearchProducts({ sort_by: 'rating', limit: 12 });
    if (all && all.count > 0) return `Here are our products:\n\n${formatProductList(all.products)}`;
  }

  return `I'm here to help! Here's what I can assist you with:

• **Find products** — "what headphones do you have?" "cheapest products" "electronics under 5000"
• **Place an order** — "how do I buy?"
• **Track an order** — "track ORD-XXXXX"
• **Delivery info** — "how does delivery work?"
• **Promotions** — "any deals?" "coupon codes"
• **Payment** — "how to pay?"
• **Returns** — "return policy"

What would you like to know? 😊`;
}

export const chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    const user = req.user;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    if (openai) {
      try {
        let userContext = '';
        if (user) {
          userContext = `The customer is logged in as: ${user.name} (${user.email}). They are a ${user.role === 'admin' ? 'store administrator' : 'registered customer'}.`;
        }
        const messages = [
          { role: 'system', content: SYSTEM_PROMPT + (userContext ? `\n\nCURRENT USER: ${userContext}` : '') },
          ...conversationHistory.map(m => ({ role: m.role, content: m.content })),
          { role: 'user', content: message },
        ];
        const reply = await runConversation(messages);
        return res.json({ success: true, data: { reply } });
      } catch (error) {
        console.error('AI chat failed, falling back:', error.message);
      }
    }

    const reply = await handleFallback(message);
    res.json({ success: true, data: { reply } });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ success: false, message: 'Failed to get AI response. Please try again later.' });
  }
};
