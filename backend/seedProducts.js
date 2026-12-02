'use strict';

/**
 * FarmDirect Idempotent Produce Catalogue Seeding Script
 * Populates MongoDB Atlas with representative Indian agricultural produce.
 * Safe to run multiple times: skips any record that already exists.
 * Preserves all existing users, products, and database records.
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from backend/.env
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '.env') });

const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const { sampleProduceCatalogue } = require('./seedCatalogData');

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Error: MONGO_URI is not set in environment.');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri);
    console.log('Connected successfully to database.');

    // Look for an existing demo farmer account in the database
    let demoFarmer = await User.findOne({ role: 'farmer' });

    if (!demoFarmer) {
      console.log('No existing farmer user found. Checking for any existing user account...');
      demoFarmer = await User.findOne();
    }

    if (demoFarmer) {
      console.log(`Using existing demo farmer account: ${demoFarmer.name} (Role: ${demoFarmer.role}, ID: ${demoFarmer._id})`);
    } else {
      console.log('No users found in database; listings will be created with demo profile attributes.');
    }

    let insertedCount = 0;
    let skippedCount = 0;

    for (const item of sampleProduceCatalogue) {
      // Check if product with same seed code or title already exists
      const existingProduct = await Product.findOne({
        $or: [
          { sampleSeedCode: item.sampleSeedCode },
          { title: item.title }
        ]
      });

      if (existingProduct) {
        skippedCount++;
        continue;
      }

      // Build product document linking to existing demo farmer
      const productPayload = {
        ...item,
        isSampleData: true,
        farmer: demoFarmer ? demoFarmer._id : undefined,
        farmerId: demoFarmer ? String(demoFarmer._id) : 'demo-farmer-1',
        farmerName: demoFarmer ? `${demoFarmer.name} (Demo Profile)` : 'Ramesh Gowda (Demo Profile)',
        farmerPhone: demoFarmer ? demoFarmer.phone : '9876543210',
        farmName: 'Kisan Demo Agro Co-op',
        farmerVerified: true,
        status: 'active'
      };

      await Product.create(productPayload);
      insertedCount++;
    }

    const totalProducts = await Product.countDocuments();

    console.log('==================================================');
    console.log('Farm Direct Produce Seeding Summary:');
    console.log(`- Newly inserted sample products: ${insertedCount}`);
    console.log(`- Skipped existing products:       ${skippedCount}`);
    console.log(`- Total products in database:      ${totalProducts}`);
    console.log('==================================================');

    await mongoose.disconnect();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    // ── Diagnostic block: prints full error details WITHOUT credentials ──────
    console.error('\n══════════════════════════════════════════════════');
    console.error('SEED ERROR — full diagnostics');
    console.error('══════════════════════════════════════════════════');
    console.error('error.name    :', error.name);
    console.error('error.code    :', error.code);
    console.error('error.message :', error.message);

    // Top-level cause (Mongoose wraps the driver error)
    if (error.cause) {
      console.error('\nerror.cause.name    :', error.cause.name);
      console.error('error.cause.code    :', error.cause.code);
      console.error('error.cause.message :', error.cause.message);
      if (error.cause.cause) {
        console.error('\nerror.cause.cause.name    :', error.cause.cause.name);
        console.error('error.cause.cause.code    :', error.cause.cause.code);
        console.error('error.cause.cause.message :', error.cause.cause.message);
      }
    }

    // Topology description – shows per-server errors reported by the driver
    if (error.reason) {
      console.error('\n── Topology description ──────────────────────────');
      console.error('topologyType  :', error.reason.type);
      if (error.reason.servers && error.reason.servers.size > 0) {
        for (const [addr, sdesc] of error.reason.servers) {
          console.error(`  server: ${addr}`);
          console.error(`    type : ${sdesc.type}`);
          if (sdesc.error) {
            console.error(`    error.name    : ${sdesc.error.name}`);
            console.error(`    error.code    : ${sdesc.error.code}`);
            console.error(`    error.message : ${sdesc.error.message}`);
            if (sdesc.error.cause) {
              console.error(`    error.cause   : ${sdesc.error.cause.message}`);
            }
          }
        }
      } else {
        console.error('  (no server descriptions available)');
      }
    }
    console.error('══════════════════════════════════════════════════\n');

    // Atlas network-access tip
    if (
      error.name === 'MongooseServerSelectionError' ||
      (error.message && (error.message.includes('SSL alert') || error.message.includes('whitelist'))) ||
      (error.cause && error.cause.message && error.cause.message.includes('SSL'))
    ) {
      console.warn('Tip for MongoDB Atlas:');
      console.warn('1. Log into MongoDB Atlas (https://cloud.mongodb.com)');
      console.warn('2. Navigate to "Network Access" under Security.');
      console.warn('3. Click "Add IP Address" -> choose "Allow Access from Anywhere" (0.0.0.0/0) or add your current IP address.');
      console.warn('4. Wait 1-2 minutes for Atlas to deploy the network rule and re-run "node seedProducts.js".\n');
    }

    try {
      await mongoose.disconnect();
    } catch (_) {}
    process.exit(1);
  }
}

seedDatabase();
