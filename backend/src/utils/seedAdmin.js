import User from '../models/User.js';
import config from '../config/env.js';

export const seedAdminUser = async () => {
  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    return existingAdmin;
  }

  const admin = await User.create({
    name: config.admin.name,
    email: config.admin.email,
    phone: config.admin.phone,
    password: config.admin.password,
    role: 'admin',
    verified: true,
  });

  return admin;
};