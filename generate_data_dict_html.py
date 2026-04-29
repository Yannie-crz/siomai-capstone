#!/usr/bin/env python3
"""
Generate Data Dictionary as HTML (printable/exportable)
"""

def create_data_dictionary_html():
    html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BCD SIOMAI - Data Dictionary</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: Arial, sans-serif;
            line-height: 1.4;
            color: #333;
            background: white;
            padding: 20px;
        }
        .page-break { page-break-after: always; }
        .container { max-width: 1200px; margin: 0 auto; }

        h1 {
            color: #2C3E50;
            text-align: center;
            margin-bottom: 10px;
            font-size: 28px;
            border-bottom: 3px solid #2C3E50;
            padding-bottom: 10px;
        }

        h2 {
            color: white;
            background: #0D47A1;
            padding: 12px;
            margin-top: 25px;
            margin-bottom: 15px;
            font-size: 18px;
            border-radius: 3px;
        }

        h3 {
            color: #0D47A1;
            margin-top: 20px;
            margin-bottom: 10px;
            font-size: 15px;
            border-left: 4px solid #0D47A1;
            padding-left: 10px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 12px;
        }

        th {
            background: #C8E6C9;
            color: #1B5E20;
            padding: 10px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #1B5E20;
        }

        td {
            padding: 10px;
            border: 1px solid #ddd;
            background: white;
        }

        tr:nth-child(even) td { background: #F9F9F9; }

        .pk { background: #FFF9C4; font-weight: bold; }
        .fk { background: #FFCCBC; }
        .uk { background: #C8E6C9; }

        .info-box {
            background: #E3F2FD;
            border-left: 4px solid #0D47A1;
            padding: 12px;
            margin: 15px 0;
            font-size: 12px;
        }

        .legend {
            display: flex;
            gap: 30px;
            margin: 20px 0;
            flex-wrap: wrap;
            font-size: 12px;
        }

        .legend-item {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .legend-box {
            width: 30px;
            height: 30px;
            border: 1px solid #999;
        }

        .toc {
            background: #F5F5F5;
            padding: 15px;
            margin-bottom: 30px;
            border-left: 4px solid #2C3E50;
        }

        .toc h3 { margin-top: 0; }
        .toc ul { list-style: none; margin-left: 20px; }
        .toc li { margin: 5px 0; }
        .toc a { color: #0D47A1; text-decoration: none; }
        .toc a:hover { text-decoration: underline; }

        .metadata {
            text-align: center;
            color: #777;
            font-size: 11px;
            margin-bottom: 20px;
            padding: 10px;
            background: #F5F5F5;
            border-radius: 3px;
        }

        code {
            background: #F4F4F4;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 11px;
        }

        .constraint {
            background: #FFF3E0;
            border-left: 4px solid #F57F17;
            padding: 10px;
            margin: 10px 0;
            font-size: 12px;
        }

        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>BCD SIOMAI - DATA DICTIONARY v1.0</h1>
        <div class="metadata">
            System: Bacolod City Delivery (BCD) Siomai | Version: 1.0 | Last Updated: 2026-04-23 | Database: Supabase PostgreSQL
        </div>

        <div class="toc">
            <h3>TABLE OF CONTENTS</h3>
            <ul>
                <li><a href="#section1">1. Users & Authentication</a></li>
                <li><a href="#section2">2. Carts & Vehicles</a></li>
                <li><a href="#section3">3. Inventory & Products</a></li>
                <li><a href="#section4">4. Sales & Transactions</a></li>
                <li><a href="#section5">5. Dispatch & Reconciliation</a></li>
                <li><a href="#section6">6. Location Tracking</a></li>
                <li><a href="#section7">7. Expenses</a></li>
                <li><a href="#section8">8. Additional Data Stores</a></li>
            </ul>
        </div>

        <div class="legend">
            <div class="legend-item">
                <div class="legend-box pk"></div>
                <span><strong>PK</strong> = Primary Key (Unique identifier)</span>
            </div>
            <div class="legend-item">
                <div class="legend-box fk"></div>
                <span><strong>FK</strong> = Foreign Key (References other table)</span>
            </div>
            <div class="legend-item">
                <div class="legend-box uk"></div>
                <span><strong>UK</strong> = Unique Key (Unique constraint)</span>
            </div>
        </div>

        <!-- Section 1: Users -->
        <div id="section1"></div>
        <h2>1. USERS & AUTHENTICATION</h2>

        <h3>Table: users</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Store user accounts, roles, authentication data<br>
            <strong>Records:</strong> Admin (1), Vendors (5-20)<br>
            <strong>Primary Key:</strong> user_id (UUID)<br>
            <strong>Unique Keys:</strong> email
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Nullable</th>
                    <th>Default</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">user_id</td>
                    <td>UUID</td>
                    <td>NO</td>
                    <td>uuid_generate_v4()</td>
                    <td>Unique user identifier (Primary Key)</td>
                </tr>
                <tr>
                    <td>email</td>
                    <td>VARCHAR(255)</td>
                    <td>NO</td>
                    <td>-</td>
                    <td>Email address for login (UNIQUE)</td>
                </tr>
                <tr>
                    <td>password</td>
                    <td>VARCHAR(255)</td>
                    <td>NO</td>
                    <td>-</td>
                    <td>bcrypt hashed password (never store plain text)</td>
                </tr>
                <tr>
                    <td>password_salt</td>
                    <td>VARCHAR(255)</td>
                    <td>NO</td>
                    <td>-</td>
                    <td>Salt for password hashing</td>
                </tr>
                <tr>
                    <td>full_name</td>
                    <td>VARCHAR(255)</td>
                    <td>YES</td>
                    <td>NULL</td>
                    <td>User's full name</td>
                </tr>
                <tr>
                    <td>phone</td>
                    <td>VARCHAR(20)</td>
                    <td>YES</td>
                    <td>NULL</td>
                    <td>Phone number for notifications</td>
                </tr>
                <tr>
                    <td>role</td>
                    <td>ENUM</td>
                    <td>NO</td>
                    <td>'vendor'</td>
                    <td>User role: 'admin' or 'vendor'</td>
                </tr>
                <tr>
                    <td>status</td>
                    <td>ENUM</td>
                    <td>NO</td>
                    <td>'active'</td>
                    <td>Account status: 'active', 'inactive', 'suspended'</td>
                </tr>
                <tr>
                    <td>created_at</td>
                    <td>TIMESTAMP</td>
                    <td>NO</td>
                    <td>CURRENT_TIMESTAMP</td>
                    <td>Account creation timestamp</td>
                </tr>
                <tr>
                    <td>updated_at</td>
                    <td>TIMESTAMP</td>
                    <td>NO</td>
                    <td>CURRENT_TIMESTAMP</td>
                    <td>Last update timestamp</td>
                </tr>
            </tbody>
        </table>

        <div class="constraint">
            <strong>Constraints:</strong><br>
            • email must be valid email format<br>
            • password minimum 8 characters<br>
            • role must be 'admin' or 'vendor'
        </div>

        <div class="page-break"></div>

        <!-- Section 2: Carts -->
        <div id="section2"></div>
        <h2>2. CARTS & VEHICLES</h2>

        <h3>Table: carts</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Store vendor cart/vehicle information<br>
            <strong>Records:</strong> 15-30 carts per vendor<br>
            <strong>Primary Key:</strong> cart_id (UUID)<br>
            <strong>Foreign Keys:</strong> vendor_id → users(user_id)
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">cart_id</td>
                    <td>UUID</td>
                    <td>Unique cart identifier (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">vendor_id</td>
                    <td>UUID</td>
                    <td>Reference to vendor owner (Foreign Key)</td>
                </tr>
                <tr>
                    <td>cart_number</td>
                    <td>VARCHAR(50)</td>
                    <td>Physical cart number/plate (UNIQUE)</td>
                </tr>
                <tr>
                    <td>cart_name</td>
                    <td>VARCHAR(100)</td>
                    <td>Custom cart name for identification</td>
                </tr>
                <tr>
                    <td>capacity_items</td>
                    <td>INT</td>
                    <td>Maximum number of items cart can hold</td>
                </tr>
                <tr>
                    <td>capacity_weight_kg</td>
                    <td>DECIMAL(8,2)</td>
                    <td>Maximum weight capacity in kg</td>
                </tr>
                <tr>
                    <td>status</td>
                    <td>ENUM</td>
                    <td>Cart status: 'active', 'inactive', 'maintenance', 'retired'</td>
                </tr>
                <tr>
                    <td>created_at</td>
                    <td>TIMESTAMP</td>
                    <td>Cart registration timestamp</td>
                </tr>
                <tr>
                    <td>updated_at</td>
                    <td>TIMESTAMP</td>
                    <td>Last update timestamp</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Section 3: Inventory -->
        <div id="section3"></div>
        <h2>3. INVENTORY & PRODUCTS</h2>

        <h3>Table: inventory</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Store product catalog and current stock levels<br>
            <strong>Records:</strong> 50-200 products<br>
            <strong>Primary Key:</strong> product_id (UUID)
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">product_id</td>
                    <td>UUID</td>
                    <td>Unique product identifier (Primary Key)</td>
                </tr>
                <tr>
                    <td class="uk">product_code</td>
                    <td>VARCHAR(50)</td>
                    <td>SKU - Stock Keeping Unit (UNIQUE)</td>
                </tr>
                <tr>
                    <td>product_name</td>
                    <td>VARCHAR(255)</td>
                    <td>Product name (e.g., "Hakao Fried Siomai")</td>
                </tr>
                <tr>
                    <td>description</td>
                    <td>TEXT</td>
                    <td>Detailed product description</td>
                </tr>
                <tr>
                    <td>category</td>
                    <td>VARCHAR(100)</td>
                    <td>Product category: 'siomai', 'noodles', 'drinks', 'sides'</td>
                </tr>
                <tr>
                    <td>unit_price</td>
                    <td>DECIMAL(10,2)</td>
                    <td>Selling price per unit (in PHP)</td>
                </tr>
                <tr>
                    <td>current_stock</td>
                    <td>INT</td>
                    <td>Current quantity in stock (updated in real-time)</td>
                </tr>
                <tr>
                    <td>min_stock_threshold</td>
                    <td>INT</td>
                    <td>Minimum stock before reorder alert</td>
                </tr>
                <tr>
                    <td>reorder_quantity</td>
                    <td>INT</td>
                    <td>Quantity to order when below threshold</td>
                </tr>
                <tr>
                    <td>status</td>
                    <td>ENUM</td>
                    <td>Product status: 'active', 'discontinued', 'seasonal'</td>
                </tr>
                <tr>
                    <td>created_at</td>
                    <td>TIMESTAMP</td>
                    <td>Product added date</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Section 4: Sales -->
        <div id="section4"></div>
        <h2>4. SALES & TRANSACTIONS</h2>

        <h3>Table: sales</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Record all sales transactions by vendors<br>
            <strong>Records:</strong> 100-500+ transactions/day<br>
            <strong>Primary Key:</strong> sale_id (UUID)<br>
            <strong>Foreign Keys:</strong> vendor_id, cart_id, product_id → users, carts, inventory
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">sale_id</td>
                    <td>UUID</td>
                    <td>Unique sale transaction ID (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">vendor_id</td>
                    <td>UUID</td>
                    <td>Vendor who made the sale (Foreign Key)</td>
                </tr>
                <tr>
                    <td class="fk">cart_id</td>
                    <td>UUID</td>
                    <td>Cart used for the sale (Foreign Key)</td>
                </tr>
                <tr>
                    <td class="fk">product_id</td>
                    <td>UUID</td>
                    <td>Product sold (Foreign Key)</td>
                </tr>
                <tr>
                    <td>quantity_sold</td>
                    <td>INT</td>
                    <td>Number of units sold</td>
                </tr>
                <tr>
                    <td>unit_price</td>
                    <td>DECIMAL(10,2)</td>
                    <td>Price per unit at time of sale</td>
                </tr>
                <tr>
                    <td>total_amount</td>
                    <td>DECIMAL(12,2)</td>
                    <td>quantity_sold × unit_price</td>
                </tr>
                <tr>
                    <td>payment_method</td>
                    <td>VARCHAR(50)</td>
                    <td>Payment method: 'cash', 'card', 'wallet', 'credit'</td>
                </tr>
                <tr>
                    <td>is_confirmed</td>
                    <td>BOOLEAN</td>
                    <td>Confirmation status (prevents double-counting)</td>
                </tr>
                <tr>
                    <td>created_at</td>
                    <td>TIMESTAMP</td>
                    <td>Sale timestamp (CRITICAL for reporting)</td>
                </tr>
            </tbody>
        </table>

        <div class="constraint">
            <strong>Triggers:</strong><br>
            • AFTER INSERT: Decrement inventory.current_stock by quantity_sold<br>
            • AFTER INSERT: CREATE associated dispatch_item record<br>
            • BEFORE INSERT: Validate cart_id belongs to vendor_id
        </div>

        <div class="page-break"></div>

        <!-- Section 5: Dispatch -->
        <div id="section5"></div>
        <h2>5. DISPATCH & RECONCILIATION</h2>

        <h3>Table: dispatches</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Manage daily cart load-outs and tracking<br>
            <strong>Records:</strong> 30-60 dispatch records/day<br>
            <strong>Status Flow:</strong> pending → approved → dispatched → returned → reconciled → archived
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">dispatch_id</td>
                    <td>UUID</td>
                    <td>Unique dispatch record ID (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">cart_id</td>
                    <td>UUID</td>
                    <td>Cart being dispatched (Foreign Key)</td>
                </tr>
                <tr>
                    <td class="fk">vendor_id</td>
                    <td>UUID</td>
                    <td>Vendor operating cart (Foreign Key)</td>
                </tr>
                <tr>
                    <td>dispatch_date</td>
                    <td>DATE</td>
                    <td>Date of dispatch</td>
                </tr>
                <tr>
                    <td>status</td>
                    <td>ENUM</td>
                    <td>Current state: pending, approved, dispatched, returned, reconciled, archived</td>
                </tr>
                <tr>
                    <td>expected_return_time</td>
                    <td>DATETIME</td>
                    <td>When vendor is expected to return</td>
                </tr>
                <tr>
                    <td>actual_return_time</td>
                    <td>DATETIME</td>
                    <td>When vendor actually returned</td>
                </tr>
                <tr>
                    <td>total_expected_revenue</td>
                    <td>DECIMAL(12,2)</td>
                    <td>Estimated revenue from dispatch</td>
                </tr>
                <tr>
                    <td>total_actual_revenue</td>
                    <td>DECIMAL(12,2)</td>
                    <td>Actual revenue realized</td>
                </tr>
                <tr>
                    <td>revenue_variance</td>
                    <td>DECIMAL(12,2)</td>
                    <td>Difference: expected - actual</td>
                </tr>
            </tbody>
        </table>

        <h3>Table: dispatch_items</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Track individual items loaded in dispatch and reconciliation<br>
            <strong>Records:</strong> 500-1000+ records/day (multiple items per dispatch)
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">dispatch_item_id</td>
                    <td>UUID</td>
                    <td>Unique record ID (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">dispatch_id</td>
                    <td>UUID</td>
                    <td>Parent dispatch (Foreign Key)</td>
                </tr>
                <tr>
                    <td class="fk">product_id</td>
                    <td>UUID</td>
                    <td>Product item (Foreign Key)</td>
                </tr>
                <tr>
                    <td>quantity_loaded</td>
                    <td>INT</td>
                    <td>Qty given to vendor at start</td>
                </tr>
                <tr>
                    <td>quantity_sold</td>
                    <td>INT</td>
                    <td>Qty confirmed sold by system</td>
                </tr>
                <tr>
                    <td>quantity_returned</td>
                    <td>INT</td>
                    <td>Qty returned unsold</td>
                </tr>
                <tr>
                    <td>quantity_used_personal</td>
                    <td>INT</td>
                    <td>Qty vendor used for personal/samples</td>
                </tr>
                <tr>
                    <td>quantity_lost</td>
                    <td>INT</td>
                    <td>Qty lost/damaged (discrepancy)</td>
                </tr>
                <tr>
                    <td>discrepancy_qty</td>
                    <td>INT</td>
                    <td>quantity_loaded - (sold + returned + used + lost)</td>
                </tr>
                <tr>
                    <td>reconciliation_status</td>
                    <td>ENUM</td>
                    <td>'pending', 'verified', 'flagged', 'adjusted'</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Section 6: Location -->
        <div id="section6"></div>
        <h2>6. LOCATION TRACKING</h2>

        <h3>Table: locations</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Real-time GPS tracking of vendors/carts<br>
            <strong>Records:</strong> 10,000+ records/day (continuous streaming)<br>
            <strong>Retention:</strong> Keep last 7 days in locations table; archive older data monthly
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">location_id</td>
                    <td>UUID</td>
                    <td>Unique location record (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">vendor_id</td>
                    <td>UUID</td>
                    <td>Vendor sending location (Foreign Key)</td>
                </tr>
                <tr>
                    <td class="fk">cart_id</td>
                    <td>UUID</td>
                    <td>Associated cart (Foreign Key)</td>
                </tr>
                <tr>
                    <td>latitude</td>
                    <td>DECIMAL(10,8)</td>
                    <td>GPS latitude (-90 to +90)</td>
                </tr>
                <tr>
                    <td>longitude</td>
                    <td>DECIMAL(11,8)</td>
                    <td>GPS longitude (-180 to +180)</td>
                </tr>
                <tr>
                    <td>accuracy_meters</td>
                    <td>FLOAT</td>
                    <td>GPS accuracy radius in meters</td>
                </tr>
                <tr>
                    <td>speed_kmh</td>
                    <td>FLOAT</td>
                    <td>Current speed in km/h</td>
                </tr>
                <tr>
                    <td>bearing_degrees</td>
                    <td>FLOAT</td>
                    <td>Direction heading (0-360 degrees)</td>
                </tr>
                <tr>
                    <td>quadrant_code</td>
                    <td>VARCHAR(10)</td>
                    <td>Calculated grid quadrant (e.g., "Q0305")</td>
                </tr>
                <tr>
                    <td>timestamp</td>
                    <td>TIMESTAMP</td>
                    <td>When location was recorded</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Section 7: Expenses -->
        <div id="section7"></div>
        <h2>7. EXPENSES</h2>

        <h3>Table: expenses</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Track operational expenses (gas, maintenance, supplies)<br>
            <strong>Records:</strong> 50-200 expense records/month
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">expense_id</td>
                    <td>UUID</td>
                    <td>Unique expense record (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">vendor_id</td>
                    <td>UUID</td>
                    <td>Vendor reporting expense (Foreign Key)</td>
                </tr>
                <tr>
                    <td>category</td>
                    <td>VARCHAR(100)</td>
                    <td>Category: 'fuel', 'maintenance', 'supplies', 'delivery', 'other'</td>
                </tr>
                <tr>
                    <td>amount_php</td>
                    <td>DECIMAL(10,2)</td>
                    <td>Amount in Philippine Peso</td>
                </tr>
                <tr>
                    <td>description</td>
                    <td>TEXT</td>
                    <td>Detailed description of expense</td>
                </tr>
                <tr>
                    <td>receipt_url</td>
                    <td>VARCHAR(500)</td>
                    <td>S3 path to receipt image</td>
                </tr>
                <tr>
                    <td>receipt_date</td>
                    <td>DATE</td>
                    <td>Date of expense transaction</td>
                </tr>
                <tr>
                    <td>approval_status</td>
                    <td>ENUM</td>
                    <td>'pending', 'approved', 'rejected', 'reimbursed'</td>
                </tr>
                <tr>
                    <td>reimbursement_date</td>
                    <td>DATE</td>
                    <td>When vendor received reimbursement</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Section 8: Additional -->
        <div id="section8"></div>
        <h2>8. ADDITIONAL DATA STORES</h2>

        <h3>Table: suppliers</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Store supplier information for restocking<br>
            <strong>Records:</strong> 5-10 suppliers
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">supplier_id</td>
                    <td>UUID</td>
                    <td>Unique supplier identifier (Primary Key)</td>
                </tr>
                <tr>
                    <td>supplier_name</td>
                    <td>VARCHAR(255)</td>
                    <td>Business name of supplier</td>
                </tr>
                <tr>
                    <td>contact_person</td>
                    <td>VARCHAR(255)</td>
                    <td>Main contact person name</td>
                </tr>
                <tr>
                    <td>phone</td>
                    <td>VARCHAR(20)</td>
                    <td>Contact phone number</td>
                </tr>
                <tr>
                    <td>email</td>
                    <td>VARCHAR(255)</td>
                    <td>Contact email</td>
                </tr>
                <tr>
                    <td>address</td>
                    <td>TEXT</td>
                    <td>Full supplier address</td>
                </tr>
                <tr>
                    <td>status</td>
                    <td>ENUM</td>
                    <td>'active', 'inactive', 'blacklisted'</td>
                </tr>
                <tr>
                    <td>rating</td>
                    <td>DECIMAL(3,2)</td>
                    <td>Supplier rating (1-5 stars)</td>
                </tr>
            </tbody>
        </table>

        <h3>Table: dispatch_routes</h3>
        <div class="info-box">
            <strong>Purpose:</strong> Store optimized routes for dispatches<br>
            <strong>Records:</strong> 30-60 routes/day
        </div>

        <table>
            <thead>
                <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="pk">route_id</td>
                    <td>UUID</td>
                    <td>Unique route ID (Primary Key)</td>
                </tr>
                <tr>
                    <td class="fk">dispatch_id</td>
                    <td>UUID</td>
                    <td>Associated dispatch (Foreign Key)</td>
                </tr>
                <tr>
                    <td>waypoints</td>
                    <td>JSONB</td>
                    <td>Array of waypoints: [{lat, lng, order, name}, ...]</td>
                </tr>
                <tr>
                    <td>total_distance_km</td>
                    <td>DECIMAL(8,2)</td>
                    <td>Total route distance in km</td>
                </tr>
                <tr>
                    <td>estimated_duration_minutes</td>
                    <td>INT</td>
                    <td>Estimated completion time</td>
                </tr>
                <tr>
                    <td>optimization_score</td>
                    <td>DECIMAL(3,2)</td>
                    <td>Route efficiency (0-1, higher is better)</td>
                </tr>
                <tr>
                    <td>optimized_at</td>
                    <td>TIMESTAMP</td>
                    <td>When route was optimized</td>
                </tr>
            </tbody>
        </table>

        <div class="page-break"></div>

        <!-- Summary -->
        <h2>SUMMARY</h2>
        <div class="info-box">
            <h3>Database Statistics</h3>
            <ul>
                <li><strong>Total Tables:</strong> 9 core tables + archive tables</li>
                <li><strong>Total Fields:</strong> 85+ fields across all tables</li>
                <li><strong>Primary Keys:</strong> 9 (one per table)</li>
                <li><strong>Foreign Keys:</strong> 15+ relationships</li>
                <li><strong>Unique Constraints:</strong> 5+</li>
                <li><strong>Estimated Records/Day:</strong> 10,000+ location records, 500+ sales, 60 dispatches</li>
                <li><strong>Backup Frequency:</strong> Daily at 2:00 AM UTC</li>
                <li><strong>Recovery Point Objective:</strong> <24 hours</li>
            </ul>
        </div>

        <div class="metadata">
            <p><strong>Document Information</strong><br>
            Version: 1.0 | Last Updated: 2026-04-23 | Next Review: 2026-05-23<br>
            Database: Supabase PostgreSQL | System: BCD SIOMAI v1.0
            </p>
        </div>
    </div>
</body>
</html>'''
    return html

if __name__ == '__main__':
    html_content = create_data_dictionary_html()
    with open('BCD_Siomai_DATA_DICTIONARY.html', 'w', encoding='utf-8') as f:
        f.write(html_content)
    print('OK - BCD_Siomai_DATA_DICTIONARY.html created')
