import 'dotenv/config';
import { supabase, generateUUID } from './config/supabase.js';

const products = [
  {
    name: "Aurora Wireless Headphones",
    price: 4200,
    original_price: 5500,
    category: "Electronics",
    stock: 18,
    rating: 4.8,
    review_count: 342,
    badge: "Best Seller",
    description: "Studio-grade 40mm drivers, 60h battery, adaptive noise cancellation. Crafted from recycled aluminum and vegan leather.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    colors: ["#131326", "#a855f7", "#22d3ee"],
  },
  {
    name: "Nova Smart Watch Series X",
    price: 7800,
    original_price: 9200,
    category: "Electronics",
    stock: 12,
    rating: 4.9,
    review_count: 128,
    badge: "New",
    description: "AMOLED always-on display, ECG, blood-oxygen, 7-day battery, titanium chassis. Your health, beautifully tracked.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    colors: ["#131326", "#a855f7", "#fbbf24"],
  },
  {
    name: "Lumen Desk Lamp Pro",
    price: 1900,
    original_price: 2400,
    category: "Home",
    stock: 32,
    rating: 4.7,
    review_count: 89,
    badge: "Eco",
    description: "Adaptive circadian lighting, touch + voice control, 25,000-hour LED. Designed by artisans in Stockholm.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
    colors: ["#ffffff", "#131326", "#f59e0b"],
  },
  {
    name: "Atlas Leather Backpack",
    price: 3500,
    original_price: 4500,
    category: "Fashion",
    stock: 0,
    rating: 4.6,
    review_count: 56,
    badge: "Sold Out",
    description: "Full-grain Ethiopian leather, hand-stitched, padded laptop sleeve to 16\". Lifetime craftsmanship guarantee.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    colors: ["#5a3a1f", "#131326", "#7e22ce"],
  },
  {
    name: "Echo Smart Home Hub",
    price: 6200,
    original_price: 7500,
    category: "Electronics",
    stock: 9,
    rating: 4.5,
    review_count: 210,
    badge: "Limited",
    description: "Matter & Thread compatible, edge-AI voice, 360 room-aware audio. The brain of your connected home.",
    image: "https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=800&q=80",
    colors: ["#ffffff", "#131326"],
  },
  {
    name: "Stride Runner Pro",
    price: 2800,
    original_price: 3400,
    category: "Shoes",
    stock: 24,
    rating: 4.7,
    review_count: 178,
    badge: "Hot",
    description: "Carbon-plated midsole, recycled mesh upper, responsive foam. Built for marathoners, loved by walkers.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
    colors: ["#ec4899", "#06b6d4", "#131326"],
  },
  {
    name: "Solace Ceramic Pour-Over",
    price: 850,
    original_price: 1100,
    category: "Home",
    stock: 40,
    rating: 4.9,
    review_count: 412,
    badge: "Best Seller",
    description: "Hand-thrown porcelain cone, double-walled borosilicate server. Caf\u00e9-quality extraction at home.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
    colors: ["#f4f4fb", "#131326"],
  },
  {
    name: "Orbit Mechanical Keyboard",
    price: 5400,
    original_price: 6800,
    category: "Electronics",
    stock: 15,
    rating: 4.8,
    review_count: 95,
    badge: "New",
    description: "75% layout, hot-swap switches, gasket mount, RGB per-key. Brushed aluminum case, PBT keycaps.",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
    colors: ["#131326", "#a855f7", "#f59e0b"],
  },
  {
    name: "Vermilion Silk Scarf",
    price: 1200,
    original_price: 1500,
    category: "Fashion",
    stock: 22,
    rating: 4.6,
    review_count: 34,
    badge: "Handmade",
    description: "100% mulberry silk, hand-rolled hem, naturally dyed. A wearable piece of art, made in Addis Ababa.",
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80",
    colors: ["#e11d48", "#f59e0b", "#06b6d4"],
  },
  {
    name: "Heritage Coffee Tote",
    price: 750,
    original_price: 950,
    category: "Fashion",
    stock: 60,
    rating: 4.8,
    review_count: 73,
    badge: "Handmade",
    description: "Hand-woven Ethiopian cotton, leather handles, internal pocket. Carries your day, ethically made.",
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&q=80",
    colors: ["#d97706", "#7e22ce", "#131326"],
  },
];

const seed = async () => {
  try {
    const { data: existing, error: countError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true });

    if (countError) throw countError;

    console.log(`Found ${existing || 0} existing products`);

    const rows = products.map(p => ({
      ...p,
      id: generateUUID(),
    }));

    const { data, error } = await supabase
      .from('products')
      .insert(rows)
      .select();

    if (error) throw error;

    console.log(`Successfully seeded ${data.length} products`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
