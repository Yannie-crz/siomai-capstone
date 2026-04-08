# Vendor Account Data Synchronization

## Overview
The vendor account now displays completely dynamic, real-time data that syncs with the admin account. All changes made by the admin are instantly reflected in the vendor dashboard.

## What's Dynamic

### Vendor Dashboard Display
When a vendor logs in, they now see:

1. **Today's Sales** - Only their own sales transactions
2. **Transactions Count** - Only their transactions from today
3. **Transaction List** - Shows only their recorded sales with payment details
4. **Low Stock Items** - Real-time inventory alerts (all items shown for awareness)
5. **Current Location** - Their own active location
6. **Revenue Metrics** - Calculated from their transactions only

### Real-Time Synchronization
- **Socket.io Integration**: All data updates broadcast in real-time via WebSocket
- **LiveInventory Updates**: When admin updates inventory, vendors see it immediately
- **Sale Tracking**: When sales are recorded anywhere, vendor sees their transactions update
- **Location Tracking**: Vendor's location updates are instantly visible to admin

## How It Works

### AppContext Changes
The `AppContext.tsx` now filters data based on user role:

```typescript
// For vendors: filter by their userId
const todaySalesByUser = isVendor && currentUser 
  ? sales.filter((s) => getDateOnly(s.date) === TODAY && s.userId === currentUser.id)
    .reduce((sum, s) => sum + s.total, 0)
  : todaySalesAll;
```

### Data Source
- **Sales Data**: Filtered by `userId` field  
- **Transaction Count**: Only seller's transactions
- **Inventory**: Shared across all vendors (read-only for visibility)
- **Locations**: Each vendor sees their own location history

## Backend Tracking

### Sales Endpoint Captures:
- `user_id` - Automatically set to current authenticated user
- `date` - Transaction timestamp
- `product` - Item sold
- `quantity` - Amount sold
- `unit_price` / `total` - Pricing information

### Location Endpoint Captures:
- `user_id` - Vendor's ID
- `lat` / `lng` - GPS coordinates
- `location` - Location name
- `coordinates` - Full coordinate string
- `status` - Active/Inactive status

## Admin View
Admins continue to see:
- **All Sales** across all vendors
- **All Expenses** from all locations
- **All Inventory** across the system
- **Cart Tracker**: Live tracking of all vendors with their paths
- **Forecasting**: System-wide trend analysis

## Testing the Sync

1. Log in as admin at `/login`
2. Record a sale or update inventory in Admin view
3. Log in as vendor in a new browser tab/window  
4. Changes are instantly reflected in vendor dashboard
5. Log back to admin - vendor's sales appear in admin reports

## Key Updates Made

### Files Modified:
- `src/app/context/AppContext.tsx` - Added vendor-specific data filtering
- `src/app/pages/Dashboard.tsx` - Updated AI insights to use real data
- `src/app/pages/Forecasting.tsx` - Fixed syntax and made insights dynamic

### Real-Time Events
All socket.io events now properly update vendor views:
- `sales:created` - New sale appears immediately
- `inventory:updated` - Stock changes broadcast to all clients
- `location:update` - Location changes visible to admin
- `expenses:created` - Expense notifications
