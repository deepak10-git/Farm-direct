'use strict';

/**
 * FarmDirect Idempotent Produce Catalogue Seeding Script
 * Populates MongoDB Atlas with representative Indian agricultural produce.
 * Safe to run multiple times: syncs corrected image assignments for existing
 * seeded records while preserving names, prices, categories, quantities, and user products.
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

const LEGACY_SAMPLE_MARKER_FILTER = {
  $or: [
    { farmName: 'Kisan Demo Agro Co-op' },
    { farmerName: /\(Demo Profile\)$/i },
    { description: /^\[Demonstration Sample Data\]/ }
  ]
};

/**
 * Find an existing seeded sample record for a catalogue entry without matching
 * custom farmer listings that happen to share the same product title.
 */
async function findMatchingSampleProduct(ProductModel, item) {
  const bySeedCode = await ProductModel.findOne({
    sampleSeedCode: item.sampleSeedCode,
    isSampleData: { $ne: false }
  });
  if (bySeedCode) {
    return bySeedCode;
  }

  return ProductModel.findOne({
    title: item.title,
    isSampleData: true,
    $and: [
      {
        $or: [
          { sampleSeedCode: { $exists: false } },
          { sampleSeedCode: null },
          { sampleSeedCode: '' }
        ]
      },
      LEGACY_SAMPLE_MARKER_FILTER
    ]
  });
}

function doImagesDiffer(existingImages, targetImages) {
  if (existingImages.length !== targetImages.length) {
    return true;
  }
  return existingImages.some((img, idx) => img !== targetImages[idx]);
}

function buildSampleProductPayload(item, demoFarmer) {
  return {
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
}

/**
 * Sync sample produce catalogue records against any Mongoose-compatible models.
 * Updates images (and backfills sampleSeedCode) only on seeded sample records
 * while preserving user-created farmer listings and custom prices/quantities.
 */
async function syncSampleCatalog({ ProductModel = Product, UserModel = User, catalogue = sampleProduceCatalogue } = {}) {
  let demoFarmer = await UserModel.findOne({ role: 'farmer' });

  if (!demoFarmer) {
    console.log('No existing farmer user found. Checking for any existing user account...');
    demoFarmer = await UserModel.findOne();
  }

  if (demoFarmer) {
    console.log(`Using existing demo farmer account: ${demoFarmer.name} (Role: ${demoFarmer.role}, ID: ${demoFarmer._id})`);
  } else {
    console.log('No users found in database; listings will be created with demo profile attributes.');
  }

  let insertedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const item of catalogue) {
    const existingProduct = await findMatchingSampleProduct(ProductModel, item);

    if (existingProduct) {
      const currentImages = Array.isArray(existingProduct.images) ? existingProduct.images : [];
      const targetImages = Array.isArray(item.images) ? item.images : [];

      if (doImagesDiffer(currentImages, targetImages) || !existingProduct.sampleSeedCode) {
        // Preserve product names, prices, categories, quantities, and other data;
        // sync only image assignments (and backfill sampleSeedCode if missing).
        await ProductModel.updateOne(
          { _id: existingProduct._id },
          {
            $set: {
              images: targetImages,
              sampleSeedCode: existingProduct.sampleSeedCode || item.sampleSeedCode
            }
          }
        );
        updatedCount++;
      } else {
        skippedCount++;
      }
      continue;
    }

    await ProductModel.create(buildSampleProductPayload(item, demoFarmer));
    insertedCount++;
  }

  const totalProducts = await ProductModel.countDocuments();
  return { insertedCount, updatedCount, skippedCount, totalProducts };
}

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

    const { insertedCount, updatedCount, skippedCount, totalProducts } = await syncSampleCatalog({
      ProductModel: Product,
      UserModel: User,
      catalogue: sampleProduceCatalogue
    });

    console.log('==================================================');
    console.log('Farm Direct Produce Seeding Summary:');
    console.log(`- Newly inserted sample products: ${insertedCount}`);
    console.log(`- Updated sample product images:  ${updatedCount}`);
    console.log(`- Skipped up-to-date products:    ${skippedCount}`);
    console.log(`- Total products in database:     ${totalProducts}`);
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

if (require.main === module) {
  seedDatabase();
}

module.exports = {
  LEGACY_SAMPLE_MARKER_FILTER,
  buildSampleProductPayload,
  doImagesDiffer,
  findMatchingSampleProduct,
  seedDatabase,
  syncSampleCatalog
};
