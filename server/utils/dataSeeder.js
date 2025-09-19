const { User, Product, Order } = require('../models');

// Sample data for seeding
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
const countries = ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia', 'Japan', 'Brazil', 'India', 'China'];
const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Health', 'Food'];
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

// Simple faker-like functions
const faker = {
  internet: {
    email: () => `user${Math.random().toString(36).substr(2, 9)}@example.com`
  },
  person: {
    firstName: () => {
      const names = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Lisa', 'Chris', 'Emma', 'Alex', 'Maria'];
      return names[Math.floor(Math.random() * names.length)];
    },
    lastName: () => {
      const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
      return names[Math.floor(Math.random() * names.length)];
    }
  },
  number: {
    int: (options) => Math.floor(Math.random() * (options.max - options.min + 1)) + options.min,
    float: (options) => parseFloat((Math.random() * (options.max - options.min) + options.min).toFixed(options.fractionDigits || 2))
  },
  datatype: {
    boolean: (probability = 0.5) => Math.random() < probability
  },
  date: {
    recent: (options) => {
      const days = options.days || 30;
      const now = new Date();
      const past = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
    }
  },
  commerce: {
    productName: () => {
      const adjectives = ['Amazing', 'Super', 'Premium', 'Deluxe', 'Ultimate', 'Pro', 'Advanced', 'Smart', 'Digital', 'Wireless'];
      const nouns = ['Widget', 'Gadget', 'Device', 'Tool', 'System', 'Solution', 'Product', 'Item', 'Thing', 'Apparatus'];
      return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
    },
    productDescription: () => {
      const descriptions = [
        'High-quality product with excellent features',
        'Innovative design with modern technology',
        'Durable and reliable for everyday use',
        'Premium materials and craftsmanship',
        'Advanced functionality and user-friendly interface'
      ];
      return descriptions[Math.floor(Math.random() * descriptions.length)];
    },
    price: (options) => {
      const min = options.min || 10;
      const max = options.max || 1000;
      const dec = options.dec || 2;
      return (Math.random() * (max - min) + min).toFixed(dec);
    }
  },
  helpers: {
    arrayElement: (array) => array[Math.floor(Math.random() * array.length)],
    arrayElements: (array, options) => {
      const min = options.min || 0;
      const max = options.max || array.length;
      const count = Math.floor(Math.random() * (max - min + 1)) + min;
      const shuffled = [...array].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
    }
  },
  location: {
    streetAddress: () => `${Math.floor(Math.random() * 9999) + 1} Main St`,
    city: () => cities[Math.floor(Math.random() * cities.length)],
    state: () => {
      const states = ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];
      return states[Math.floor(Math.random() * states.length)];
    },
    zipCode: () => Math.floor(Math.random() * 90000) + 10000,
    country: () => countries[Math.floor(Math.random() * countries.length)]
  },
  lorem: {
    sentence: () => {
      const sentences = [
        'This is a great product with excellent quality.',
        'Highly recommended for all users.',
        'Perfect for everyday use and long-term reliability.',
        'Outstanding performance and value for money.',
        'Excellent customer service and fast delivery.'
      ];
      return sentences[Math.floor(Math.random() * sentences.length)];
    }
  }
};

// Generate sample users
const generateUsers = (count = 1000) => {
  const users = [];
  for (let i = 0; i < count; i++) {
    users.push({
      email: faker.internet.email(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      age: faker.number.int({ min: 18, max: 80 }),
      city: faker.helpers.arrayElement(cities),
      country: faker.helpers.arrayElement(countries),
      isActive: faker.datatype.boolean(0.8), // 80% active
      lastLoginAt: faker.date.recent({ days: 30 })
    });
  }
  return users;
};

// Generate sample products
const generateProducts = (count = 500) => {
  const products = [];
  for (let i = 0; i < count; i++) {
    products.push({
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price({ min: 10, max: 1000, dec: 2 })),
      category: faker.helpers.arrayElement(categories),
      stock: faker.number.int({ min: 0, max: 100 }),
      isActive: faker.datatype.boolean(0.9), // 90% active
      tags: faker.helpers.arrayElements(['featured', 'sale', 'new', 'popular', 'limited'], { min: 0, max: 3 }),
      metadata: {
        weight: faker.number.float({ min: 0.1, max: 10, fractionDigits: 2 }),
        dimensions: {
          length: faker.number.int({ min: 5, max: 50 }),
          width: faker.number.int({ min: 5, max: 50 }),
          height: faker.number.int({ min: 5, max: 50 })
        }
      }
    });
  }
  return products;
};

// Generate sample orders
const generateOrders = (users, count = 2000) => {
  const orders = [];
  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users);
    orders.push({
      userId: user.id,
      totalAmount: parseFloat(faker.commerce.price({ min: 20, max: 500, dec: 2 })),
      status: faker.helpers.arrayElement(statuses),
      shippingAddress: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        zipCode: faker.location.zipCode(),
        country: faker.location.country()
      },
      paymentMethod: faker.helpers.arrayElement(['credit_card', 'debit_card', 'paypal', 'bank_transfer']),
      notes: faker.lorem.sentence()
    });
  }
  return orders;
};

// Seed database with sample data
const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Clear existing data
    await Order.destroy({ where: {} });
    await Product.destroy({ where: {} });
    await User.destroy({ where: {} });
    console.log('Cleared existing data');
    
    // Generate and insert users
    console.log('Generating users...');
    const users = generateUsers(1000);
    const createdUsers = await User.bulkCreate(users);
    console.log(`Created ${createdUsers.length} users`);
    
    // Generate and insert products
    console.log('Generating products...');
    const products = generateProducts(500);
    const createdProducts = await Product.bulkCreate(products);
    console.log(`Created ${createdProducts.length} products`);
    
    // Generate and insert orders
    console.log('Generating orders...');
    const orders = generateOrders(createdUsers, 2000);
    const createdOrders = await Order.bulkCreate(orders);
    console.log(`Created ${createdOrders.length} orders`);
    
    console.log('Database seeding completed successfully!');
    return {
      users: createdUsers.length,
      products: createdProducts.length,
      orders: createdOrders.length
    };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

// Seed with smaller dataset for testing
const seedTestData = async () => {
  try {
    console.log('Starting test data seeding...');
    
    // Clear existing data
    await Order.destroy({ where: {} });
    await Product.destroy({ where: {} });
    await User.destroy({ where: {} });
    
    // Generate smaller dataset
    const users = generateUsers(100);
    const products = generateProducts(50);
    
    const createdUsers = await User.bulkCreate(users);
    const createdProducts = await Product.bulkCreate(products);
    const orders = generateOrders(createdUsers, 200);
    const createdOrders = await Order.bulkCreate(orders);
    
    console.log('Test data seeding completed!');
    return {
      users: createdUsers.length,
      products: createdProducts.length,
      orders: createdOrders.length
    };
  } catch (error) {
    console.error('Error seeding test data:', error);
    throw error;
  }
};

module.exports = {
  generateUsers,
  generateProducts,
  generateOrders,
  seedDatabase,
  seedTestData
};