# Comprehensive Feature Test Script
$API_URL = "http://localhost:5000/api"
$testResults = @{
  total = 0
  passed = 0
  failed = @()
}

function Test-Feature {
  param([string]$Name, [scriptblock]$Script)
  $testResults.total++
  try {
    & $Script
    $testResults.passed++
    Write-Host "PASS: $Name" -ForegroundColor Green
    return $true
  } catch {
    $testResults.failed += $Name
    Write-Host "FAIL: $Name" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor DarkRed
    return $false
  }
}

# === SIGNUP TEST ===
$timestamp = Get-Date -Format 'yyyyMMddHHmmss'
$testUserEmail = "testuser$timestamp@store.com"
$testPassword = "TestPass@123"
$testName = "This is a test user name valid"  # 30 chars, within 20-60 range
$testToken = $null
$testUserId = $null

Test-Feature "Signup with valid data creates new user" {
  $body = @{ name = $testName; email = $testUserEmail; password = $testPassword; role = "user" } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/register" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.user -or -not $res.token) { throw "Response missing user or token" }
  $script:testToken = $res.token
  $script:testUserId = $res.user.id
} | Out-Null

# === LOGIN TEST ===
$loginToken = $null
Test-Feature "Login with correct credentials returns JWT token" {
  $body = @{ email = $testUserEmail; password = $testPassword } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.token) { throw "No token in login response" }
  if ($res.user.role -ne "user") { throw "User role should be user" }
  $script:loginToken = $res.token
} | Out-Null

# === STORE LISTING TEST ===
Test-Feature "Authenticated user can view stores list" {
  $res = Invoke-RestMethod -Uri "$API_URL/stores" -Method Get -Headers @{ Authorization = "Bearer $script:loginToken" }
  if ($null -eq $res.stores) { throw "Response missing stores array" }
} | Out-Null

# === CREATE ADMIN USER (FOR ADVANCED TESTS) ===
$adminEmail = "admin$timestamp@store.com"
$adminPassword = "AdminPass@123"
$adminName = "This is an admin user name valid"
$adminToken = $null

Test-Feature "Can create admin user via registration" {
  $body = @{ name = $adminName; email = $adminEmail; password = $adminPassword; role = "admin" } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/register" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.user -or $res.user.role -ne "admin") { throw "Admin user not created" }
  $script:adminToken = $res.token
} | Out-Null

# === ADMIN DASHBOARD ===
Test-Feature "Admin can access dashboard with statistics" {
  $res = Invoke-RestMethod -Uri "$API_URL/admin/dashboard" -Method Get -Headers @{ Authorization = "Bearer $script:adminToken" }
  if ($null -eq $res.totalUsers) { throw "Dashboard missing totalUsers" }
  if ($null -eq $res.totalStores) { throw "Dashboard missing totalStores" }
  if ($null -eq $res.totalRatings) { throw "Dashboard missing totalRatings" }
} | Out-Null

# === ADMIN VIEW USERS ===
Test-Feature "Admin can view all users" {
  $res = Invoke-RestMethod -Uri "$API_URL/admin/users" -Method Get -Headers @{ Authorization = "Bearer $script:adminToken" }
  if ($null -eq $res.users) { throw "Users list missing" }
  if ($res.users -isnot [array] -and $res.users.Count -eq 0) { throw "Users should be an array" }
} | Out-Null

# === CREATE STORE (ADMIN ONLY) ===
$storeId = $null
Test-Feature "Admin can create a new store" {
  $body = @{ name = "This is a valid coffee house store"; address = "123 Main Street is a valid address" } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/admin/stores" -Method Post -Body $body -ContentType "application/json" -Headers @{ Authorization = "Bearer $script:adminToken" }
  if (-not $res.store) { throw "No store returned" }
  $script:storeId = $res.store.id
} | Out-Null

# === ADMIN VIEW STORES ===
Test-Feature "Admin can view all stores" {
  $res = Invoke-RestMethod -Uri "$API_URL/admin/stores" -Method Get -Headers @{ Authorization = "Bearer $script:adminToken" }
  if ($null -eq $res.stores) { throw "Stores list missing" }
} | Out-Null

# === USER VIEW STORES (AFTER ADMIN CREATES) ===
Test-Feature "User can now see stores after admin creates them" {
  $res = Invoke-RestMethod -Uri "$API_URL/stores" -Method Get -Headers @{ Authorization = "Bearer $script:loginToken" }
  if ($null -eq $res.stores) { throw "Stores list missing" }
  if ($res.stores.Count -eq 0) { throw "No stores returned" }
} | Out-Null

# === SUBMIT RATING ===
Test-Feature "User can submit a rating for a store" {
  $body = @{ rating = 5 } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/stores/$script:storeId/rating" -Method Post -Body $body -ContentType "application/json" -Headers @{ Authorization = "Bearer $script:loginToken" }
  if (-not $res.rating) { throw "Rating not returned in response" }
  if ($res.rating.rating -ne 5) { throw "Rating value not correct" }
} | Out-Null

# === UPDATE RATING ===
Test-Feature "User can update their rating for a store" {
  $body = @{ rating = 4 } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/stores/$script:storeId/rating" -Method Put -Body $body -ContentType "application/json" -Headers @{ Authorization = "Bearer $script:loginToken" }
  if (-not $res.rating) { throw "Rating not returned in response" }
  if ($res.rating.rating -ne 4) { throw "Updated rating value not correct" }
} | Out-Null

# === CREATE STORE OWNER ===
$ownerEmail = "owner$timestamp@store.com"
$ownerPassword = "OwnerPass@123"
$ownerName = "This is a store owner user name"
$ownerToken = $null

Test-Feature "Admin can create store owner user" {
  $body = @{ name = $ownerName; email = $ownerEmail; password = $ownerPassword; role = "owner" } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/admin/users" -Method Post -Body $body -ContentType "application/json" -Headers @{ Authorization = "Bearer $script:adminToken" }
  if (-not $res.user) { throw "Owner not created" }
} | Out-Null

# === OWNER LOGIN ===
Test-Feature "Store owner can login" {
  $body = @{ email = $ownerEmail; password = $ownerPassword } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.token) { throw "Owner token not returned" }
  $script:ownerToken = $res.token
} | Out-Null

# === OWNER VIEW STORE RATINGS ===
Test-Feature "Store owner can view ratings for their store" {
  $res = Invoke-RestMethod -Uri "$API_URL/owner/store/$script:storeId/ratings" -Method Get -Headers @{ Authorization = "Bearer $script:ownerToken" }
  if ($null -eq $res.ratings) { throw "Ratings list missing" }
} | Out-Null

# === OWNER VIEW STORE SUMMARY ===
Test-Feature "Store owner can view store summary (average rating)" {
  $res = Invoke-RestMethod -Uri "$API_URL/owner/store/$script:storeId/summary" -Method Get -Headers @{ Authorization = "Bearer $script:ownerToken" }
  if ($null -eq $res.averageRating) { throw "Average rating missing from summary" }
  if ($null -eq $res.ratingCount) { throw "Rating count missing from summary" }
} | Out-Null

# === UNAUTHORIZED ACCESS TEST ===
Test-Feature "API rejects admin endpoints without authentication" {
  try {
    Invoke-RestMethod -Uri "$API_URL/admin/users" -Method Get -ErrorAction Stop
    throw "Should have rejected unauthenticated admin request"
  } catch {
    if ($_.Exception.Message -notlike "*401*") { throw "Expected 401 error, got: $($_.Exception.Message)" }
  }
} | Out-Null

# === FINAL REPORT ===
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "TEST RESULTS" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Total Tests: $($testResults.total)" -ForegroundColor White
Write-Host "Passed: $($testResults.passed)" -ForegroundColor Green
Write-Host "Failed: $($testResults.failed.Count)" -ForegroundColor $(if ($testResults.failed.Count -gt 0) { "Red" } else { "Green" })

if ($testResults.failed.Count -gt 0) {
  Write-Host ""
  Write-Host "Failed Tests:" -ForegroundColor Red
  $testResults.failed | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
}

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "SUCCESS: $($testResults.passed)/$($testResults.total) tests passed" -ForegroundColor $(if ($testResults.passed -eq $testResults.total) { "Green" } else { "Yellow" })
Write-Host ""
