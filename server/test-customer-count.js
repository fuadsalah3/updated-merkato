import mongoose from 'mongoose';
import 'dotenv/config';

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const checkCustomers = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    // Count all users
    const totalUsers = await User.countDocuments();
    console.log(`👥 Total registered users: ${totalUsers}`);

    // Get user details
    const users = await User.find();
    console.log('\n📋 User list:');
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role || 'customer'}`);
    });

    console.log(`\n✅ Happy customers count: ${totalUsers}`);
    console.log(`📊 Display format: "${totalUsers}"`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkCustomers();
