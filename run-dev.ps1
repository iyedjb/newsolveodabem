# Move to project root (this file location)
Set-Location -Path $PSScriptRoot

# Set environment variable
$env:NODE_ENV = "development"

# Optional: show network IP
Write-Host "Starting server on local network..."
ipconfig | findstr "IPv4"

# Run the app
npx tsx server/index.ts
