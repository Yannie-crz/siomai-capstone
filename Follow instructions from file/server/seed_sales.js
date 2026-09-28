const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// Registered vendor accounts in Supabase
const vendors = [
  { id: 8, name: 'Trix Justin' },
  { id: 7, name: 'Ian Niel Huevos' },
  { id: 6, name: 'Mia Allysa Bretana' },
  { id: 9, name: 'Edrei Josh Cruz' },
  { id: 10, name: 'Mark Jason Cruz' },
  { id: 11, name: 'John Cholo Pingcale' },
  { id: 12, name: 'Cyril Jon Doromal' },
  { id: 13, name: 'Joseph Anthony Soberano' },
  { id: 17, name: 'Arianne Celso' },
  { id: 18, name: 'Jhorom Gulapan' },
  { id: 36, name: 'Bea Nicor' },
  { id: 37, name: 'Althea Pantog' },
  { id: 38, name: 'Carlos Hilado' },
  { id: 44, name: 'Jobert' },
  { id: 45, name: 'Random Kid :>' },
];

const menuProducts = [
  { name: 'Pork Siomai', category: 'siomai', unitPrice: 9, weight: 30 },
  { name: 'Beef Siomai', category: 'siomai', unitPrice: 10, weight: 22 },
  { name: 'Chicken Siomai', category: 'siomai', unitPrice: 8, weight: 18 },
  { name: 'Japanese Siomai', category: 'siomai', unitPrice: 10, weight: 12 },
  { name: 'Shrimp Siomai', category: 'siomai', unitPrice: 10, weight: 6 },
  { name: 'Sharkfin Siomai', category: 'siomai', unitPrice: 10, weight: 5 },
  { name: 'Special Siomai', category: 'siomai', unitPrice: 12, weight: 4 },
  { name: 'Special Crab Siomai', category: 'siomai', unitPrice: 12, weight: 3 },
  { name: 'Toasted Garlic', category: 'add-ons', unitPrice: 5, weight: 10 },
  { name: 'Extra Chili Sauce', category: 'add-ons', unitPrice: 5, weight: 10 },
];

function calcTotal(productName, category, unitPrice, qty) {
  if (category === 'siomai' || productName.toLowerCase().includes('siomai')) {
    const promoBundles = Math.floor(qty / 3);
    const remainder = qty % 3;
    return promoBundles * 20 + remainder * unitPrice;
  }
  return qty * unitPrice;
}

function getRandomItem() {
  const totalWeight = menuProducts.reduce((sum, p) => sum + p.weight, 0);
  let random = Math.random() * totalWeight;
  for (const product of menuProducts) {
    if (random < product.weight) return product;
    random -= product.weight;
  }
  return menuProducts[0];
}

async function seedRecentSales() {
  console.log('🚀 Starting 30-Day Rolling Sales Seeding for Dashboard & Forecasting (Aug 30 - Sep 28, 2026)...');

  // 1. Clean up previous synthetic TXN- batches to avoid duplicates
  console.log('🧹 Clearing previous synthetic TXN- sales from Supabase...');
  const { error: delErr } = await supabase.from('sales').delete().like('transaction_id', 'TXN-%');
  if (delErr) {
    console.warn('⚠️ Delete warning:', delErr.message);
  } else {
    console.log('✅ Cleaned up previous seeded test records.');
  }

  const recordsToInsert = [];
  const startDay = new Date(2026, 7, 30); // August 30, 2026 (30 days ago)
  const endDay = new Date(2026, 8, 28);    // September 28, 2026 (Today)

  let cur = new Date(startDay);
  let txnCounter = 1001;

  while (cur <= endDay) {
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, '0');
    const dd = String(cur.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayOfWeek = cur.getDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6 || dayOfWeek === 5; // Fri, Sat, Sun higher demand

    // Active vendors for this day (6 to 10 vendors out on shifts)
    const activeVendorCount = isWeekend ? 8 + Math.floor(Math.random() * 4) : 5 + Math.floor(Math.random() * 3);
    const shuffledVendors = [...vendors].sort(() => 0.5 - Math.random()).slice(0, activeVendorCount);

    for (const vendor of shuffledVendors) {
      // 3 to 6 transactions per cart per day
      const txnCount = isWeekend ? 4 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 3);

      for (let t = 0; t < txnCount; t++) {
        const txnId = `TXN-${yyyy}${mm}${dd}-${String(txnCounter++).padStart(5, '0')}`;
        const paymentType = Math.random() < 0.8 ? 'cash' : 'gcash';

        // 1 to 2 items per order
        const itemCount = Math.random() < 0.75 ? 1 : 2;
        for (let k = 0; k < itemCount; k++) {
          const product = getRandomItem();
          // Popular quantities: 3 (1 promo), 4, 6 (2 promos), 2, 5
          const qtyChoices = product.category === 'siomai' ? [3, 3, 3, 4, 6, 2, 5, 1] : [1, 2, 1, 2];
          const qty = qtyChoices[Math.floor(Math.random() * qtyChoices.length)];
          const total = calcTotal(product.name, product.category, product.unitPrice, qty);

          recordsToInsert.push({
            date: dateStr,
            product: product.name,
            quantity: qty,
            unit_price: product.unitPrice,
            total: total,
            payment_type: paymentType,
            user_id: vendor.id,
            transaction_id: txnId,
          });
        }
      }
    }

    cur.setDate(cur.getDate() + 1);
  }

  console.log(`📦 Generated ${recordsToInsert.length} sales rows across 30 operating days up to today (Sep 28, 2026).`);

  // Insert in batches of 100 to Supabase
  const batchSize = 100;
  for (let i = 0; i < recordsToInsert.length; i += batchSize) {
    const batch = recordsToInsert.slice(i, i + batchSize);
    const { error } = await supabase.from('sales').insert(batch);
    if (error) {
      console.error(`❌ Error inserting batch ${Math.floor(i / batchSize) + 1}:`, error);
    } else {
      console.log(`✅ Batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(recordsToInsert.length / batchSize)} inserted (${batch.length} rows)`);
    }
  }

  console.log('🎉 30-day sales data seeded successfully! Querying summary...');
  const { data: recentSales } = await supabase
    .from('sales')
    .select('id, date, total')
    .gte('date', '2026-08-30')
    .lte('date', '2026-09-28');

  const totalRev = (recentSales || []).reduce((sum, s) => sum + Number(s.total || 0), 0);
  console.log(`📊 Summary of Seeded Data:`);
  console.log(`   Total Records (Aug 30 - Sep 28): ${recentSales?.length || 0}`);
  console.log(`   Total Revenue Generated: ₱${totalRev.toLocaleString()}`);
  console.log(`   Avg Daily Revenue: ₱${Math.round(totalRev / 30).toLocaleString()}/day`);

  // Query last 10 days specifically for Dashboard & Reports
  const { data: last10DaysSales } = await supabase
    .from('sales')
    .select('date, total')
    .gte('date', '2026-09-19')
    .lte('date', '2026-09-28');

  const last10Rev = (last10DaysSales || []).reduce((sum, s) => sum + Number(s.total || 0), 0);
  console.log(`   Last 10 Days Records (Dashboard Chart Window): ${last10DaysSales?.length || 0}`);
  console.log(`   Last 10 Days Revenue: ₱${last10Rev.toLocaleString()}`);
}

seedRecentSales().catch(console.error);
