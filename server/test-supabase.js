import 'dotenv/config';
import { supabase } from './config/supabase.js';

async function testConnection() {
  console.log('🔍 Testing Supabase connection...\n');
  
  try {
    // Test connection by querying each table
    const tables = ['users', 'products', 'orders', 'order_items', 'reviews', 'coupons', 'subscribers'];
    
    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ ${table}: ${error.message}`);
      } else {
        console.log(`✅ ${table}: Connected (${count} records)`);
      }
    }
    
    console.log('\n✓ Supabase connection test complete!');
    console.log('\n📝 Next steps:');
    console.log('1. If you see errors, run the SQL schema in Supabase dashboard');
    console.log('2. Go to: https://supabase.com/dashboard/project/ylbfsroncsyrsryhlcls/sql');
    console.log('3. Copy and paste the contents of config/database.sql');
    console.log('4. Run the script');
    console.log('5. Run this test again: node test-supabase.js');
    
  } catch (error) {
    console.error('❌ Supabase connection failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('- Check your .env file has SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    console.error('- Verify the credentials are correct');
    console.error('- Make sure you have internet connection');
  }
}

testConnection();
