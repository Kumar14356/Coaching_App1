# Comprehensive API Test Script
# Tests all endpoints: Auth, Payments, Enrollments, Courses

$baseUrl = "http://localhost:5000"
$results = @()

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Endpoint,
        [string]$Token,
        [hashtable]$Body
    )
    
    try {
        $headers = @{ "Content-Type" = "application/json" }
        if ($Token) {
            $headers["Authorization"] = "Bearer $Token"
        }
        
        $url = "$baseUrl$Endpoint"
        $params = @{
            Uri = $url
            Method = $Method
            Headers = $headers
            UseBasicParsing = $true
        }
        
        if ($Body) {
            $params["Body"] = $Body | ConvertTo-Json
        }
        
        $response = Invoke-WebRequest @params
        $data = $response.Content | ConvertFrom-Json
        
        $result = @{
            Name = $Name
            Status = "PASS"
            Code = $response.StatusCode
            Message = $data.message
        }
    }
    catch {
        $errorBody = $_.ErrorDetails.Message
        if ($errorBody) {
            $data = $errorBody | ConvertFrom-Json
            $errorMsg = $data.message
        } else {
            $errorMsg = $_.Exception.Message
        }
        
        $result = @{
            Name = $Name
            Status = "FAIL"
            Code = $_.Exception.Response.StatusCode
            Message = $errorMsg
        }
    }
    
    $results += $result
    $statusSymbol = if ($result.Status -eq "PASS") { "[OK]" } else { "[ERR]" }
    Write-Host "$statusSymbol $($result.Name) (HTTP $($result.Code)) - $($result.Message)"
    
    return $result
}

Write-Host "`n========== COACHING APP API TEST SUITE ==========`n"

# 1. AUTH TESTS
Write-Host "1. AUTHENTICATION TESTS"
Write-Host "========================`n"

$loginBody = @{
    email = "admin@coaching.com"
    password = "admin123"
}
$loginResult = Test-Endpoint "Auth - Login" "POST" "/api/auth/login" $null $loginBody
$token = if ($loginResult.Status -eq "PASS") { 
    $response = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body ($loginBody | ConvertTo-Json) -UseBasicParsing
    ($response.Content | ConvertFrom-Json).data.token 
} else { $null }

if ($token) {
    Write-Host "`nToken obtained: $($token.Substring(0, 20))...`n"
    Test-Endpoint "Auth - Get Current User" "GET" "/api/auth/me" $token $null | Out-Null
}

# 2. PAYMENT TESTS
Write-Host "`n2. PAYMENT TESTS"
Write-Host "================`n"

$createOrderBody = @{
    courseId = 1
    amount = 499.0
}
$orderResult = Test-Endpoint "Payments - Create Order" "POST" "/api/payments/create" $token $createOrderBody

# Get order details if create succeeded
$orderId = $null
if ($orderResult.Status -eq "PASS") {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/payments/create" -Method POST -Headers @{"Content-Type"="application/json"; "Authorization"="Bearer $token"} -Body ($createOrderBody | ConvertTo-Json) -UseBasicParsing
    $data = $response.Content | ConvertFrom-Json
    $orderId = $data.data.razorpay_order_id
    Write-Host "Mock Order ID: $orderId`n"
}

# Test verify endpoint with mock data
if ($orderId) {
    $verifyBody = @{
        razorpay_order_id = $orderId
        razorpay_payment_id = "mock_payment_$((Get-Random))"
        razorpay_signature = "mock_signature_$(Get-Random)"
        courseId = 1
        amount = 49900
    }
    Test-Endpoint "Payments - Verify Payment (Mock)" "POST" "/api/payments/verify" $token $verifyBody | Out-Null
}

# Test other payment endpoints
Test-Endpoint "Payments - My Payments" "GET" "/api/payments/my-payments" $token $null | Out-Null

# 3. ENROLLMENT TESTS
Write-Host "`n3. ENROLLMENT TESTS"
Write-Host "===================`n"

Test-Endpoint "Enrollment - My Courses" "GET" "/api/enroll/my-courses" $token $null | Out-Null

# 4. COURSE TESTS
Write-Host "`n4. COURSE TESTS"
Write-Host "===============`n"

Test-Endpoint "Courses - Get All" "GET" "/api/courses" $null $null | Out-Null
Test-Endpoint "Courses - Get Carousel" "GET" "/api/courses/carousel" $null $null | Out-Null

# 5. SLIDERS TEST
Write-Host "`n5. SLIDERS TEST"
Write-Host "===============`n"

Test-Endpoint "Sliders - Get All" "GET" "/api/sliders" $null $null | Out-Null

# SUMMARY
Write-Host "`n========== TEST SUMMARY ==========`n"
$passed = ($results | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($results | Where-Object { $_.Status -eq "FAIL" }).Count
$total = $results.Count

Write-Host "Total Tests: $total"
Write-Host "Passed: $passed"
Write-Host "Failed: $failed"
Write-Host "`n"

if ($failed -eq 0) {
    Write-Host "ALL TESTS PASSED!"
} else {
    Write-Host "Some tests failed. Review above for details."
}
