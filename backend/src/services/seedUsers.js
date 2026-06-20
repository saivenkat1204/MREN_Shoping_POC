import User from '../models/User.js';

const testUsers = [
  {
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    name: 'Test User One',
    email: 'user1@test.com',
    password: 'User@123',
    role: 'user',
  },
  {
    name: 'Test User Two',
    email: 'user2@test.com',
    password: 'User@123',
    role: 'user',
  },
];

export const seedTestUsers = async () => {
  for (const userData of testUsers) {
    const existing = await User.findOne({ email: userData.email.toLowerCase() });
    if (!existing) {
      await User.create(userData);
    }
  }

  console.log('✅ Test users ready');
  console.log('🔐 Admin: admin@test.com / Admin@123');
  console.log('🔐 User: user1@test.com / User@123');
  console.log('🔐 User: user2@test.com / User@123');
};

export default seedTestUsers;
