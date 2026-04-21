import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

connectDB();

const seedAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });

    if (adminExists) {
      console.log('✓ Admin user already exists');
      process.exit(0);
    }

    // Create admin user - password will be hashed by User model's pre-save hook
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@examhub.com',
      password: 'admin@123',
      role: 'admin',
    });

    console.log('✓ Admin user seeded successfully');
    console.log(`  Email: ${admin.email}`);
    console.log(`  Default Password: admin@123`);
    console.log('\n⚠️  IMPORTANT: Change the default password immediately in production!');

    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding admin user:', error.message);
    process.exit(1);
  }
};

seedAdmin();
