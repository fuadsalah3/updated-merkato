import 'dotenv/config';
import mongoose from 'mongoose';
import { supabase, generateUUID } from '../config/supabase.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const migrationDir = join(__dirname, '../migration-data');

// Import MongoDB models
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Coupon from '../models/Coupon.js';
import Subscriber from '../models/Subscriber.js';

// Create migration directory
if (!existsSync(migrationDir)) {
  mkdirSync(migrationDir, { recursive: true });
}

// ID mapping storage
const idMap = {
  users: {},
  products: {},
  orders: {},
};

console.log('🚀 Starting MongoDB to Supabase migration...\n');

// Step 1: Export MongoDB data
async function exportMongoData() {
  console.log('📤 Step 1: Exporting MongoDB data...\n');
  
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB\n');

    const collections = {
      users: User,
      products: Product,
      orders: Order,
      reviews: Review,
      coupons: Coupon,
      subscribers: Subscriber,
    };

    for (const [name, Model] of Object.entries(collections)) {
      const data = await Model.find().lean();
      const filepath = join(migrationDir, `${name}.json`);
      writeFileSync(filepath, JSON.stringify(data, null, 2));
      console.log(`✓ Exported ${data.length} ${name}`);
    }

    console.log('\n✓ All MongoDB data exported successfully!\n');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ MongoDB export failed:', error.message);
    throw error;
  }
}

// Step 2: Transform and import to Supabase
async function transformAndImport() {
  console.log('📥 Step 2: Transforming and importing to Supabase...\n');

  try {
    // Import Users
    console.log('→ Migrating users...');
    const usersData = JSON.parse(readFileSync(join(migrationDir, 'users.json'), 'utf-8'));
    
    for (const user of usersData) {
      const uuid = generateUUID();
      idMap.users[user._id.toString()] = uuid;

      const { error } = await supabase.from('users').insert({
        id: uuid,
        name: user.name,
        email: user.email,
        password_hash: user.password,
        role: user.role,
        avatar: user.avatar || null,
        provider: user.provider || 'local',
        google_id: user.googleId || null,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      });

      if (error) console.error(`  ⚠ User ${user.email}:`, error.message);
    }
    console.log(`✓ Migrated ${usersData.length} users\n`);

    // Import Products
    console.log('→ Migrating products...');
    const productsData = JSON.parse(readFileSync(join(migrationDir, 'products.json'), 'utf-8'));
    
    for (const product of productsData) {
      const uuid = generateUUID();
      idMap.products[product._id.toString()] = uuid;

      const { error } = await supabase.from('products').insert({
        id: uuid,
        name: product.name,
        price: product.price,
        original_price: product.originalPrice || null,
        category: product.category,
        stock: product.stock,
        rating: product.rating || 0,
        review_count: product.reviewCount || 0,
        badge: product.badge || null,
        description: product.description || '',
        image: product.image,
        images: product.images || [],
        colors: product.colors || ['#a855f7', '#131326'],
        created_by: product.createdBy ? idMap.users[product.createdBy.toString()] : null,
        created_at: product.createdAt,
        updated_at: product.updatedAt,
      });

      if (error) console.error(`  ⚠ Product ${product.name}:`, error.message);
    }
    console.log(`✓ Migrated ${productsData.length} products\n`);

    // Import Orders
    console.log('→ Migrating orders...');
    const ordersData = JSON.parse(readFileSync(join(migrationDir, 'orders.json'), 'utf-8'));
    
    for (const order of ordersData) {
      const orderUuid = generateUUID();
      idMap.orders[order._id.toString()] = orderUuid;

      // Insert order
      const { error: orderError } = await supabase.from('orders').insert({
        id: orderUuid,
        order_id: order.orderId,
        customer: order.customer,
        total: order.total,
        status: order.status,
        payment_method: order.paymentMethod || 'Chapa',
        payment_status: order.paymentStatus || 'pending',
        transaction_ref: order.transactionRef || null,
        checkout_url: order.checkoutUrl || null,
        paid_at: order.paidAt || null,
        coupon_code: order.couponCode || null,
        discount: order.discount || 0,
        user_id: order.user ? idMap.users[order.user.toString()] : null,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
      });

      if (orderError) {
        console.error(`  ⚠ Order ${order.orderId}:`, orderError.message);
        continue;
      }

      // Insert order items
      if (order.items && order.items.length > 0) {
        const orderItems = order.items.map(item => ({
          id: generateUUID(),
          order_id: orderUuid,
          product_id: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image || null,
          created_at: order.createdAt,
        }));

        const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
        if (itemsError) console.error(`  ⚠ Order items for ${order.orderId}:`, itemsError.message);
      }
    }
    console.log(`✓ Migrated ${ordersData.length} orders\n`);

    // Import Reviews
    console.log('→ Migrating reviews...');
    const reviewsData = JSON.parse(readFileSync(join(migrationDir, 'reviews.json'), 'utf-8'));
    
    for (const review of reviewsData) {
      const { error } = await supabase.from('reviews').insert({
        id: generateUUID(),
        product_id: idMap.products[review.product.toString()],
        user_id: idMap.users[review.user.toString()],
        rating: review.rating,
        comment: review.comment,
        images: review.images || [],
        helpful: review.helpful || 0,
        verified: review.verified || false,
        created_at: review.createdAt,
        updated_at: review.updatedAt,
      });

      if (error) console.error(`  ⚠ Review:`, error.message);
    }
    console.log(`✓ Migrated ${reviewsData.length} reviews\n`);

    // Import Coupons
    console.log('→ Migrating coupons...');
    const couponsData = JSON.parse(readFileSync(join(migrationDir, 'coupons.json'), 'utf-8'));
    
    for (const coupon of couponsData) {
      const { error } = await supabase.from('coupons').insert({
        id: generateUUID(),
        code: coupon.code,
        description: coupon.description || '',
        discount_type: coupon.discountType,
        discount_value: coupon.discountValue,
        min_purchase: coupon.minPurchase || 0,
        max_discount: coupon.maxDiscount || null,
        expiry_date: coupon.expiryDate,
        usage_limit: coupon.usageLimit || null,
        used_count: coupon.usedCount || 0,
        is_active: coupon.isActive !== false,
        applicable_categories: coupon.applicableCategories || [],
        created_by: coupon.createdBy ? idMap.users[coupon.createdBy.toString()] : null,
        created_at: coupon.createdAt,
        updated_at: coupon.updatedAt,
      });

      if (error) console.error(`  ⚠ Coupon ${coupon.code}:`, error.message);
    }
    console.log(`✓ Migrated ${couponsData.length} coupons\n`);

    // Import Subscribers
    console.log('→ Migrating subscribers...');
    const subscribersData = JSON.parse(readFileSync(join(migrationDir, 'subscribers.json'), 'utf-8'));
    
    for (const subscriber of subscribersData) {
      const { error } = await supabase.from('subscribers').insert({
        id: generateUUID(),
        email: subscriber.email,
        created_at: subscriber.createdAt,
        updated_at: subscriber.updatedAt,
      });

      if (error && !error.message.includes('duplicate')) {
        console.error(`  ⚠ Subscriber ${subscriber.email}:`, error.message);
      }
    }
    console.log(`✓ Migrated ${subscribersData.length} subscribers\n`);

    // Save ID mapping for reference
    writeFileSync(join(migrationDir, 'id-mapping.json'), JSON.stringify(idMap, null, 2));
    console.log('✓ ID mapping saved\n');

  } catch (error) {
    console.error('❌ Import failed:', error.message);
    throw error;
  }
}

// Step 3: Verify data integrity
async function verifyMigration() {
  console.log('🔍 Step 3: Verifying migration...\n');

  const tables = ['users', 'products', 'orders', 'order_items', 'reviews', 'coupons', 'subscribers'];
  
  for (const table of tables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ ${table}: ${error.message}`);
    } else {
      console.log(`✓ ${table}: ${count} records`);
    }
  }

  console.log('\n✅ Migration verification complete!\n');
}

// Main execution
async function migrate() {
  try {
    await exportMongoData();
    await transformAndImport();
    await verifyMigration();

    console.log('🎉 Migration completed successfully!\n');
    console.log('📝 Next steps:');
    console.log('1. Test your application thoroughly');
    console.log('2. Once confirmed working, you can remove MongoDB connection');
    console.log('3. Delete the models/ directory');
    console.log('4. Uninstall mongoose: npm uninstall mongoose\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n🔧 You may need to manually clean up Supabase tables before retrying');
    process.exit(1);
  }
}

migrate();
