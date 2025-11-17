import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { Room } from './models/Room.js';

export async function connectDB(mongoUri) {
  await mongoose.connect(mongoUri, { dbName: 'coworking_app' });

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const staffPassword = await bcrypt.hash('staff123', 10);
    const memberPassword = await bcrypt.hash('member123', 10);

    const [admin, staff, member] = await User.create([
      { name: 'Admin User', email: 'admin@example.com', passwordHash: adminPassword, role: 'admin' },
      { name: 'Staff User', email: 'staff@example.com', passwordHash: staffPassword, role: 'staff' },
      { name: 'Member User', email: 'member@example.com', passwordHash: memberPassword, role: 'member' }
    ]);

    const focusSeats = Array.from({ length: 4 }).map((_, idx) => ({ seatNumber: idx + 1 }));
    const collabSeats = Array.from({ length: 6 }).map((_, idx) => ({ seatNumber: idx + 1 }));

    await Room.create([
      { name: 'Focus Room', capacity: 4, seats: focusSeats },
      { name: 'Collab Space', capacity: 6, seats: collabSeats }
    ]);

    console.log('Seeded initial users and rooms');
  }
}
