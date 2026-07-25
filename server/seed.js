import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { supabase, generateUUID } from './config/supabase.js';

const ADMIN_EMAIL = 'admin@merkato.com';
const ADMIN_PASSWORD = 'admin123';

const seedAdmin = async () => {
  try {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', ADMIN_EMAIL)
      .single();

    if (existing) {
      console.log('Admin user already exists, skipping seed');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, salt);

    const { error } = await supabase
      .from('users')
      .insert({
        id: generateUUID(),
        name: 'Admin',
        email: ADMIN_EMAIL,
        password_hash: passwordHash,
        role: 'admin',
      });

    if (error) throw error;

    console.log('Admin user created successfully');
    console.log(`  Email: ${ADMIN_EMAIL}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedAdmin();
