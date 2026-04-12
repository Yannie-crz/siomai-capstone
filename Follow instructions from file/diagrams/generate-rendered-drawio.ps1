$root = 'c:\Prompt-Proto\Follow instructions from file\diagrams'
$outFile = Join-Path $root 'system-diagrams-rendered.drawio'

function New-VertexXml {
  param(
    [string]$Id,[string]$Value,[string]$Style,[int]$X,[int]$Y,[int]$W,[int]$H
  )
  $val = [System.Security.SecurityElement]::Escape($Value)
  '<mxCell id="{0}" value="{1}" style="{2}" vertex="1" parent="1"><mxGeometry x="{3}" y="{4}" width="{5}" height="{6}" as="geometry" /></mxCell>' -f $Id, $val, $Style, $X, $Y, $W, $H
}

function New-EdgeXml {
  param(
    [string]$Id,[string]$Value,[string]$Source,[string]$Target,[string]$Style='edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;'
  )
  $val = [System.Security.SecurityElement]::Escape($Value)
  '<mxCell id="{0}" value="{1}" style="{2}" edge="1" parent="1" source="{3}" target="{4}"><mxGeometry relative="1" as="geometry" /></mxCell>' -f $Id, $val, $Style, $Source, $Target
}

function New-Page {
  param([string]$Id,[string]$Name,[string[]]$Vertices,[string[]]$Edges)
  $body = @(
    '<mxCell id="0" />'
    '<mxCell id="1" parent="0" />'
  ) + $Vertices + $Edges
  @"
  <diagram id="$Id" name="$Name">
    <mxGraphModel dx="1422" dy="794" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1654" pageHeight="1169" math="0" shadow="0">
      <root>
        $($body -join "`n        ")
      </root>
    </mxGraphModel>
  </diagram>
"@
}

$extStyle = 'rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;'
$procStyle = 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#d5e8d4;strokeColor=#82b366;'
$storeStyle = 'shape=mxgraph.flowchart.data_storage;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;'
$titleStyle = 'text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;fontSize=18;fontStyle=1;'
$pages = @()

# Context
$v = @(); $e = @()
$v += New-VertexXml 't1' 'Context Diagram' $titleStyle 30 20 400 30
$v += New-VertexXml 'A' 'Admin' $extStyle 30 120 130 50
$v += New-VertexXml 'V' 'Vendor' $extStyle 30 200 130 50
$v += New-VertexXml 'S' 'Supplier Vendor' $extStyle 30 280 130 50
$v += New-VertexXml 'ST' 'Staff Service Personnel' $extStyle 30 360 180 50
$v += New-VertexXml 'C' 'Receptionist Cashier' $extStyle 30 440 170 50
$v += New-VertexXml 'SYS' 'Food Cart Management System' $procStyle 430 230 220 120
$v += New-VertexXml 'PG' 'Bank Cash Payment Channel' $extStyle 760 280 200 60
$v += New-VertexXml 'DB' 'Supabase Database' $storeStyle 430 420 220 70
$e += New-EdgeXml 'e1' 'manage operations' 'A' 'SYS'
$e += New-EdgeXml 'e2' 'sales and location' 'V' 'SYS'
$e += New-EdgeXml 'e3' 'deliveries and receipts' 'S' 'SYS'
$e += New-EdgeXml 'e4' 'restock requests' 'ST' 'SYS'
$e += New-EdgeXml 'e5' 'payment execution' 'C' 'SYS'
$e += New-EdgeXml 'e6' 'payment request' 'SYS' 'PG'
$e += New-EdgeXml 'e7' 'payment status' 'PG' 'SYS'
$e += New-EdgeXml 'e8' 'data read and write' 'SYS' 'DB'
$pages += New-Page 'p1' 'Context Diagram' $v $e

# DFD L1
$v = @(); $e = @()
$v += New-VertexXml 't2' 'DFD Level 1' $titleStyle 30 20 300 30
$v += New-VertexXml 'A2' 'Admin' $extStyle 30 100 130 45
$v += New-VertexXml 'V2' 'Vendor' $extStyle 30 170 130 45
$v += New-VertexXml 'ST2' 'Staff Service Personnel' $extStyle 30 240 180 45
$v += New-VertexXml 'S2' 'Supplier Vendor' $extStyle 1110 160 160 45
$v += New-VertexXml 'C2' 'Receptionist Cashier' $extStyle 1110 240 170 45
$v += New-VertexXml 'P1' '1.0 Auth and Session' $procStyle 280 80 130 130
$v += New-VertexXml 'P2' '2.0 Inventory and Restock' $procStyle 500 80 130 130
$v += New-VertexXml 'P3' '3.0 Sales and Payments' $procStyle 720 80 130 130
$v += New-VertexXml 'P4' '4.0 Location Monitoring' $procStyle 280 260 130 130
$v += New-VertexXml 'P5' '5.0 Supplier Management' $procStyle 500 260 130 130
$v += New-VertexXml 'P6' '6.0 Realtime Notification Hub' $procStyle 720 260 130 130
$v += New-VertexXml 'D1' 'D1 Users' $storeStyle 920 60 170 55
$v += New-VertexXml 'D2' 'D2 Inventory' $storeStyle 920 125 170 55
$v += New-VertexXml 'D3' 'D3 Sales' $storeStyle 920 190 170 55
$v += New-VertexXml 'D4' 'D4 Expenses' $storeStyle 920 255 170 55
$v += New-VertexXml 'D5' 'D5 Locations' $storeStyle 920 320 170 55
$v += New-VertexXml 'D6' 'D6 Location History' $storeStyle 920 385 170 55
$v += New-VertexXml 'D7' 'D7 Suppliers' $storeStyle 920 450 170 55
$e += New-EdgeXml 'l1e1' '' 'A2' 'P1'; $e += New-EdgeXml 'l1e2' '' 'V2' 'P1'; $e += New-EdgeXml 'l1e3' '' 'P1' 'D1'
$e += New-EdgeXml 'l1e4' '' 'A2' 'P2'; $e += New-EdgeXml 'l1e5' '' 'V2' 'P2'; $e += New-EdgeXml 'l1e6' '' 'ST2' 'P2'; $e += New-EdgeXml 'l1e7' '' 'P2' 'D2'
$e += New-EdgeXml 'l1e8' '' 'A2' 'P3'; $e += New-EdgeXml 'l1e9' '' 'V2' 'P3'; $e += New-EdgeXml 'l1e10' '' 'C2' 'P3'; $e += New-EdgeXml 'l1e11' '' 'P3' 'D3'; $e += New-EdgeXml 'l1e12' '' 'P3' 'D4'; $e += New-EdgeXml 'l1e13' '' 'P3' 'D2'
$e += New-EdgeXml 'l1e14' '' 'A2' 'P4'; $e += New-EdgeXml 'l1e15' '' 'V2' 'P4'; $e += New-EdgeXml 'l1e16' '' 'P4' 'D5'; $e += New-EdgeXml 'l1e17' '' 'P4' 'D6'
$e += New-EdgeXml 'l1e18' '' 'A2' 'P5'; $e += New-EdgeXml 'l1e19' '' 'S2' 'P5'; $e += New-EdgeXml 'l1e20' '' 'P5' 'D7'; $e += New-EdgeXml 'l1e21' '' 'P5' 'D2'
$e += New-EdgeXml 'l1e22' '' 'P2' 'P6'; $e += New-EdgeXml 'l1e23' '' 'P3' 'P6'; $e += New-EdgeXml 'l1e24' '' 'P4' 'P6'; $e += New-EdgeXml 'l1e25' '' 'P5' 'P6'
$e += New-EdgeXml 'l1e26' '' 'P6' 'A2'; $e += New-EdgeXml 'l1e27' '' 'P6' 'V2'; $e += New-EdgeXml 'l1e28' '' 'P6' 'ST2'; $e += New-EdgeXml 'l1e29' '' 'P6' 'C2'; $e += New-EdgeXml 'l1e30' '' 'P6' 'S2'
$pages += New-Page 'p2' 'DFD Level 1' $v $e

# DFD L2
$v=@();$e=@()
$v += New-VertexXml 't3' 'DFD Level 2 (Decomposition of 3.0 Sales and Payments)' $titleStyle 30 20 700 30
$v += New-VertexXml 'V3' 'Vendor' $extStyle 20 130 110 45
$v += New-VertexXml 'C3' 'Receptionist Cashier' $extStyle 20 210 170 45
$v += New-VertexXml 'A3' 'Admin' $extStyle 20 290 110 45
$v += New-VertexXml 'PG3' 'Payment Channel' $extStyle 760 250 150 50
$v += New-VertexXml 'P31' '3.1 Create Sale Transaction' $procStyle 210 90 120 120
$v += New-VertexXml 'P32' '3.2 Validate Item and Stock' $procStyle 370 90 120 120
$v += New-VertexXml 'P33' '3.3 Update Inventory Stock' $procStyle 530 90 120 120
$v += New-VertexXml 'P34' '3.4 Record Payment Details' $procStyle 210 250 120 120
$v += New-VertexXml 'P35' '3.5 Register Expense or Settlement' $procStyle 370 250 120 120
$v += New-VertexXml 'P36' '3.6 Emit Realtime Updates' $procStyle 530 250 120 120
$v += New-VertexXml 'D2_3' 'D2 Inventory' $storeStyle 760 80 150 50
$v += New-VertexXml 'D3_3' 'D3 Sales' $storeStyle 760 140 150 50
$v += New-VertexXml 'D4_3' 'D4 Expenses' $storeStyle 760 320 150 50
$v += New-VertexXml 'D8_3' 'D8 Payments Ledger' $storeStyle 760 380 150 50
$e += New-EdgeXml 'l2e1' '' 'V3' 'P31'; $e += New-EdgeXml 'l2e2' '' 'P31' 'P32'; $e += New-EdgeXml 'l2e3' '' 'P32' 'D2_3'; $e += New-EdgeXml 'l2e4' '' 'P31' 'D3_3'; $e += New-EdgeXml 'l2e5' '' 'P31' 'P33'; $e += New-EdgeXml 'l2e6' '' 'P33' 'D2_3'
$e += New-EdgeXml 'l2e7' '' 'C3' 'P34'; $e += New-EdgeXml 'l2e8' '' 'P31' 'P34'; $e += New-EdgeXml 'l2e9' '' 'P34' 'D8_3'; $e += New-EdgeXml 'l2e10' '' 'P34' 'PG3'
$e += New-EdgeXml 'l2e11' '' 'P34' 'P35'; $e += New-EdgeXml 'l2e12' '' 'P35' 'D4_3'
$e += New-EdgeXml 'l2e13' '' 'P31' 'P36'; $e += New-EdgeXml 'l2e14' '' 'P33' 'P36'; $e += New-EdgeXml 'l2e15' '' 'P34' 'P36'; $e += New-EdgeXml 'l2e16' '' 'P35' 'P36'
$e += New-EdgeXml 'l2e17' '' 'P36' 'A3'; $e += New-EdgeXml 'l2e18' '' 'P36' 'V3'; $e += New-EdgeXml 'l2e19' '' 'P36' 'C3'
$pages += New-Page 'p3' 'DFD Level 2' $v $e

# DFD L3
$v=@();$e=@()
$v += New-VertexXml 't4' 'DFD Level 3 (Decomposition of 3.1 Create Sale Transaction)' $titleStyle 30 20 760 30
$v += New-VertexXml 'V4' 'Vendor' $extStyle 30 180 110 45
$v += New-VertexXml 'P311' '3.1.1 Capture Sale Input' $procStyle 200 100 115 115
$v += New-VertexXml 'P312' '3.1.2 Validate Required Fields' $procStyle 355 100 115 115
$v += New-VertexXml 'P313' '3.1.3 Normalize Product and Date' $procStyle 510 100 115 115
$v += New-VertexXml 'P314' '3.1.4 Compute Gross Total' $procStyle 665 100 115 115
$v += New-VertexXml 'P315' '3.1.5 Build Persistent Sale Record' $procStyle 280 280 115 115
$v += New-VertexXml 'P316' '3.1.6 Save Sale Record' $procStyle 470 280 115 115
$v += New-VertexXml 'D2_4' 'D2 Inventory' $storeStyle 840 110 150 50
$v += New-VertexXml 'D3_4' 'D3 Sales' $storeStyle 840 300 150 50
$e += New-EdgeXml 'l3e1' '' 'V4' 'P311'; $e += New-EdgeXml 'l3e2' '' 'P311' 'P312'; $e += New-EdgeXml 'l3e3' 'valid' 'P312' 'P313'; $e += New-EdgeXml 'l3e4' 'invalid' 'P312' 'V4'
$e += New-EdgeXml 'l3e5' '' 'P313' 'P314'; $e += New-EdgeXml 'l3e6' 'lookup unit price' 'P314' 'D2_4'; $e += New-EdgeXml 'l3e7' 'unit price' 'D2_4' 'P314'
$e += New-EdgeXml 'l3e8' '' 'P314' 'P315'; $e += New-EdgeXml 'l3e9' '' 'P315' 'P316'; $e += New-EdgeXml 'l3e10' '' 'P316' 'D3_4'
$pages += New-Page 'p4' 'DFD Level 3' $v $e

# DFD L4
$v=@();$e=@()
$v += New-VertexXml 't5' 'DFD Level 4 (Decomposition of 3.1.2 Validate Required Fields)' $titleStyle 30 20 780 30
$v += New-VertexXml 'IN5' 'Incoming Sale Payload' $extStyle 40 190 180 50
$v += New-VertexXml 'P3121' '3.1.2.1 Check Product Presence' $procStyle 270 80 110 110
$v += New-VertexXml 'P3122' '3.1.2.2 Check Quantity Numeric Positive' $procStyle 430 80 110 110
$v += New-VertexXml 'P3123' '3.1.2.3 Check Payment Type Allowed' $procStyle 590 80 110 110
$v += New-VertexXml 'P3124' '3.1.2.4 Check Date Format' $procStyle 750 80 110 110
$v += New-VertexXml 'P3125' '3.1.2.5 Build Validation Result' $procStyle 510 260 110 110
$v += New-VertexXml 'OK5' 'Validated Payload' $extStyle 750 300 170 50
$v += New-VertexXml 'ERR5' 'Validation Error Response' $extStyle 270 300 190 50
$e += New-EdgeXml 'l4e1' '' 'IN5' 'P3121'; $e += New-EdgeXml 'l4e2' '' 'P3121' 'P3122'; $e += New-EdgeXml 'l4e3' '' 'P3122' 'P3123'; $e += New-EdgeXml 'l4e4' '' 'P3123' 'P3124'; $e += New-EdgeXml 'l4e5' '' 'P3124' 'P3125'; $e += New-EdgeXml 'l4e6' 'pass' 'P3125' 'OK5'; $e += New-EdgeXml 'l4e7' 'fail' 'P3125' 'ERR5'
$pages += New-Page 'p5' 'DFD Level 4' $v $e

# UML Use Case
$actorStyle = 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;'
$ucStyle = 'ellipse;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;'
$sysBoxStyle = 'rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;'
$v=@();$e=@()
$v += New-VertexXml 't6' 'UML Use Case Diagram' $titleStyle 30 20 360 30
$v += New-VertexXml 'SYS6' 'Food Cart Management System' $sysBoxStyle 220 70 780 540
$v += New-VertexXml 'ADM6' 'Admin' $actorStyle 50 130 70 140
$v += New-VertexXml 'VEN6' 'Vendor' $actorStyle 50 300 70 140
$v += New-VertexXml 'PAY6' 'Payment Channel' $actorStyle 50 470 100 140
$v += New-VertexXml 'SUP6' 'Supplier / Vendor' $actorStyle 1040 130 100 140
$v += New-VertexXml 'STA6' 'Staff / Service Personnel' $actorStyle 1040 300 100 140
$v += New-VertexXml 'CAS6' 'Receptionist / Cashier' $actorStyle 1040 470 100 140
$v += New-VertexXml 'UC1' 'Login' $ucStyle 280 120 140 60
$v += New-VertexXml 'UC2' 'Manage Users' $ucStyle 470 120 150 60
$v += New-VertexXml 'UC3' 'Manage Inventory' $ucStyle 680 120 170 60
$v += New-VertexXml 'UC4' 'Request Restock' $ucStyle 280 240 150 60
$v += New-VertexXml 'UC5' 'Confirm Restock' $ucStyle 470 240 150 60
$v += New-VertexXml 'UC6' 'Update Cart Location' $ucStyle 680 240 180 60
$v += New-VertexXml 'UC7' 'Record Sale' $ucStyle 280 360 140 60
$v += New-VertexXml 'UC8' 'Execute Payment' $ucStyle 470 360 160 60
$v += New-VertexXml 'UC9' 'Process Payment' $ucStyle 680 360 160 60
$v += New-VertexXml 'UC10' 'Manage Suppliers' $ucStyle 280 490 170 60
$v += New-VertexXml 'UC11' 'Submit Delivery and Receipt' $ucStyle 500 490 240 60
$v += New-VertexXml 'UC12' 'View Reports and Dashboard' $ucStyle 790 490 200 60
$incStyle = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=open;endFill=0;dashed=1;'
$e += New-EdgeXml 'u1' '' 'ADM6' 'UC1'; $e += New-EdgeXml 'u2' '' 'ADM6' 'UC2'; $e += New-EdgeXml 'u3' '' 'ADM6' 'UC3'; $e += New-EdgeXml 'u4' '' 'ADM6' 'UC10'; $e += New-EdgeXml 'u5' '' 'ADM6' 'UC12'
$e += New-EdgeXml 'u6' '' 'VEN6' 'UC1'; $e += New-EdgeXml 'u7' '' 'VEN6' 'UC3'; $e += New-EdgeXml 'u8' '' 'VEN6' 'UC6'; $e += New-EdgeXml 'u9' '' 'VEN6' 'UC7'
$e += New-EdgeXml 'u10' '' 'SUP6' 'UC10'; $e += New-EdgeXml 'u11' '' 'SUP6' 'UC11'
$e += New-EdgeXml 'u12' '' 'STA6' 'UC4'; $e += New-EdgeXml 'u13' '' 'STA6' 'UC5'
$e += New-EdgeXml 'u14' '' 'CAS6' 'UC8'; $e += New-EdgeXml 'u15' '' 'CAS6' 'UC9'
$e += New-EdgeXml 'u16' '' 'PAY6' 'UC9'
$e += New-EdgeXml 'ui1' '<<include>>' 'UC4' 'UC3' $incStyle
$e += New-EdgeXml 'ui2' '<<include>>' 'UC5' 'UC3' $incStyle
$e += New-EdgeXml 'ui3' '<<include>>' 'UC7' 'UC3' $incStyle
$e += New-EdgeXml 'ui4' '<<include>>' 'UC8' 'UC9' $incStyle
$e += New-EdgeXml 'ui5' '<<include>>' 'UC11' 'UC10' $incStyle
$pages += New-Page 'p6' 'UML Use Case' $v $e

$xml = @"
<mxfile host="app.diagrams.net" modified="2026-04-11T00:00:00.000Z" agent="Copilot" version="24.7.17" type="device">
$($pages -join "`n")
</mxfile>
"@

Set-Content -Path $outFile -Value $xml -Encoding UTF8
Write-Output "Created: $outFile"
