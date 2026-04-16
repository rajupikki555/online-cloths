require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./config/db');

const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');

async function initializeDatabase() {
  console.log('🔄 Initializing database...');
  
  try {
    // Read schema file
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolons but keep track of statements
    const statements = [];
    let currentStmt = '';
    const lines = schema.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('--')) continue;
      currentStmt += ' ' + line;
      if (trimmed.endsWith(';')) {
        const cleanStmt = currentStmt.replace(/;/g, '').trim();
        if (cleanStmt.length > 0) {
          statements.push(cleanStmt);
        }
        currentStmt = '';
      }
    }
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      try {
        await db.query(stmt);
        successCount++;
      } catch (err) {
        failCount++;
      }
    }
    
    console.log(`\n✅ Schema: ${successCount} succeeded, ${failCount} skipped/already exists`);
    
    // Insert sample products
    console.log('\n📦 Inserting sample products...');
    
    const sampleProducts = [
      { name: 'Classic Cotton T-Shirt', brand: 'StyleKart', description: 'Premium quality cotton t-shirt', price: 499, original_price: 999, category: 'Men', subcategory: 'T-Shirts', sizes: ['S', 'M', 'L', 'XL'], colors: ['White', 'Black'], image_front: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', image_back: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400', stock: 50, is_featured: true },
      { name: 'Slim Fit Jeans', brand: 'StyleKart', description: 'Modern slim fit jeans', price: 1299, original_price: 2499, category: 'Men', subcategory: 'Jeans', sizes: ['28', '30', '32', '34'], colors: ['Blue', 'Black'], image_front: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', image_back: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', stock: 30, is_featured: true },
      { name: 'Floral Summer Dress', brand: 'StyleKart', description: 'Beautiful floral print dress', price: 899, original_price: 1799, category: 'Women', subcategory: 'Dresses', sizes: ['S', 'M', 'L', 'XL'], colors: ['Pink', 'Blue'], image_front: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400', image_back: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400', stock: 25, is_featured: true },
      { name: 'Casual Hoodie', brand: 'StyleKart', description: 'Warm casual hoodie', price: 799, original_price: 1599, category: 'Men', subcategory: 'Hoodies', sizes: ['S', 'M', 'L', 'XL'], colors: ['Black', 'Grey'], image_front: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400', image_back: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400', stock: 40, is_featured: false },
      { name: 'Running Sneakers', brand: 'StyleKart', description: 'Lightweight running shoes', price: 2499, original_price: 4999, category: 'Footwear', subcategory: 'Sneakers', sizes: ['7', '8', '9', '10'], colors: ['White', 'Black'], image_front: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', image_back: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', stock: 20, is_featured: true },
      { name: 'Leather Belt', brand: 'StyleKart', description: 'Genuine leather belt', price: 399, original_price: 799, category: 'Accessories', subcategory: 'Belts', sizes: ['S', 'M', 'L'], colors: ['Black', 'Brown'], image_front: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', image_back: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', stock: 60, is_featured: false },
      { name: 'Kids T-Shirt', brand: 'StyleKart', description: 'Fun kids t-shirt', price: 349, original_price: 699, category: 'Kids', subcategory: 'T-Shirts', sizes: ['2-3Y', '4-5Y'], colors: ['Yellow', 'Blue'], image_front: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=400', image_back: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=400', stock: 35, is_featured: false },
      { name: 'Formal Shirt', brand: 'StyleKart', description: 'Classic formal shirt', price: 699, original_price: 1399, category: 'Men', subcategory: 'Shirts', sizes: ['S', 'M', 'L', 'XL'], colors: ['White', 'Light Blue'], image_front: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400', image_back: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400', stock: 45, is_featured: true }
    ];
    
    // Insert products
    const productIds = [];
    for (const product of sampleProducts) {
      try {
        const result = await db.query(
          `INSERT INTO products (name, brand, description, price, original_price, category, subcategory, sizes, colors, image_front, image_back, stock, is_featured)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
          [product.name, product.brand, product.description, product.price, product.original_price, product.category, product.subcategory, product.sizes, product.colors, product.image_front, product.image_back, product.stock, product.is_featured]
        );
        productIds.push(result.rows[0].id);
        console.log(`  ✅ Added: ${product.name}`);
      } catch (err) {
        console.log(`  ⚠️ ${product.name}: ${err.message}`);
      }
    }
    
    // Insert sample orders
    console.log('\n📋 Inserting sample orders...');
    
    const sampleOrders = [
      { user_id: 1, order_number: 'SK001', total_amount: 1798, discount_amount: 0, shipping_charge: 50, final_amount: 1848, status: 'delivered', payment_method: 'online', payment_status: 'paid', shipping_name: 'John Doe', shipping_phone: '9876543210', shipping_address: '123 Main St', shipping_city: 'Mumbai', shipping_state: 'Maharashtra', shipping_pincode: '400001' },
      { user_id: 1, order_number: 'SK002', total_amount: 2499, discount_amount: 250, shipping_charge: 0, final_amount: 2249, status: 'shipped', payment_method: 'online', payment_status: 'paid', shipping_name: 'John Doe', shipping_phone: '9876543210', shipping_address: '123 Main St', shipping_city: 'Mumbai', shipping_state: 'Maharashtra', shipping_pincode: '400001' },
      { user_id: 1, order_number: 'SK003', total_amount: 899, discount_amount: 0, shipping_charge: 50, final_amount: 949, status: 'processing', payment_method: 'cod', payment_status: 'pending', shipping_name: 'John Doe', shipping_phone: '9876543210', shipping_address: '123 Main St', shipping_city: 'Delhi', shipping_state: 'Delhi', shipping_pincode: '110001' }
    ];
    
    for (const order of sampleOrders) {
      try {
        await db.query(
          `INSERT INTO orders (user_id, order_number, total_amount, discount_amount, shipping_charge, final_amount, status, payment_method, payment_status, shipping_name, shipping_phone, shipping_address, shipping_city, shipping_state, shipping_pincode)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [order.user_id, order.order_number, order.total_amount, order.discount_amount, order.shipping_charge, order.final_amount, order.status, order.payment_method, order.payment_status, order.shipping_name, order.shipping_phone, order.shipping_address, order.shipping_city, order.shipping_state, order.shipping_pincode]
        );
        
        // Add order items for first order
        if (order.order_number === 'SK001') {
          await db.query(
            `INSERT INTO order_items (order_id, product_id, product_name, product_brand, product_image, price, quantity, size, color, total_price)
             VALUES (1, $1, 'Classic Cotton T-Shirt', 'StyleKart', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 499, 2, 'M', 'White', 998)`,
            [productIds[0] || 1]
          );
          await db.query(
            `INSERT INTO order_items (order_id, product_id, product_name, product_brand, product_image, price, quantity, size, color, total_price)
             VALUES (1, $1, 'Leather Belt', 'StyleKart', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', 399, 2, 'L', 'Black', 798)`,
            [productIds[5] || 6]
          );
        }
        
        console.log(`  ✅ Added order: ${order.order_number}`);
      } catch (err) {
        console.log(`  ⚠️ Order ${order.order_number}: ${err.message}`);
      }
    }
    
    // Show counts
    const productCount = await db.query('SELECT COUNT(*) FROM products');
    const orderCount = await db.query('SELECT COUNT(*) FROM orders');
    const categoryCount = await db.query('SELECT COUNT(*) FROM categories');
    
    console.log(`\n📊 Database Summary:`);
    console.log(`   Products: ${productCount.rows[0].count}`);
    console.log(`   Orders: ${orderCount.rows[0].count}`);
    console.log(`   Categories: ${categoryCount.rows[0].count}`);
    console.log('\n✅ Database initialization completed!');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    process.exit(1);
  }
}

initializeDatabase();