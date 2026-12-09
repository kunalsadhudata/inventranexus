$ErrorActionPreference = "Stop"
$base = "http://localhost:5000/api"

function Send-Post($endpoint, $body) {
    Invoke-RestMethod `
        -Uri "$base/$endpoint" `
        -Method Post `
        -ContentType "application/json" `
        -Body ($body | ConvertTo-Json -Depth 5)
}

# Safety check: only seed an empty inventory
$existingProducts = Invoke-RestMethod "$base/products"
$existingSuppliers = Invoke-RestMethod "$base/suppliers"
$existingTransactions = Invoke-RestMethod "$base/stock/history"

if (
    @($existingProducts).Count -gt 0 -or
    @($existingSuppliers).Count -gt 0 -or
    @($existingTransactions).Count -gt 0
) {
    throw "Inventory is not empty. Seeding cancelled to prevent duplicates."
}

# Create demonstration suppliers
$supplierData = @(
    @{ name="Demo TechSource"; category="Electronics" },
    @{ name="Demo UrbanWear"; category="Clothing" },
    @{ name="Demo FreshHarvest"; category="Food & Beverage" },
    @{ name="Demo HomeCraft"; category="Home & Kitchen" },
    @{ name="Demo ActiveLife"; category="Sports" }
)

$suppliers = @{}

for ($i = 0; $i -lt $supplierData.Count; $i++) {
    $s = $supplierData[$i]

    $created = Send-Post "suppliers" @{
        name = $s.name
        category = $s.category
        contactPerson = "Demo Manager"
        email = "supplier$($i + 1)@example.com"
        phone = ""
        address = "Mumbai, India"
        status = "Active"
    }

    $suppliers[$s.category] = $created._id

    Write-Host "Supplier created: $($s.name)" -ForegroundColor Green
}

# Product name, category, USD price, final stock
$productData = @(
    @("Wireless Headphones", "Electronics", 100, 3),
    @("Smartphone", "Electronics", 450, 65),
    @("Laptop", "Electronics", 850, 24),
    @("Smartwatch", "Electronics", 120, 0),

    @("Cotton T-Shirt", "Clothing", 20, 120),
    @("Denim Jeans", "Clothing", 45, 42),
    @("Hoodie", "Clothing", 35, 4),
    @("Casual Jacket", "Clothing", 60, 28),

    @("Coffee Beans", "Food & Beverage", 24, 85),
    @("Green Tea", "Food & Beverage", 12, 5),
    @("Organic Oats", "Food & Beverage", 8, 150),
    @("Protein Bars", "Food & Beverage", 15, 32),

    @("Coffee Maker", "Home & Kitchen", 75, 18),
    @("Electric Kettle", "Home & Kitchen", 35, 8),
    @("Cookware Set", "Home & Kitchen", 90, 40),
    @("Water Bottle", "Home & Kitchen", 15, 95),

    @("Yoga Mat", "Sports", 25, 2),
    @("Dumbbell Set", "Sports", 65, 35),
    @("Resistance Bands", "Sports", 18, 72),
    @("Training Gloves", "Sports", 22, 0)
)

# Create products and stock movements
for ($i = 0; $i -lt $productData.Count; $i++) {

    $p = $productData[$i]

    $finalStock = [int]$p[3]
    $stockIn = 20 + ($i % 5) * 10
    $stockOut = 10 + ($i % 4) * 5

    $initialStock = [Math]::Max(
        0, $finalStock - $stockIn + $stockOut
    )

    $stockOut = $initialStock + $stockIn - $finalStock

    $expiry = $null

    if ($p[1] -eq "Food & Beverage") {
        $expiry = "2027-12-31"
    }

    $product = Send-Post "products" @{
        name = "Demo - $($p[0])"
        category = $p[1]
        price = [double]$p[2]
        quantity = $initialStock
        supplier = $suppliers[$p[1]]
        expiry = $expiry
    }

    Send-Post "stock/in" @{
        productId = $product._id
        quantity = $stockIn
        remarks = "Demonstration inventory replenishment"
    } | Out-Null

    if ($stockOut -gt 0) {
        Send-Post "stock/out" @{
            productId = $product._id
            quantity = $stockOut
            remarks = "Demonstration inventory dispatch"
        } | Out-Null
    }

    Write-Host "Product created: $($p[0])" -ForegroundColor Green
}

# Final validation
$products = Invoke-RestMethod "$base/products"
$supplierList = Invoke-RestMethod "$base/suppliers"
$transactions = Invoke-RestMethod "$base/stock/history"
$lowStock = Invoke-RestMethod "$base/reports/low-stock"

Write-Host "`nDEMO INVENTORY VALIDATION" -ForegroundColor Cyan

[PSCustomObject]@{
    Products = @($products).Count
    Suppliers = @($supplierList).Count
    Total_Stock_Units = ($products | Measure-Object quantity -Sum).Sum
    Stock_Transactions = @($transactions).Count
    Low_Stock_Products = @($lowStock).Count
}

Write-Host "`nDemo inventory seeding completed." -ForegroundColor Green
