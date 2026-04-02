const mongoose = require('mongoose');
const connectDB = require('./config/database');
const User = require('./models/User');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Samsung 55" 4K Smart TV',
    category: 'Television',
    price: 45999,
    description: '55 inch 4K Ultra HD Smart LED TV with HDR support and built-in streaming apps',
    image_url: 'https://images.unsplash.com/photo-1593784991095-a205069470b6',
    stock: 15
  },
  {
    name: 'LG 1.5 Ton Inverter AC',
    category: 'Air Conditioner',
    price: 35999,
    description: '1.5 Ton 5 Star Inverter Split AC with copper condenser and fast cooling',
    image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd',
    stock: 8
  },
  {
    name: 'Samsung 253L Frost Free Refrigerator',
    category: 'Refrigerator',
    price: 22999,
    description: '253 Litre Frost Free Double Door Refrigerator with Digital Inverter Technology',
    image_url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5',
    stock: 12
  },
  {
    name: 'IFB 7kg Front Load Washing Machine',
    category: 'Washing Machine',
    price: 28999,
    description: '7 Kg Fully Automatic Front Load with In-built Heater and multiple wash programs',
    image_url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1',
    stock: 10
  },
  {
    name: 'Whirlpool 20L Microwave Oven',
    category: 'Microwave',
    price: 6999,
    description: '20 Litre Solo Microwave Oven with 5 power levels and easy clean interior',
    image_url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d',
    stock: 20
  },
  {
    name: 'Blue Star Water Purifier',
    category: 'Water Purifier',
    price: 12999,
    description: 'RO + UV + UF Water Purifier with 7 Litre storage and mineral cartridge',
    image_url: 'https://images.unsplash.com/photo-1594075592838-94190771aba0',
    stock: 15
  },
  {
    name: 'Philips Air Fryer 4.1L',
    category: 'Kitchen Appliance',
    price: 9999,
    description: '4.1 Liter Digital Air Fryer with Rapid Air Technology for healthier cooking',
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814ba29d6',
    stock: 18
  },
  {
    name: 'Voltas 50L Desert Cooler',
    category: 'Cooler',
    price: 7499,
    description: '50 Litre Desert Air Cooler with powerful air throw and ice chamber',
    image_url: 'https://images.unsplash.com/photo-1597040698744-dc2a0b4c2e19',
    stock: 25
  },
  {
    name: 'Bajaj Mixer Grinder 750W',
    category: 'Kitchen Appliance',
    price: 3499,
    description: '750 Watt Mixer Grinder with 3 Jars and stainless steel blades',
    image_url: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b',
    stock: 30
  },
  {
    name: 'Crompton Ceiling Fan 1200mm',
    category: 'Fan',
    price: 1899,
    description: '1200mm High Speed Decorative Ceiling Fan with 3 years warranty',
    image_url: 'https://images.unsplash.com/photo-1606428681134-69425b009e0a',
    stock: 40
  },
  {
    name: 'Panasonic Iron 1000W',
    category: 'Iron',
    price: 1299,
    description: 'Steam Iron 1000W with non-stick soleplate and vertical steam',
    image_url: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078',
    stock: 35
  },
  {
    name: 'Prestige Induction Cooktop',
    category: 'Kitchen Appliance',
    price: 2499,
    description: '2000W Induction Cooktop with automatic whistle counter and preset menu',
    image_url: 'https://images.unsplash.com/photo-1585515320310-259814ba29d6',
    stock: 22
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Cleared existing data');

    // Create admin user
    const admin = await User.create({
      phone: '+919876543210',
      name: 'Admin User',
      email: 'admin@suguna.com',
      role: 'admin'
    });
    console.log(`✅ Admin user created: ${admin.phone}`);

    // Create sample products
    await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully seeded ${sampleProducts.length} products`);

    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('📱 Test Credentials:');
    console.log('Admin Phone: +919876543210');
    console.log('OTP: Any 6-digit code will be generated randomly');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
