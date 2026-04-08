// Mock data for Food Cart Management System
// All dates are computed relative to today for usability

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function shortDate(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const inventoryItems = [
  { id: 1, name: "Pork Siomai", category: "siomai", beginningStock: 200, currentStock: 45, reorderLevel: 50, unit: "pcs", price: 8 },
  { id: 2, name: "Shrimp Siomai", category: "siomai", beginningStock: 150, currentStock: 30, reorderLevel: 40, unit: "pcs", price: 10 },
  { id: 3, name: "Beef Siomai", category: "siomai", beginningStock: 120, currentStock: 70, reorderLevel: 30, unit: "pcs", price: 10 },
  { id: 4, name: "Special Siomai", category: "siomai", beginningStock: 100, currentStock: 60, reorderLevel: 25, unit: "pcs", price: 12 },
  { id: 5, name: "Chili Garlic Sauce", category: "sauce", beginningStock: 30, currentStock: 12, reorderLevel: 10, unit: "bottles", price: 25 },
  { id: 6, name: "Soy Sauce", category: "sauce", beginningStock: 20, currentStock: 18, reorderLevel: 5, unit: "bottles", price: 15 },
  { id: 7, name: "Toasted Garlic", category: "add-ons", beginningStock: 50, currentStock: 35, reorderLevel: 15, unit: "packs", price: 5 },
  { id: 8, name: "Styrofoam Cups", category: "supplies", beginningStock: 500, currentStock: 120, reorderLevel: 100, unit: "pcs", price: 2 },
  { id: 9, name: "Plastic Bags", category: "supplies", beginningStock: 1000, currentStock: 400, reorderLevel: 200, unit: "pcs", price: 0.5 },
  { id: 10, name: "Bamboo Sticks", category: "supplies", beginningStock: 300, currentStock: 25, reorderLevel: 50, unit: "packs", price: 10 },
];

export const salesTransactions = [
  { id: 1, date: daysAgo(0), product: "Pork Siomai", quantity: 50, unitPrice: 8, total: 400, paymentType: "cash" },
  { id: 2, date: daysAgo(0), product: "Shrimp Siomai", quantity: 30, unitPrice: 10, total: 300, paymentType: "gcash" },
  { id: 3, date: daysAgo(0), product: "Beef Siomai", quantity: 20, unitPrice: 10, total: 200, paymentType: "cash" },
  { id: 4, date: daysAgo(1), product: "Pork Siomai", quantity: 60, unitPrice: 8, total: 480, paymentType: "cash" },
  { id: 5, date: daysAgo(1), product: "Special Siomai", quantity: 25, unitPrice: 12, total: 300, paymentType: "gcash" },
  { id: 6, date: daysAgo(1), product: "Shrimp Siomai", quantity: 40, unitPrice: 10, total: 400, paymentType: "cash" },
  { id: 7, date: daysAgo(2), product: "Pork Siomai", quantity: 55, unitPrice: 8, total: 440, paymentType: "cash" },
  { id: 8, date: daysAgo(2), product: "Beef Siomai", quantity: 35, unitPrice: 10, total: 350, paymentType: "gcash" },
  { id: 9, date: daysAgo(3), product: "Special Siomai", quantity: 30, unitPrice: 12, total: 360, paymentType: "cash" },
  { id: 10, date: daysAgo(3), product: "Pork Siomai", quantity: 70, unitPrice: 8, total: 560, paymentType: "cash" },
  { id: 11, date: daysAgo(4), product: "Shrimp Siomai", quantity: 45, unitPrice: 10, total: 450, paymentType: "gcash" },
  { id: 12, date: daysAgo(4), product: "Beef Siomai", quantity: 30, unitPrice: 10, total: 300, paymentType: "cash" },
];

export const dailySalesData = [
  { date: shortDate(9), sales: 980 },
  { date: shortDate(8), sales: 1120 },
  { date: shortDate(7), sales: 875 },
  { date: shortDate(6), sales: 1340 },
  { date: shortDate(5), sales: 1050 },
  { date: shortDate(4), sales: 750 },
  { date: shortDate(3), sales: 920 },
  { date: shortDate(2), sales: 790 },
  { date: shortDate(1), sales: 1180 },
  { date: shortDate(0), sales: 900 },
];

export const bestSellingProducts = [
  { product: "Pork Siomai", sold: 235 },
  { product: "Shrimp Siomai", sold: 115 },
  { product: "Beef Siomai", sold: 85 },
  { product: "Special", sold: 55 },
  { product: "Add-ons", sold: 40 },
];

export const expenseBreakdown = [
  { name: "Ingredients", value: 3200, color: "#f97316" },
  { name: "Transportation", value: 800, color: "#ef4444" },
  { name: "Rent/Space", value: 600, color: "#fb923c" },
  { name: "Ice & Utilities", value: 350, color: "#fbbf24" },
  { name: "Packaging", value: 250, color: "#a3a3a3" },
];

export const expenseRecords = [
  { id: 1, date: daysAgo(0), category: "Ingredients", description: "Pork & Shrimp Siomai ingredients", amount: 850 },
  { id: 2, date: daysAgo(0), category: "Ice & Utilities", description: "Ice for food cooling", amount: 80 },
  { id: 3, date: daysAgo(1), category: "Transportation", description: "Fare and fuel", amount: 200 },
  { id: 4, date: daysAgo(1), category: "Packaging", description: "Styrofoam cups & bags", amount: 150 },
  { id: 5, date: daysAgo(2), category: "Rent/Space", description: "Daily cart space rental", amount: 300 },
  { id: 6, date: daysAgo(2), category: "Ingredients", description: "Sauces and condiments", amount: 200 },
  { id: 7, date: daysAgo(3), category: "Transportation", description: "Fare to market", amount: 150 },
  { id: 8, date: daysAgo(3), category: "Ingredients", description: "Bamboo sticks & supplies", amount: 180 },
];

export const forecastData = [
  { date: shortDate(5), historical: 1050, predicted: 1000 },
  { date: shortDate(4), historical: 750, predicted: 800 },
  { date: shortDate(3), historical: 920, predicted: 900 },
  { date: shortDate(2), historical: 790, predicted: 820 },
  { date: shortDate(1), historical: 1180, predicted: 1100 },
  { date: shortDate(0), historical: 900, predicted: 920 },
  { date: shortDate(-1), historical: null, predicted: 950 },
  { date: shortDate(-2), historical: null, predicted: 1020 },
  { date: shortDate(-3), historical: null, predicted: 1150 },
  { date: shortDate(-4), historical: null, predicted: 1280 },
];

export const locationHistory = [
  { id: 1, date: daysAgo(0), location: "SM North EDSA", coordinates: "14.6565° N, 121.0322° E", sales: 900, status: "active" },
  { id: 2, date: daysAgo(1), location: "Trinoma Mall", coordinates: "14.6565° N, 121.0334° E", sales: 1180, status: "inactive" },
  { id: 3, date: daysAgo(2), location: "Quezon Ave. Corner", coordinates: "14.6500° N, 121.0200° E", sales: 790, status: "inactive" },
  { id: 4, date: daysAgo(3), location: "Commonwealth Market", coordinates: "14.6800° N, 121.0600° E", sales: 920, status: "inactive" },
  { id: 5, date: daysAgo(4), location: "SM North EDSA", coordinates: "14.6565° N, 121.0322° E", sales: 750, status: "inactive" },
];

export const revenueByLocation = [
  { location: "SM North EDSA", revenue: 4250 },
  { location: "Trinoma Mall", revenue: 3800 },
  { location: "Quezon Ave.", revenue: 2900 },
  { location: "Commonwealth", revenue: 2100 },
  { location: "Fairview Park", revenue: 1800 },
];

export const suppliers = [
  {
    id: 1,
    name: "Juan's Siomai Supply",
    contact: "09171234567",
    email: "juan@siomaisupply.com",
    address: "Divisoria, Manila",
    products: ["Pork Siomai", "Beef Siomai"],
    priceList: { "Pork Siomai (per 100pcs)": 450, "Beef Siomai (per 100pcs)": 550 },
    lastOrderDate: daysAgo(3),
    rating: 4.5,
  },
  {
    id: 2,
    name: "Maria's Fresh Dimsum",
    contact: "09189876543",
    email: "maria@freshdimsum.com",
    address: "Binondo, Manila",
    products: ["Shrimp Siomai", "Special Siomai"],
    priceList: { "Shrimp Siomai (per 100pcs)": 620, "Special Siomai (per 100pcs)": 700 },
    lastOrderDate: daysAgo(2),
    rating: 4.8,
  },
  {
    id: 3,
    name: "Golden Sauce Co.",
    contact: "09201112233",
    email: "golden@sauceco.com",
    address: "Caloocan, Metro Manila",
    products: ["Chili Garlic Sauce", "Soy Sauce"],
    priceList: { "Chili Garlic (per bottle)": 22, "Soy Sauce (per bottle)": 12 },
    lastOrderDate: daysAgo(6),
    rating: 4.2,
  },
  {
    id: 4,
    name: "PackRight Supplies",
    contact: "09334445566",
    email: "info@packright.com",
    address: "Quezon City",
    products: ["Styrofoam Cups", "Plastic Bags", "Bamboo Sticks"],
    priceList: { "Styrofoam Cups (per 100)": 180, "Plastic Bags (per 100)": 45, "Bamboo Sticks (per pack)": 8 },
    lastOrderDate: daysAgo(1),
    rating: 4.0,
  },
];

export const notifications = [
  { id: 1, message: "Bamboo Sticks stock critically low (25 packs)", type: "warning", time: "10 min ago" },
  { id: 2, message: "Pork Siomai below reorder level (45 pcs)", type: "danger", time: "1 hr ago" },
  { id: 3, message: "Today's sales target reached ₱900!", type: "success", time: "2 hrs ago" },
  { id: 4, message: "New purchase order from Juan's Supply confirmed", type: "info", time: "3 hrs ago" },
];
