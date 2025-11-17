import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { Roles } from '../utils/roles.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) throw new Error('ADMIN_EMAIL/ADMIN_PASSWORD not set');
    let user = await User.findOne({ email }).select('+password');
    if (!user) {
      user = await User.create({ name: 'Admin', email, password, role: Roles.ADMIN });
      console.log('Admin user created:', email);
    } else {
      // Ensure role and update password from env
      let updated = false;
      if (user.role !== Roles.ADMIN) { user.role = Roles.ADMIN; updated = true; }
      // Always update password to the env value for convenience
      user.password = password; // will be hashed by pre-save hook
      updated = true;
      if (updated) {
        await user.save();
        console.log('Admin user updated (role/password):', email);
      } else {
        console.log('Admin already up to date:', email);
      }
    }
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
};

run();
