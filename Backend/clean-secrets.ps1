# PowerShell script to clean secrets from git history
# This will filter all commits and replace secrets in .env files

$repoPath = Get-Location

# Use git filter-branch to replace secrets in all commits
git filter-branch -f --tree-filter 'if (Test-Path Backend\.env) {
  (Get-Content Backend\.env) -replace "CASHFREE_APP_ID=.*", "CASHFREE_APP_ID=YOUR_CASHFREE_APP_ID" -replace "CASHFREE_SECRET_KEY=.*", "CASHFREE_SECRET_KEY=YOUR_CASHFREE_SECRET_KEY" -replace "EMAIL_USER=.*", "EMAIL_USER=your-email@gmail.com" -replace "EMAIL_PASSWORD=.*", "EMAIL_PASSWORD=your-app-password" | Set-Content Backend\.env
}' -- --all

Write-Host "Git history cleaned!"
