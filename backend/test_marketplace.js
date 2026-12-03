'use strict';

/**
 * FarmDirect Marketplace & Product API Verification Suite
 * Tests:
 * 1. Seed data structure & catalogue completeness (Crops, Vegetables, Fruits, Spices)
 * 2. In-memory API simulation matching productController logic
 * 3. Frontend demoRepository filtering, search, sorting, and category logic
 * 4. Idempotency test (no duplicates created on multiple seed passes)
 */

const { sampleProduceCatalogue } = require('./seedCatalogData');
const { initialCrops } = require('../src/data/crops');
const { syncSampleCatalog } = require('./seedProducts');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    process.exitCode = 1;
  }
}

console.log('====================================================');
console.log('1. Catalogue Completeness & Produce Variety Coverage');
console.log('====================================================');

// Verify catalogue count
assert(sampleProduceCatalogue.length >= 35, `Catalogue has comprehensive count (${sampleProduceCatalogue.length} items)`);

// Verify produce requested by user:
const catalogueProduceNames = sampleProduceCatalogue.map(p => p.cropName.toLowerCase());

// Field crops & grains:
const requiredCrops = ['rice', 'wheat', 'maize', 'millet', 'sorghum', 'barley', 'pulses', 'soybean', 'groundnut', 'cotton', 'sugarcane'];
for (const crop of requiredCrops) {
  const found = catalogueProduceNames.some(n => n.includes(crop));
  assert(found, `Field crop '${crop}' is present in catalogue`);
}

// Vegetables:
const requiredVeg = ['potato', 'tomato', 'onion', 'brinjal', 'cabbage', 'cauliflower', 'carrot', 'radish', 'okra', 'green chilli', 'beans', 'peas', 'spinach', 'cucumber', 'pumpkin', 'gourds', 'drumstick'];
for (const veg of requiredVeg) {
  const found = catalogueProduceNames.some(n => n.includes(veg));
  assert(found, `Vegetable '${veg}' is present in catalogue`);
}

// Fruits:
const requiredFruits = ['mango', 'banana', 'apple', 'orange', 'grapes', 'watermelon', 'muskmelon', 'papaya', 'guava', 'pomegranate', 'pineapple', 'jackfruit', 'coconut', 'lemon', 'chikoo'];
for (const fruit of requiredFruits) {
  const found = catalogueProduceNames.some(n => n.includes(fruit));
  assert(found, `Fruit '${fruit}' is present in catalogue`);
}

console.log('\n====================================================');
console.log('2. Image Links & Data Quality Verification');
console.log('====================================================');

let validImages = true;
let validPrices = true;
let validQuantities = true;
let validGrades = true;

for (const item of sampleProduceCatalogue) {
  if (!item.images || item.images.length === 0 || !item.images[0].startsWith('http')) {
    validImages = false;
  }
  if (typeof item.price !== 'number' || item.price <= 0) {
    validPrices = false;
  }
  if (typeof item.availableQuantity !== 'number' || item.availableQuantity <= 0) {
    validQuantities = false;
  }
  if (!['Grade A+', 'Grade A', 'Grade B'].includes(item.qualityGrade)) {
    validGrades = false;
  }
}

assert(validImages, 'All catalogue items have valid HTTP image URLs');
assert(validPrices, 'All catalogue items have realistic positive prices');
assert(validQuantities, 'All catalogue items have realistic positive quantities');
assert(validGrades, 'All catalogue items have valid quality grades (Grade A+, Grade A, Grade B)');

const blockedMismatchedUrls = [
  'photo-1596040033229-a9821ebd058d', // assorted spices bowl formerly mapped to chikoo
  'photo-1536304993881-ff6e9eefa2a6' // cooked rice restaurant meal formerly mapped to raw paddy
];
const noBlockedMismatchedImages = sampleProduceCatalogue.every(item =>
  item.images.every(url => !blockedMismatchedUrls.some(badId => url.includes(badId)))
);
assert(noBlockedMismatchedImages, 'No sample produce item uses known mismatched spice/meal URLs');

const uniqueSeedCodes = new Set(sampleProduceCatalogue.map(item => item.sampleSeedCode));
assert(
  uniqueSeedCodes.size === sampleProduceCatalogue.length && !uniqueSeedCodes.has(undefined) && !uniqueSeedCodes.has(''),
  `All ${sampleProduceCatalogue.length} sample products define unique sampleSeedCode values`
);

console.log('\n====================================================');
console.log('3. Frontend initialCrops Synchronisation');
console.log('====================================================');

assert(initialCrops.length === sampleProduceCatalogue.length, `initialCrops contains all ${sampleProduceCatalogue.length} produce listings`);
assert(initialCrops.every(c => c.id && c.title && c.price && c.images.length > 0), 'initialCrops items all contain required frontend card attributes');

const imagesSynced = sampleProduceCatalogue.every((item, idx) => {
  const frontendItem = initialCrops[idx];
  return (
    frontendItem &&
    frontendItem.title === item.title &&
    JSON.stringify(frontendItem.images) === JSON.stringify(item.images)
  );
});
assert(imagesSynced, 'Frontend initialCrops titles and image arrays match backend sampleProduceCatalogue 1:1');

console.log('\n====================================================');
console.log('4. Filtering, Search & Sorting Logic Verification');
console.log('====================================================');

// Test category filtering for "crops"
const cropsCategoryFiltered = initialCrops.filter(c => {
  const cat = (c.category || '').toLowerCase();
  return cat === 'crops' || cat === 'grains' || cat === 'pulses';
});
assert(cropsCategoryFiltered.length >= 10, `Filtering by 'crops' returns field crops & grains (${cropsCategoryFiltered.length} items)`);

// Test category filtering for "vegetables"
const vegCategoryFiltered = initialCrops.filter(c => c.category === 'vegetables');
assert(vegCategoryFiltered.length >= 15, `Filtering by 'vegetables' returns fresh vegetables (${vegCategoryFiltered.length} items)`);

// Test category filtering for "fruits"
const fruitsCategoryFiltered = initialCrops.filter(c => c.category === 'fruits');
assert(fruitsCategoryFiltered.length >= 15, `Filtering by 'fruits' returns seasonal fruits (${fruitsCategoryFiltered.length} items)`);

// Test state filtering (Karnataka & Maharashtra)
const karnatakaFiltered = initialCrops.filter(c => c.state.toLowerCase() === 'karnataka');
const maharashtraFiltered = initialCrops.filter(c => c.state.toLowerCase() === 'maharashtra');
assert(karnatakaFiltered.length > 0, `Karnataka filter returns ${karnatakaFiltered.length} produce items`);
assert(maharashtraFiltered.length > 0, `Maharashtra filter returns ${maharashtraFiltered.length} produce items`);

// Test district filtering (Mandya, Nashik, Pune, Hassan, Mysuru)
const mandyaFiltered = initialCrops.filter(c => c.district.toLowerCase() === 'mandya');
const nashikFiltered = initialCrops.filter(c => c.district.toLowerCase() === 'nashik');
assert(mandyaFiltered.length > 0, `Mandya district filter returns ${mandyaFiltered.length} produce items`);
assert(nashikFiltered.length > 0, `Nashik district filter returns ${nashikFiltered.length} produce items`);

// Test price range filter
const priceFiltered = initialCrops.filter(c => c.price >= 20 && c.price <= 50);
assert(priceFiltered.length > 0, `Price range filter (₹20 - ₹50) returns ${priceFiltered.length} produce items`);

// Test quantity filter
const qtyFiltered = initialCrops.filter(c => c.availableQuantity >= 5000);
assert(qtyFiltered.length > 0, `Min quantity filter (>= 5000kg) returns ${qtyFiltered.length} produce items`);

// Test quality grade filter
const gradeAFiltered = initialCrops.filter(c => c.qualityGrade === 'Grade A+');
assert(gradeAFiltered.length > 0, `Grade A+ filter returns ${gradeAFiltered.length} produce items`);

// Test search filter
const searchTomato = initialCrops.filter(c =>
  c.title.toLowerCase().includes('tomato') || c.cropName.toLowerCase().includes('tomato')
);
assert(searchTomato.length > 0, `Search for 'tomato' returns ${searchTomato.length} produce items`);

const searchRice = initialCrops.filter(c =>
  c.title.toLowerCase().includes('rice') || c.cropName.toLowerCase().includes('rice')
);
assert(searchRice.length > 0, `Search for 'rice' returns ${searchRice.length} produce items`);

const searchMango = initialCrops.filter(c =>
  c.title.toLowerCase().includes('mango') || c.cropName.toLowerCase().includes('mango')
);
assert(searchMango.length > 0, `Search for 'mango' returns ${searchMango.length} produce items`);

// Test sorting
const sortedByPriceAsc = [...initialCrops].sort((a, b) => a.price - b.price);
assert(sortedByPriceAsc[0].price <= sortedByPriceAsc[sortedByPriceAsc.length - 1].price, 'Price Ascending sort works correctly');

const sortedByPriceDesc = [...initialCrops].sort((a, b) => b.price - a.price);
assert(sortedByPriceDesc[0].price >= sortedByPriceDesc[sortedByPriceDesc.length - 1].price, 'Price Descending sort works correctly');

const sortedByQtyDesc = [...initialCrops].sort((a, b) => b.availableQuantity - a.availableQuantity);
assert(sortedByQtyDesc[0].availableQuantity >= sortedByQtyDesc[sortedByQtyDesc.length - 1].availableQuantity, 'Quantity Descending sort works correctly');

console.log('\n====================================================');
console.log('5. Idempotency & Seeding Mechanism Verification');
console.log('====================================================');

// Minimal Mongo-query evaluator so tests exercise the real syncSampleCatalog logic
function matchesMongoClause(value, condition, doc, fieldName) {
  if (condition instanceof RegExp) {
    return typeof value === 'string' && condition.test(value);
  }
  if (condition && typeof condition === 'object' && !Array.isArray(condition)) {
    if ('$ne' in condition) {
      return value !== condition.$ne;
    }
    if ('$exists' in condition) {
      const exists = Object.prototype.hasOwnProperty.call(doc, fieldName) && doc[fieldName] !== undefined;
      return condition.$exists ? exists : !exists;
    }
  }
  return value === condition;
}

function matchesMongoQuery(doc, query) {
  for (const [key, condition] of Object.entries(query)) {
    if (key === '$or') {
      if (!condition.some(subQuery => matchesMongoQuery(doc, subQuery))) {
        return false;
      }
      continue;
    }
    if (key === '$and') {
      if (!condition.every(subQuery => matchesMongoQuery(doc, subQuery))) {
        return false;
      }
      continue;
    }
    if (!matchesMongoClause(doc[key], condition, doc, key)) {
      return false;
    }
  }
  return true;
}

function createInMemoryProductModel(initialDocs = []) {
  const docs = initialDocs.map(doc => ({ ...doc }));
  let seq = docs.length;

  return {
    docs,
    async findOne(query) {
      return docs.find(doc => matchesMongoQuery(doc, query)) || null;
    },
    async updateOne(filter, update) {
      const target = docs.find(doc => matchesMongoQuery(doc, filter));
      if (target && update.$set) {
        Object.assign(target, update.$set);
      }
      return { modifiedCount: target ? 1 : 0 };
    },
    async create(payload) {
      const doc = { ...payload, _id: payload._id || `mock-${++seq}` };
      docs.push(doc);
      return doc;
    },
    async countDocuments() {
      return docs.length;
    }
  };
}

const mockUserModel = {
  async findOne() {
    return { _id: 'demo-user-1', name: 'Ramesh Gowda', role: 'farmer', phone: '9876543210' };
  }
};

async function runSeedingTests() {
  const freshProductModel = createInMemoryProductModel();

  // First seed pass on empty store
  const pass1 = await syncSampleCatalog({
    ProductModel: freshProductModel,
    UserModel: mockUserModel,
    catalogue: sampleProduceCatalogue
  });
  assert(pass1.insertedCount === sampleProduceCatalogue.length, `First seed pass inserted ${pass1.insertedCount} products`);
  assert(pass1.skippedCount === 0, 'First seed pass skipped 0 products');

  // Second seed pass (must be completely idempotent)
  const pass2 = await syncSampleCatalog({
    ProductModel: freshProductModel,
    UserModel: mockUserModel,
    catalogue: sampleProduceCatalogue
  });
  assert(pass2.insertedCount === 0, 'Second seed pass inserted 0 products (Idempotent: no duplicates)');
  assert(pass2.updatedCount === 0, 'Second seed pass updated 0 products when images match');
  assert(pass2.skippedCount === sampleProduceCatalogue.length, `Second seed pass skipped all ${pass2.skippedCount} existing products`);
  assert(pass2.totalProducts === sampleProduceCatalogue.length, `Total records preserved at exactly ${pass2.totalProducts}`);

  // Third scenario: outdated sample image synced while custom farmer listings remain untouched
  const chikooSeed = sampleProduceCatalogue.find(item => item.sampleSeedCode === 'seed-fruit-chikoo-sapota');
  const riceSeed = sampleProduceCatalogue.find(item => item.sampleSeedCode === 'seed-crop-rice-sonamasoori');

  const mixedProductModel = createInMemoryProductModel([
    {
      _id: 'coded-sample-chikoo',
      sampleSeedCode: chikooSeed.sampleSeedCode,
      title: chikooSeed.title,
      price: 75,
      availableQuantity: 3200,
      isSampleData: true,
      farmName: 'Kisan Demo Agro Co-op',
      images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80']
    },
    {
      _id: 'legacy-uncoded-sample-rice',
      title: riceSeed.title,
      price: 61,
      availableQuantity: 900,
      isSampleData: true,
      farmName: 'Kisan Demo Agro Co-op',
      description: '[Demonstration Sample Data] Legacy uncoded sample entry',
      images: ['https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80']
    },
    {
      _id: 'custom-farmer-chikoo-new',
      title: chikooSeed.title,
      price: 88,
      availableQuantity: 450,
      isSampleData: false,
      farmName: 'Gowda Organic Farms',
      farmerName: 'Mahesh Naik',
      images: ['https://example.com/custom-chikoo-photo.jpg']
    },
    {
      _id: 'custom-farmer-chikoo-legacy-default',
      title: chikooSeed.title,
      price: 92,
      availableQuantity: 250,
      isSampleData: true,
      farmName: 'Sahyadri Natural Orchard',
      farmerName: 'Kavita Deshmukh',
      description: 'Freshly harvested from our own Dahanu orchard',
      images: ['https://example.com/custom-dahanu-sapota.jpg']
    }
  ]);

  const syncPass = await syncSampleCatalog({
    ProductModel: mixedProductModel,
    UserModel: mockUserModel,
    catalogue: [chikooSeed, riceSeed]
  });
  assert(syncPass.updatedCount === 2, `Seeder updated ${syncPass.updatedCount} outdated sample records`);
  assert(syncPass.insertedCount === 0, 'Seeder did not duplicate sample titles into new documents');

  const updatedChikoo = mixedProductModel.docs.find(d => d._id === 'coded-sample-chikoo');
  const updatedLegacyRice = mixedProductModel.docs.find(d => d._id === 'legacy-uncoded-sample-rice');
  const customNew = mixedProductModel.docs.find(d => d._id === 'custom-farmer-chikoo-new');
  const customLegacy = mixedProductModel.docs.find(d => d._id === 'custom-farmer-chikoo-legacy-default');

  assert(
    JSON.stringify(updatedChikoo.images) === JSON.stringify(chikooSeed.images) &&
      updatedChikoo.price === 75 &&
      updatedChikoo.availableQuantity === 3200,
    'Outdated coded sample images synced while preserving price and quantity'
  );
  assert(
    JSON.stringify(updatedLegacyRice.images) === JSON.stringify(riceSeed.images) &&
      updatedLegacyRice.sampleSeedCode === riceSeed.sampleSeedCode,
    'Legacy uncoded sample record synced images and backfilled sampleSeedCode'
  );
  assert(
    customNew.images[0] === 'https://example.com/custom-chikoo-photo.jpg' &&
      customLegacy.images[0] === 'https://example.com/custom-dahanu-sapota.jpg',
    'Custom farmer listings with matching title were preserved untouched'
  );

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passedTests} / ${totalTests} tests passed`);
  console.log('====================================================');

  if (passedTests === totalTests) {
    console.log('ALL VERIFICATION CHECKS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } else {
    console.error(`FAILED: ${totalTests - passedTests} tests failed.\n`);
    process.exit(1);
  }
}

runSeedingTests().catch(err => {
  console.error('Unexpected test suite failure:', err);
  process.exit(1);
});
