#!/usr/bin/env python3
"""
Generate a visual representation of the SIOMIACA Operational Framework
Creates a comprehensive PNG image showing the daily workflows
"""

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import numpy as np

def create_operational_framework_visual():
    """Create a comprehensive visual representation of the operational framework"""

    # Create figure with high DPI for quality
    fig, ax = plt.subplots(1, 1, figsize=(16, 20), dpi=150)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 28)
    ax.axis('off')

    # Define colors
    color_admin = '#E8F4F8'
    color_vendor = '#FFE8E8'
    color_process = '#D4E6F1'
    color_data = '#FCE4D6'
    color_time = '#E8DAEF'
    color_success = '#D5F4E6'

    # Title
    ax.text(5, 27, 'SIOMIACA Operational Framework - Daily Workflows',
            fontsize=20, fontweight='bold', ha='center')
    ax.text(5, 26.5, 'Real-time Fleet Dispatch & Inventory Management System',
            fontsize=12, style='italic', ha='center', color='#555')

    y_pos = 25.5

    # ===== MORNING STARTUP (6:00 AM) =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor=color_time, linewidth=2))
    ax.text(5, y_pos-0.45, '6:00 AM - MORNING STARTUP',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # Admin actions
    ax.add_patch(FancyBboxPatch((0.2, y_pos-1.6), 4.2, 1.5,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_admin, linewidth=1.5))
    ax.text(2.3, y_pos-0.2, 'ADMIN', fontsize=11, fontweight='bold', ha='center')
    ax.text(2.3, y_pos-0.6, 'Login & Review', fontsize=9, ha='center')
    ax.text(2.3, y_pos-0.95, '• Dashboard load\n• Check low-stock\n• Review reconciliation',
            fontsize=8, ha='center', va='center')

    # Vendor actions
    ax.add_patch(FancyBboxPatch((5.6, y_pos-1.6), 4.2, 1.5,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_vendor, linewidth=1.5))
    ax.text(7.7, y_pos-0.2, 'VENDOR', fontsize=11, fontweight='bold', ha='center')
    ax.text(7.7, y_pos-0.6, 'Login & Prepare', fontsize=9, ha='center')
    ax.text(7.7, y_pos-0.95, '• Check assigned\n  dispatches\n• Confirm items',
            fontsize=8, ha='center', va='center')

    # Arrow connecting to dispatch
    arrow = FancyArrowPatch((2.3, y_pos-1.6), (2.3, y_pos-2.3),
                           arrowstyle='->', mutation_scale=20,
                           color='#2C3E50', linewidth=2)
    ax.add_patch(arrow)

    arrow = FancyArrowPatch((7.7, y_pos-1.6), (7.7, y_pos-2.3),
                           arrowstyle='->', mutation_scale=20,
                           color='#2C3E50', linewidth=2)
    ax.add_patch(arrow)

    y_pos -= 2.5

    # Dispatch Preparation
    ax.add_patch(FancyBboxPatch((0.2, y_pos-1.2), 9.6, 1.1,
                                boxstyle="round,pad=0.05",
                                edgecolor='#27AE60', facecolor=color_success, linewidth=1.5))
    ax.text(5, y_pos-0.35, 'P3: Dispatch Approval & Route Optimization',
            fontsize=10, fontweight='bold', ha='center')
    ax.text(5, y_pos-0.8, 'Admin approves load-outs  |  OSRM optimizes routes  |  WebSocket broadcasts to vendors',
            fontsize=8, ha='center')

    y_pos -= 1.8

    # ===== THROUGHOUT THE DAY (6:30 AM - 5:00 PM) =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor=color_time, linewidth=2))
    ax.text(5, y_pos-0.45, '6:30 AM - 5:00 PM - DAILY OPERATIONS',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # Morning Operations
    ax.add_patch(FancyBboxPatch((0.2, y_pos-2.0), 3.0, 1.9,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor='#F9F3EE', linewidth=1.5))
    ax.text(1.7, y_pos-0.2, 'Morning (6:30-12:00)', fontsize=9, fontweight='bold', ha='center')
    ax.text(1.7, y_pos-1.0, '• Vendors stream GPS\n• Admin monitors map\n• Vendors record sales\n• Inventory auto-updates\n• Low-stock alerts',
            fontsize=7.5, ha='center', va='center')

    # Afternoon Operations
    ax.add_patch(FancyBboxPatch((3.5, y_pos-2.0), 3.0, 1.9,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor='#F9F3EE', linewidth=1.5))
    ax.text(5.0, y_pos-0.2, 'Afternoon (12:00-5:00)', fontsize=9, fontweight='bold', ha='center')
    ax.text(5.0, y_pos-1.0, '• Peak sales period\n• Multiple transactions\n• Inventory deductions\n• New dispatch approvals\n• Route optimizations',
            fontsize=7.5, ha='center', va='center')

    # Real-time Processes
    ax.add_patch(FancyBboxPatch((6.8, y_pos-2.0), 3.0, 1.9,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor='#F9F3EE', linewidth=1.5))
    ax.text(8.3, y_pos-0.2, 'Continuous (All Day)', fontsize=9, fontweight='bold', ha='center')
    ax.text(8.3, y_pos-1.0, '• P2: Sales recording\n• P4: Location tracking\n• Real-time WebSocket\n• Grid quadrant updates\n• Data sync',
            fontsize=7.5, ha='center', va='center')

    y_pos -= 2.5

    # Key Processes running in parallel
    ax.add_patch(FancyBboxPatch((0.2, y_pos-1.5), 9.6, 1.4,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2874A6', facecolor='#D4E6F1', linewidth=1.5))
    ax.text(5, y_pos-0.3, 'Core Processes (Parallel Execution)',
            fontsize=10, fontweight='bold', ha='center')
    ax.text(5, y_pos-0.95, 'P2: Sales & Inventory Updates  |  P3: Dispatch Management  |  P4: Location Tracking  |  D2&D5: Real-time Data Stores',
            fontsize=8, ha='center')

    y_pos -= 2.2

    # ===== EVENING RECONCILIATION (5:00 PM - 8:00 PM) =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor=color_time, linewidth=2))
    ax.text(5, y_pos-0.45, '5:00 PM - 8:00 PM - EVENING RECONCILIATION',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # Step 1: Return
    ax.add_patch(FancyBboxPatch((0.2, y_pos-1.2), 2.2, 1.1,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_vendor, linewidth=1))
    ax.text(1.3, y_pos-0.3, 'Step 1: Return', fontsize=9, fontweight='bold', ha='center')
    ax.text(1.3, y_pos-0.85, 'Vendor submits\nreturn request\n(unsold items)',
            fontsize=7, ha='center', va='center')

    # Arrow
    arrow = FancyArrowPatch((2.4, y_pos-0.65), (3.0, y_pos-0.65),
                           arrowstyle='->', mutation_scale=15,
                           color='#2C3E50', linewidth=1.5)
    ax.add_patch(arrow)

    # Step 2: Auto Reconcile
    ax.add_patch(FancyBboxPatch((3.0, y_pos-1.2), 2.2, 1.1,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_process, linewidth=1))
    ax.text(4.1, y_pos-0.3, 'Step 2: Auto Reconcile', fontsize=9, fontweight='bold', ha='center')
    ax.text(4.1, y_pos-0.85, 'Compare expected\nvs actual items\nand revenue',
            fontsize=7, ha='center', va='center')

    # Arrow
    arrow = FancyArrowPatch((5.2, y_pos-0.65), (5.8, y_pos-0.65),
                           arrowstyle='->', mutation_scale=15,
                           color='#2C3E50', linewidth=1.5)
    ax.add_patch(arrow)

    # Step 3: Review
    ax.add_patch(FancyBboxPatch((5.8, y_pos-1.2), 2.2, 1.1,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_admin, linewidth=1))
    ax.text(6.9, y_pos-0.3, 'Step 3: Admin Review', fontsize=9, fontweight='bold', ha='center')
    ax.text(6.9, y_pos-0.85, 'Review discrepancies\nif any issues\nfound',
            fontsize=7, ha='center', va='center')

    # Arrow
    arrow = FancyArrowPatch((8.0, y_pos-0.65), (8.6, y_pos-0.65),
                           arrowstyle='->', mutation_scale=15,
                           color='#2C3E50', linewidth=1.5)
    ax.add_patch(arrow)

    # Step 4: Archive
    ax.add_patch(FancyBboxPatch((8.6, y_pos-1.2), 1.4, 1.1,
                                boxstyle="round,pad=0.05",
                                edgecolor='#34495E', facecolor=color_success, linewidth=1))
    ax.text(9.3, y_pos-0.3, 'Step 4: Archive', fontsize=9, fontweight='bold', ha='center')
    ax.text(9.3, y_pos-0.85, 'Dispatch\narchived',
            fontsize=7, ha='center', va='center')

    y_pos -= 1.8

    # ===== NIGHT REPORTING & FORECASTING (8:00 PM - 2:00 AM) =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor=color_time, linewidth=2))
    ax.text(5, y_pos-0.45, '8:00 PM - 2:00 AM - NIGHT REPORTING & FORECASTING',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # P5: Reports & Forecasting
    ax.add_patch(FancyBboxPatch((0.2, y_pos-2.8), 9.6, 2.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#8E44AD', facecolor='#EBDEF0', linewidth=1.5))

    ax.text(5, y_pos-0.25, 'P5: Generate Reports & Forecasting',
            fontsize=11, fontweight='bold', ha='center')

    # Left column - Daily Summary
    ax.text(1.8, y_pos-0.7, 'Daily Summary:', fontsize=9, fontweight='bold', ha='center')
    ax.text(1.8, y_pos-1.3, '• Total sales amount\n• Transaction count\n• Revenue by category\n• Stock levels\n• Active vendors',
            fontsize=7, ha='center', va='center')

    # Middle column - Forecasts
    ax.text(5, y_pos-0.7, 'Forecasts:', fontsize=9, fontweight='bold', ha='center')
    ax.text(5, y_pos-1.3, '• Demand trend (7/30 day)\n• Stock projections\n• Revenue forecasts\n• Reorder dates\n• Vendor performance',
            fontsize=7, ha='center', va='center')

    # Right column - Distribution
    ax.text(8.2, y_pos-0.7, 'Distribution:', fontsize=9, fontweight='bold', ha='center')
    ax.text(8.2, y_pos-1.3, '• Email report sent\n• Dashboard updated\n• Alerts triggered\n• Records archived\n• Data exported',
            fontsize=7, ha='center', va='center')

    y_pos -= 3.2

    # ===== DATA FLOWS SUMMARY =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor='#FCF3CF', linewidth=2))
    ax.text(5, y_pos-0.45, 'KEY DATA FLOWS & STORES',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # Data flow boxes
    processes = [
        ('P1: Authentication', 'D1: User Profiles', 'JWT tokens, RBAC'),
        ('P2: Sales & Inventory', 'D2: Sales & Inventory\nD3: Suppliers', 'Transactions, Stock levels'),
        ('P3: Dispatch & Routes', 'D4: Dispatch Logs\nD5: Routes', 'Load-outs, Reconciliation'),
        ('P4: Location Tracking', 'D5: Location History\nD6: Quadrant Cache', 'GPS coordinates, Quadrants'),
        ('P5: Reports & Forecasting', 'D2, D4, D5: Aggregated data', 'KPIs, Forecasts, Dashboards'),
    ]

    for i, (process, store, data) in enumerate(processes):
        row = i // 2
        col = i % 2
        x = 0.2 + col * 5.0
        y = y_pos - (row * 1.0)

        ax.add_patch(FancyBboxPatch((x, y-0.9), 4.8, 0.85,
                                    boxstyle="round,pad=0.03",
                                    edgecolor='#34495E', facecolor='#EBF5FB', linewidth=0.8))

        ax.text(x+0.2, y-0.2, process, fontsize=8, fontweight='bold', ha='left')
        ax.text(x+0.2, y-0.5, f'→ {store}', fontsize=7, ha='left', style='italic')
        ax.text(x+0.2, y-0.75, f'({data})', fontsize=6, ha='left', color='#555')

    y_pos -= 2.5

    # ===== KEY METRICS & KPIs =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor='#D5F4E6', linewidth=2))
    ax.text(5, y_pos-0.45, 'MONITORED KPIs & ALERTS',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # KPI boxes
    kpis = [
        ('Sales KPIs', 'Today\'s total sales\nTransaction count\nRevenue by category\nPayment breakdown'),
        ('Inventory KPIs', 'Current stock levels\nLow-stock items\nStock reorder dates\nTurnover ratio'),
        ('Dispatch KPIs', 'Active dispatch count\nReconciliation accuracy\nAvg duration & distance\nVendor ranking'),
        ('Location KPIs', 'Active vendors count\nQuadrant heatmap\nUpdate frequency\nLast location time'),
    ]

    for i, (title, items) in enumerate(kpis):
        x = 0.2 + (i * 2.4)
        ax.add_patch(FancyBboxPatch((x, y_pos-1.2), 2.3, 1.1,
                                    boxstyle="round,pad=0.03",
                                    edgecolor='#16A085', facecolor='#D1F2EB', linewidth=0.8))
        ax.text(x+0.15, y_pos-0.25, title, fontsize=8, fontweight='bold', ha='left')
        ax.text(x+0.15, y_pos-0.8, items, fontsize=6.5, ha='left', va='center')

    y_pos -= 1.7

    # ===== EXTERNAL ENTITIES & SYSTEMS =====
    ax.add_patch(FancyBboxPatch((0.2, y_pos-0.8), 9.6, 0.7,
                                boxstyle="round,pad=0.05",
                                edgecolor='#2C3E50', facecolor='#FADBD8', linewidth=2))
    ax.text(5, y_pos-0.45, 'EXTERNAL SYSTEMS & ENTITIES',
            fontsize=13, fontweight='bold', ha='center', va='center')

    y_pos -= 1.2

    # External systems
    systems = [
        'Supabase\n(PostgreSQL DB)',
        'OSRM\n(Route Optimizer)',
        'Redis\n(Cache)',
        'Socket.io\n(WebSocket)',
        'Mobile GPS\n(Location)',
    ]

    for i, system in enumerate(systems):
        x = 0.4 + (i * 1.85)
        ax.add_patch(FancyBboxPatch((x, y_pos-0.9), 1.7, 0.85,
                                    boxstyle="round,pad=0.03",
                                    edgecolor='#C0392B', facecolor='#FADBD8', linewidth=0.8))
        ax.text(x+0.85, y_pos-0.45, system, fontsize=7.5, ha='center', va='center', fontweight='bold')

    y_pos -= 1.3

    # Footer
    ax.text(5, y_pos, 'Last Updated: 2026-04-23 | Version: 1.0 Operational Framework',
            fontsize=8, ha='center', style='italic', color='#7F8C8D')

    # Save figure
    plt.tight_layout()
    plt.savefig('SIOMIACA_Operational_Framework.png', dpi=150, bbox_inches='tight', facecolor='white')
    print("[OK] PNG created: SIOMIACA_Operational_Framework.png")

    # Also save as JPEG
    plt.savefig('SIOMIACA_Operational_Framework.jpg', dpi=150, bbox_inches='tight', facecolor='white', format='jpg')
    print("[OK] JPEG created: SIOMIACA_Operational_Framework.jpg")

    plt.close()

if __name__ == '__main__':
    create_operational_framework_visual()
