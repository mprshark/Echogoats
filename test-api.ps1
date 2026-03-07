# Test our API endpoint
$text = "The first move is what sets everything in motion."
$voice_id = "JBFqnCBsd6RMkjVDRZzb"
$model_id = "eleven_multilingual_v2"

$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    text = $text
    voiceId = $voice_id
    modelId = $model_id
} | ConvertTo-Json

Write-Host "Calling our API endpoint at http://localhost:9002/api/generate-voice..."
Write-Host "Request body: $body"

try {
    $response = Invoke-RestMethod -Uri "http://localhost:9002/api/generate-voice" -Method Post -Headers $headers -Body $body -ErrorAction Stop
    Write-Host "Successfully generated audio"
    Write-Host "Audio URL: $($response.audioUrl)"
    Write-Host "Audio Filename: $($response.audioFilename)"
    Write-Host "Generation ID: $($response.metadata.id)"
} catch {
    Write-Host "Error: $_"
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)"
    
    try {
        $errorResponse = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorResponse)
        $errorMessage = $reader.ReadToEnd()
        Write-Host "Error details: $errorMessage"
    } catch {
        Write-Host "Could not read error details: $_"
    }
} 