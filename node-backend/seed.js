const db = require('./config/db');

const sampleProducts = [
  {
    name: 'Samsung 55" 4K Smart TV',
    category: 'Television',
    price: 45999,
    description: '55 inch 4K Ultra HD Smart LED TV with HDR support and built-in streaming apps',
    image_url: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=400',
    stock: 15
  },
  {
    name: 'LG 1.5 Ton Inverter AC',
    category: 'Air Conditioner',
    price: 35999,
    description: '1.5 Ton 5 Star Inverter Split AC with copper condenser and fast cooling',
    image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400',
    stock: 8
  },
  {
    name: 'Samsung 253L Frost Free Refrigerator',
    category: 'Refrigerator',
    price: 22999,
    description: '253 Litre Frost Free Double Door Refrigerator with Digital Inverter Technology',
    image_url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400',
    stock: 12
  },
  {
    name: 'IFB 7kg Front Load Washing Machine',
    category: 'Washing Machine',
    price: 28999,
    description: '7 Kg Fully Automatic Front Load with In-built Heater and multiple wash programs',
    image_url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400',
    stock: 10
  },
  {
    name: 'Whirlpool 20L Microwave Oven',
    category: 'Microwave',
    price: 6999,
    description: '20 Litre Solo Microwave Oven with 5 power levels and easy clean interior',
    image_url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=400',
    stock: 20
  },
  {
    name: 'Blue Star Water Purifier',
    category: 'Water Purifier',
    price: 12999,
    description: 'RO + UV + UF Water Purifier with 7 Litre storage and mineral cartridge',
    image_url: 'https://images.unsplash.com/photo-1594075592838-94190771aba0?w=400',
    stock: 15
  },
  {
    name: 'Philips Air Fryer 4.1L',
    category: 'Kitchen Appliance',
    price: 9999,
    description: '4.1 Liter Digital Air Fryer with Rapid Air Technology for healthier cooking',
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814ba29d6?w=400',
    stock: 18
  },
  {
    name: 'Voltas 50L Desert Cooler',
    category: 'Cooler',
    price: 7499,
    description: '50 Litre Desert Air Cooler with powerful air throw and ice chamber',
    image_url: 'https://images.unsplash.com/photo-1597040698744-dc2a0b4c2e19?w=400',
    stock: 25
  },
  {
    name: 'Bajaj Mixer Grinder 750W',
    category: 'Kitchen Appliance',
    price: 3499,
    description: '750 Watt Mixer Grinder with 3 Jars and stainless steel blades',
    image_url: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400',
    stock: 30
  },
  {
    name: 'Crompton Ceiling Fan 1200mm',
    category: 'Fan',
    price: 1899,
    description: '1200mm High Speed Decorative Ceiling Fan with 3 years warranty',
    image_url: 'https://images.unsplash.com/photo-1606428681134-69425b009e0a?w=400',
    stock: 40
  },
  {
    name: 'Panasonic Iron 1000W',
    category: 'Iron',
    price: 1299,
    description: 'Steam Iron 1000W with non-stick soleplate and vertical steam',
    image_url: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=400',
    stock: 35
  },
  {
    name: 'Prestige Induction Cooktop',
    category: 'Kitchen Appliance',
    price: 2499,
    description: '2000W Induction Cooktop with automatic whistle counter and preset menu',
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814ba29d6?w=400',
    stock: 22
  }
];

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Clear existing data (order matters for FK constraints)
    await db.execute('DELETE FROM order_items');
    await db.execute('DELETE FROM orders');
    await db.execute('DELETE FROM offline_sales');
    await db.execute('DELETE FROM service_requests');
    await db.execute('DELETE FROM otp_verifications');
    await db.execute('DELETE FROM products');
    await db.execute('DELETE FROM users');
    console.log('Cleared existing data');

    // Reset auto-increment
    await db.execute('ALTER TABLE users AUTO_INCREMENT = 1');
    await db.execute('ALTER TABLE products AUTO_INCREMENT = 1');

    // Create admin user
    const [adminResult] = await db.execute(
      'INSERT INTO users (phone, name, email, role) VALUES (?, ?, ?, ?)',
      ['+919876543210', 'Admin User', 'admin@suguna.com', 'admin']
    );
    console.log(`Admin user created: +919876543210 (ID: ${adminResult.insertId})`);

    // Create sample customer
    const [customerResult] = await db.execute(
      'INSERT INTO users (phone, name, email, role) VALUES (?, ?, ?, ?)',
      ['+919999999999', 'Test Customer', 'customer@test.com', 'customer']
    );
    console.log(`Test customer created: +919999999999 (ID: ${customerResult.insertId})`);

    // Insert products
    for (const product of sampleProducts) {
      await db.execute(
        'INSERT INTO products (name, category, price, description, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)',
        [product.name, product.category, product.price, product.description, product.image_url, product.stock]
      );
    }
    console.log(`Seeded ${sampleProducts.length} products`);

    console.log('\nDatabase seeding completed!');
    console.log('\nTest Credentials:');
    console.log('Admin Phone: +919876543210');
    console.log('Customer Phone: +919999999999');
    console.log('OTP: Generated randomly (shown in dev mode response)');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
