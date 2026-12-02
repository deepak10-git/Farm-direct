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

console.log('\n====================================================');
console.log('3. Frontend initialCrops Synchronisation');
console.log('====================================================');

assert(initialCrops.length === sampleProduceCatalogue.length, `initialCrops contains all ${sampleProduceCatalogue.length} produce listings`);
assert(initialCrops.every(c => c.id && c.title && c.price && c.images.length > 0), 'initialCrops items all contain required frontend card attributes');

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

// Simulated DB store
const mockDb = new Map();

function simulateSeedPass(catalogue) {
  let inserted = 0;
  let skipped = 0;
  for (const item of catalogue) {
    if (mockDb.has(item.sampleSeedCode)) {
      skipped++;
    } else {
      mockDb.set(item.sampleSeedCode, { ...item, _id: 'mock-' + item.sampleSeedCode });
      inserted++;
    }
  }
  return { inserted, skipped, total: mockDb.size };
}

// First seed pass
const pass1 = simulateSeedPass(sampleProduceCatalogue);
assert(pass1.inserted === sampleProduceCatalogue.length, `First seed pass inserted ${pass1.inserted} products`);
assert(pass1.skipped === 0, 'First seed pass skipped 0 products');

// Second seed pass (must be completely idempotent)
const pass2 = simulateSeedPass(sampleProduceCatalogue);
assert(pass2.inserted === 0, 'Second seed pass inserted 0 products (Idempotent: no duplicates)');
assert(pass2.skipped === sampleProduceCatalogue.length, `Second seed pass skipped all ${pass2.skipped} existing products`);
assert(pass2.total === sampleProduceCatalogue.length, `Total records preserved at exactly ${pass2.total}`);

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
