const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const vendors = [
  { id: 9, name: 'Edrei Josh Cruz' },
  { id: 7, name: 'Ian Niel Huevos' },
  { id: 6, name: 'Mia Allysa Bretana' },
  { id: 38, name: 'Carlos Hilado' },
  { id: 8, name: 'Trix Justin' },
  { id: 10, name: 'Mark Jason Cruz' },
  { id: 11, name: 'John Cholo Pingcale' },
  { id: 12, name: 'Cyril Jon Doromal' },
  { id: 13, name: 'Joseph Anthony Soberano' },
  { id: 16, name: 'Nico Jyro Cruz' },
  { id: 17, name: 'Arianne Celso' },
  { id: 18, name: 'Jhorom Gulapan' },
  { id: 36, name: 'Bea Nicor' },
  { id: 37, name: 'Althea Pantog' },
];

const menuProducts = [
  { name: 'Pork Siomai', category: 'siomai', unitPrice: 8, weight: 35 },
  { name: 'Beef Siomai', category: 'siomai', unitPrice: 10, weight: 25 },
  { name: 'Chicken Siomai', category: 'siomai', unitPrice: 8, weight: 15 },
  { name: 'Japanese Siomai', category: 'siomai', unitPrice: 10, weight: 12 },
  { name: 'Shrimp Siomai', category: 'siomai', unitPrice: 10, weight: 5 },
  { name: 'Sharkfin Siomai', category: 'siomai', unitPrice: 10, weight: 5 },
  { name: 'Special Siomai', category: 'siomai', unitPrice: 12, weight: 3 },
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
  console.log('🚀 Starting 15-Day Rolling Sales Seeding for Forecasting (Aug 18 - Sep 1, 2026)...');

  const recordsToInsert = [];
  const startDay = new Date(2026, 7, 18); // August 18, 2026
  const endDay = new Date(2026, 8, 1);    // September 1, 2026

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
    const activeVendorCount = isWeekend ? 9 + Math.floor(Math.random() * 4) : 6 + Math.floor(Math.random() * 3);
    const shuffledVendors = [...vendors].sort(() => 0.5 - Math.random()).slice(0, activeVendorCount);

    for (const vendor of shuffledVendors) {
      // 3 to 7 transactions per cart per day
      const txnCount = isWeekend ? 5 + Math.floor(Math.random() * 4) : 3 + Math.floor(Math.random() * 3);

      for (let t = 0; t < txnCount; t++) {
        const txnId = `TXN-${yyyy}${mm}${dd}-${String(txnCounter++).padStart(5, '0')}`;
        const paymentType = Math.random() < 0.82 ? 'cash' : 'gcash';

        // 1 to 3 items per customer order
        const itemCount = Math.random() < 0.7 ? 1 : Math.random() < 0.9 ? 2 : 3;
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

  console.log(`📦 Generated ${recordsToInsert.length} sales rows across 15 operating days.`);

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

  console.log('🎉 15-day sales data seeded successfully! Querying summary...');
  const { data: recentSales } = await supabase
    .from('sales')
    .select('id, date, total')
    .gte('date', '2026-08-18')
    .lte('date', '2026-09-01');

  const totalRev = (recentSales || []).reduce((sum, s) => sum + Number(s.total || 0), 0);
  console.log(`📊 Summary of Seeded Data:`);
  console.log(`   Total Records (Aug 18 - Sep 1): ${recentSales?.length || 0}`);
  console.log(`   Total Revenue Generated: ₱${totalRev.toLocaleString()}`);
  console.log(`   Avg Daily Revenue: ₱${Math.round(totalRev / 15).toLocaleString()}/day`);
}

seedRecentSales().catch(console.error);
