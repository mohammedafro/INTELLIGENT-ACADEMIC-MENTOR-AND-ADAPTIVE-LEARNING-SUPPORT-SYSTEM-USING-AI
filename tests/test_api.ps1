# Test API Endpoint

$headers = @{
    'Content-Type' = 'application/json'
}

$body = @{
    profile = @{
        skills = "python power bi"
        interests = "data analyst"
        cgpa = $null
    }
} | ConvertTo-Json

Write-Host "Testing /api/predict_profile endpoint..." -ForegroundColor Cyan
Write-Host "Skills: python, power bi" -ForegroundColor Green
Write-Host "Interests: data analyst" -ForegroundColor Green
Write-Host ""

try {
    $response = Invoke-WebRequest -Method Post -Uri 'http://127.0.0.1:5000/api/predict_profile' `
        -Headers $headers -Body $body -UseBasicParsing

    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "SUCCESS! Received predictions:" -ForegroundColor Yellow
    Write-Host ($data | ConvertTo-Json -Depth 3) -ForegroundColor Green
    
    if ($data.predictions -and $data.predictions.Count -gt 0) {
        Write-Host "`nTop Career Matches:" -ForegroundColor Cyan
        foreach ($pred in $data.predictions) {
            $score = [math]::Round($pred.score * 100, 1)
            Write-Host "  - $($pred.career): ${score}% match" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "ERROR: $_" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
}
