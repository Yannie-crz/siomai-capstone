const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const DB_PATH = path.join(__dirname, "siomaicart.db");

const db = new sqlite3.Database(DB_PATH);

function init() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT,
        initials TEXT,
        title TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        lat REAL,
        lng REAL,
        location TEXT,
        coordinates TEXT,
        sales REAL DEFAULT 0,
        status TEXT DEFAULT 'inactive',
        updatedAt TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        category TEXT,
        beginningStock INTEGER,
        currentStock INTEGER,
        reorderLevel INTEGER,
        unit TEXT,
        price REAL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        product TEXT,
        quantity INTEGER,
        unitPrice REAL,
        total REAL,
        paymentType TEXT,
        userId INTEGER
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        category TEXT,
        description TEXT,
        amount REAL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        contact TEXT,
        email TEXT,
        address TEXT,
        products TEXT,
        priceList TEXT,
        lastOrderDate TEXT,
        rating REAL
      )
    `);

    // Add location_history table to record movement path per user
    db.run(`
      CREATE TABLE IF NOT EXISTS location_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        lat REAL,
        lng REAL,
        location TEXT,
        coordinates TEXT,
        sales REAL DEFAULT 0,
        status TEXT DEFAULT 'inactive',
        createdAt TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS user_preferences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER UNIQUE,
        notification_prefs TEXT,
        updated_at TEXT
      )
    `);

    // Migrate: add userId to sales table if missing (sqlite supports ADD COLUMN)
    db.get(`PRAGMA table_info(sales)`, (err, info) => {
      // simple check: try to add column; if exists, ignore error
      db.run(`ALTER TABLE sales ADD COLUMN userId INTEGER`, (aerr) => {});
    });

    // Seed demo users if empty
    db.get(`SELECT COUNT(1) as cnt FROM users`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare(`INSERT INTO users (name,email,password,role,initials,title) VALUES (?,?,?,?,?,?)`);
        stmt.run("Alexander De Asis", "alexander@bcdsiomai.com", "admin123", "admin", "AD", "Owner / Admin");
        stmt.run("Edrei Josh Cruz", "edrei@bcdsiomai.com", "vendor123", "vendor", "EJ", "Cart Vendor");
        stmt.finalize(() => console.log("Seeded users"));
      }
    });

    // Seed a vendor location
    db.get(`SELECT COUNT(1) as cnt FROM locations`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const now = new Date().toISOString();
        const stmt = db.prepare(`INSERT INTO locations (userId,lat,lng,location,coordinates,status,updatedAt) VALUES (?,?,?,?,?,?,?)`);
        // Bacolod City, Negros Occidental approximate coords
        stmt.run(2, 10.6760, 122.9450, 'Bacolod City, Negros Occidental', '10.6760,122.9450', 'active', now);
        stmt.finalize(() => console.log("Seeded locations"));
      }
    });

    // Seed inventory, sales, expenses if empty
    db.get(`SELECT COUNT(1) as cnt FROM inventory`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare(`INSERT INTO inventory (name,category,beginningStock,currentStock,reorderLevel,unit,price) VALUES (?,?,?,?,?,?,?)`);
        stmt.run('Siomai Pack', 'Food', 100, 100, 10, 'pcs', 50.0);
        stmt.run('Soy Sauce', 'Condiment', 50, 50, 5, 'bottle', 20.0);
        stmt.finalize(() => console.log('Seeded inventory'));
      }
    });

    db.get(`SELECT COUNT(1) as cnt FROM sales`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare(`INSERT INTO sales (date,product,quantity,unitPrice,total,paymentType) VALUES (?,?,?,?,?,?)`);
        const now = new Date().toISOString();
        stmt.run(now, 'Siomai Pack', 2, 50.0, 100.0, 'cash');
        stmt.finalize(() => console.log('Seeded sales'));
      }
    });

    db.get(`SELECT COUNT(1) as cnt FROM expenses`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare(`INSERT INTO expenses (date,category,description,amount) VALUES (?,?,?,?)`);
        const now = new Date().toISOString();
        stmt.run(now, 'Supplies', 'Purchased wrappers', 200.0);
        stmt.finalize(() => console.log('Seeded expenses'));
      }
    });

    db.get(`SELECT COUNT(1) as cnt FROM suppliers`, (err, row) => {
      if (err) return console.error(err);
      if (row.cnt === 0) {
        const stmt = db.prepare(`INSERT INTO suppliers (name,contact,email,address,products,priceList,lastOrderDate,rating) VALUES (?,?,?,?,?,?,?,?)`);
        stmt.run('Fresh Supplies Co.', '09171234567', 'sales@freshsupplies.ph', 'Bacolod City', JSON.stringify(['Siomai Pack','Soy Sauce']), JSON.stringify({ 'Siomai Pack': 45, 'Soy Sauce': 18 }), new Date().toISOString(), 4.5);
        stmt.run('Wholesale Goods', '09179876543', 'info@wholesale.ph', 'Talisay', JSON.stringify(['Siomai Pack','Wrappers']), JSON.stringify({ 'Siomai Pack': 47, 'Wrappers': 150 }), new Date().toISOString(), 4.0);
        stmt.finalize(() => console.log('Seeded suppliers'));
      }
    });
  });
}

module.exports = { db, init };
