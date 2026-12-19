# Run from the repository root with PowerShell 7. Indexes official links, not PDFs.
$ErrorActionPreference = 'Stop'
$url = 'https://doclib.ngxgroup.com/_api/Web/Lists(guid%2713a54dad-cf15-4eb4-a4fe-ea461b729ddb%27)/Items?$select=URL,InternationSecIN,Type_of_Submission,Modified&$filter=Type_of_Submission%20eq%20%27Financial%20Statements%27&$top=3500&$orderby=Modified%20desc'
$raw = (curl.exe --globoff -fsSL --max-time 45 $url) -join "`n"
if ($LASTEXITCODE) { throw 'Could not read the official NGX feed. Existing index unchanged.' }
[xml]$feed = $raw
$rows = @($feed.feed.entry.content.properties | ForEach-Object {
  @{
    title = $_.URL.Description
    url = $_.URL.Url
    isin = $_.InternationSecIN
    date = $_.Modified.'#text'
  }
})
$rows | ConvertTo-Json -Depth 4 -Compress | node scripts/build-ngx-index.mjs
if ($LASTEXITCODE) { exit $LASTEXITCODE }
