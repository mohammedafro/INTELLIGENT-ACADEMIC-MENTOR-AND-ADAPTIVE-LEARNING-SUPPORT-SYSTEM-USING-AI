# Run multiple prediction tests and retrain model

$headers = @{'Content-Type'='application/json'}

$tests = @(
    @{skills='python, sql'; interests='data science'; cgpa=$null},
    @{skills='excel, power bi'; interests='data analyst'; cgpa=$null},
    @{skills='javascript, react'; interests='web development'; cgpa=$null},
    @{skills='communication, leadership'; interests='management'; cgpa=$null},
    @{skills='teaching, public speaking'; interests='education'; cgpa=$null}
)

function Invoke-Predict($payload) {
    $json = @{profile=$payload} | ConvertTo-Json
    try {
        $r = Invoke-RestMethod -Method Post -Uri 'http://localhost:5000/api/predict_profile' -Body $json -Headers $headers
        return $r
    } catch {
        Write-Host "Request failed: $_" -ForegroundColor Red
        return $null
    }
}

Write-Host "Running prediction tests..." -ForegroundColor Cyan
$results = @()
foreach ($t in $tests) {
    Write-Host "\nTest: skills=$($t.skills); interests=$($t.interests)" -ForegroundColor Yellow
    $res = Invoke-Predict $t
    if ($res -ne $null) {
        $results += @{input=$t; output=$res}
        $res | ConvertTo-Json -Depth 5 | Write-Host
    }
}

# Retrain model
Write-Host "\nStarting retraining..." -ForegroundColor Cyan
try {
    Push-Location backend
    # Use project-root venv to run the training script
    ..\venv\Scripts\python.exe models\train.py
    Pop-Location
    Write-Host "Retraining completed." -ForegroundColor Green
} catch {
    Write-Host "Retraining failed: $_" -ForegroundColor Red
}

# Restart backend
Write-Host "\nRestarting backend..." -ForegroundColor Cyan
try {
    taskkill /F /IM python.exe 2>$null
    Start-Sleep -Seconds 2
    # start backend in background using Start-Process
    Start-Process -FilePath '..\venv\Scripts\python.exe' -ArgumentList '.\backend\app.py' -WindowStyle Hidden
    Start-Sleep -Seconds 4
    Write-Host "Backend restarted (background process started)." -ForegroundColor Green
} catch {
    Write-Host "Failed to restart backend: $_" -ForegroundColor Red
}

# Re-run tests after retrain
Write-Host "\nRe-running prediction tests after retrain..." -ForegroundColor Cyan
foreach ($t in $tests) {
    Write-Host "\nTest: skills=$($t.skills); interests=$($t.interests)" -ForegroundColor Yellow
    $res = Invoke-Predict $t
    if ($res -ne $null) {
        $res | ConvertTo-Json -Depth 5 | Write-Host
    }
}

Write-Host "\nDone." -ForegroundColor Cyan
