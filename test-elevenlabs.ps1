# Test direct ElevenLabs API call and save to file
$text = "The first move is what sets everything in motion."
$voice_id = "JBFqnCBsd6RMkjVDRZzb"
$api_key = "sk_cab7322c43100723e15c48bb08ecd0a18fe205bc5b587ac9"
$model_id = "eleven_multilingual_v2"
$output_file = "public/audio/generated/test_direct.mp3"

$headers = @{
    "Xi-Api-Key" = $api_key
    "Content-Type" = "application/json"
}

$body = @{
    text = $text
    model_id = $model_id
} | ConvertTo-Json

# Create output directory if it doesn't exist
$directory = Split-Path -Path $output_file -Parent
if (-not (Test-Path -Path $directory)) {
    New-Item -ItemType Directory -Path $directory -Force | Out-Null
}

# Make the API call and save the response to a file
try {
    Write-Host "Calling ElevenLabs API..."
    Invoke-RestMethod -Uri "https://api.elevenlabs.io/v1/text-to-speech/$voice_id`?output_format=mp3_44100_128" -Method Post -Headers $headers -Body $body -OutFile $output_file
    Write-Host "Successfully generated audio and saved to $output_file"
} catch {
    Write-Host "Error: $_"
} 