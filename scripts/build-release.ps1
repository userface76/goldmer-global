param(
    [string]$OutputRoot = "",
    [string]$ContentDraft = ""
)
$ErrorActionPreference = "Stop"
$repoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$siteRoot = Join-Path $repoRoot "site"
if (-not (Test-Path -LiteralPath (Join-Path $siteRoot "index.html"))) { throw "site/index.html not found." }
if (-not $OutputRoot) { $OutputRoot = Join-Path $repoRoot "releases" }
$OutputRoot = [IO.Path]::GetFullPath($OutputRoot)
if ($OutputRoot.Equals($siteRoot, [StringComparison]::OrdinalIgnoreCase) -or $OutputRoot.StartsWith($siteRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw "OutputRoot must not be inside site/." }
$draftPath = $null
if ($ContentDraft) {
    $draftPath = (Resolve-Path -LiteralPath $ContentDraft).Path
    $draft = Get-Content -LiteralPath $draftPath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($draft.schemaVersion -ne 1) { throw "Unsupported content draft schema." }
    foreach ($key in @("products", "notices", "faqs", "banners")) {
        if ($null -eq $draft.$key) { throw "Content draft is missing $key." }
    }
}
$stamp = (Get-Date -Format "yyyyMMdd-HHmmss") + "-" + [Guid]::NewGuid().ToString("N").Substring(0,6)
$releaseName = "GOLDMER-server-update-$stamp"
$staging = Join-Path $OutputRoot $releaseName
New-Item -ItemType Directory -Path $staging | Out-Null
Copy-Item -LiteralPath $siteRoot -Destination (Join-Path $staging "public") -Recurse
$docsPath = Join-Path $staging "docs"
New-Item -ItemType Directory -Path $docsPath | Out-Null
Copy-Item -LiteralPath (Join-Path $repoRoot "docs\server-update.md") -Destination (Join-Path $docsPath "server-update.md")
if ($draftPath) {
    $contentPath = Join-Path $staging "content"
    New-Item -ItemType Directory -Path $contentPath | Out-Null
    Copy-Item -LiteralPath $draftPath -Destination (Join-Path $contentPath "content-draft.json")
}
$entries = @(Get-ChildItem -LiteralPath $staging -File -Recurse | ForEach-Object {
    [PSCustomObject]@{
        path = $_.FullName.Substring($staging.Length + 1).Replace('\','/')
        bytes = $_.Length
        sha256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    }
})
[PSCustomObject]@{ createdAt = (Get-Date).ToUniversalTime().ToString("o"); files = $entries } |
    ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $staging "manifest.json") -Encoding UTF8
$archive = Join-Path $OutputRoot ($releaseName + ".zip")
Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $archive -CompressionLevel Optimal
Get-Item -LiteralPath $archive | Select-Object FullName,Length
