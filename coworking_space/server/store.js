export const users = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    // password: admin123
    passwordHash: '$2a$10$wQvGdLi1kA9z0Wv0R.zB8O6SxB4xB9Q8PxEgETdn8uVJvcuxuEssS',
    role: 'admin'
  },
  {
    id: 2,
    name: 'Staff User',
    email: 'staff@example.com',
    // password: staff123
    passwordHash: '$2a$10$S9QGk9OyFfGx0qSRo1mGvOmQDbnj0E7NfAmNkLsIvYyVqZKKB8WyK',
    role: 'staff'
  },
  {
    id: 3,
    name: 'Member User',
    email: 'member@example.com',
    // password: member123
    passwordHash: '$2a$10$b0nlPkAG3LZqwwpZuSg/4e1wsULuflI4tSXYoMWqC6hkBr2wScgjq',
    role: 'member'
  }
];

export const rooms = [
  {
    id: 1,
    name: 'Focus Room',
    capacity: 4,
    seats: [
      { id: 1, status: 'available', bookedBy: null },
      { id: 2, status: 'available', bookedBy: null },
      { id: 3, status: 'available', bookedBy: null },
      { id: 4, status: 'available', bookedBy: null }
    ]
  },
  {
    id: 2,
    name: 'Collab Space',
    capacity: 6,
    seats: Array.from({ length: 6 }).map((_, idx) => ({ id: idx + 1, status: 'available', bookedBy: null }))
  }
];
