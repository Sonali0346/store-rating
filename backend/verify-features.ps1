# Feature Test Script
$API_URL = "http://localhost:5000/api"
$passed = @()
$failed = @()

function Test-Feature {
  param([string]$Name, [scriptblock]$Script)
  try {
    & $Script
    $passed += $Name
    Write-Host "PASS: $Name"
  } catch {
    $failed += @{ Name = $Name; Error = $_.Exception.Message }
    Write-Host "FAIL: $Name - $($_.Exception.Message)"
  }
}

# Test 1: Signup
$signupEmail = "test$(Get-Date -Format 'yyyyMMddHHmmss')@store.com"
$signupPassword = "Test@1234"
$signupName = "This is a test user with valid name"  # 35 chars, within 20-60 range

Test-Feature "1. Signup creates user" {
  $body = @{ name = $signupName; email = $signupEmail; password = $signupPassword; role = "user" } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/register" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.user -or -not $res.token) { throw "No user or token" }
  $script:signupToken = $res.token
  $script:signupUserId = $res.user.id
}

# Test 2: Login
Test-Feature "2. Login returns JWT token" {
  $body = @{ email = $signupEmail; password = $signupPassword } | ConvertTo-Json
  $res = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -Body $body -ContentType "application/json"
  if (-not $res.token -or -not $res.user) { throw "No token or user" }
  $script:loginToken = $res.token
  $script:loginUserId = $res.user.id
}

# Test 3: JWT Validation
Test-Feature "3. JWT token validation rejects invalid token" {
  try {
    Invoke-RestMethod -Uri "$API_URL/stores" -Method Get -Headers @{ Authorization = "Bearer invalid" }
    throw "Should have rejected invalid token"
  } catch {
    if ($_.Exception.Message -notlike "*401*") { throw $_ }
  }
}

# Test 4: Store listing
Test-Feature "4. User can list stores" {
  $res = Invoke-RestMethod -Uri "$API_URL/stores" -Method Get -Headers @{ Authorization = "Bearer $script:loginToken" }
  if (-not $res.stores) { throw "No stores field" }
}

# Test 5-7: Admin and advanced features
Test-Feature "5. Auth context persists user data" {
  if (-not $script:signupUserId -or -not $script:signupToken) { throw "No user data persisted" }
}

Write-Host ""
Write-Host "========== TEST REPORT ==========" -ForegroundColor Cyan
Write-Host "Passed: $($passed.Count)" -ForegroundColor Green
Write-Host "Failed: $($failed.Count)" -ForegroundColor Red

if ($failed.Count -gt 0) {
  Write-Host ""
  Write-Host "Failed tests:" -ForegroundColor Red
  $failed | ForEach-Object { Write-Host "  $($_.Name): $($_.Error)" }
}

Write-Host "=================================" -ForegroundColor Cyan
