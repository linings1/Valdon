$root = Join-Path $PSScriptRoot '..'
$configPath = Join-Path $PSScriptRoot 'subpages.json'
$pages = Get-Content -LiteralPath $configPath -Raw -Encoding UTF8 | ConvertFrom-Json
$templatePath = Join-Path $PSScriptRoot 'subpage-template.html'
$template = Get-Content -LiteralPath $templatePath -Raw -Encoding UTF8
$utf8 = New-Object System.Text.UTF8Encoding $false

foreach ($p in $pages) {
    $html = $template.Replace('{{TITLE}}', $p.title).Replace('{{DESC}}', $p.desc).Replace('{{SECTION}}', $p.section).Replace('{{SLUG}}', $p.slug)
    $out = Join-Path $root ($p.slug + '.html')
    if (Test-Path -LiteralPath $out) {
        $old = [System.IO.File]::ReadAllText($out)
        $css = [regex]::Match($old, 'href="\./Paypath_files/valdon\.css(\?v=[^"]+)"')
        if ($css.Success) {
            $html = $html.Replace('href="./Paypath_files/valdon.css"', "href=`"./Paypath_files/valdon.css$($css.Groups[1].Value)`"")
        }
        $inc = [regex]::Match($old, [regex]::Escape($p.section) + '(\?v=[^"]+)')
        if ($inc.Success) {
            $html = $html.Replace($p.section, ($p.section + $inc.Groups[1].Value))
        }
    }
    [System.IO.File]::WriteAllText($out, $html, $utf8)
}

$today = Get-Date -Format 'yyyy-MM-dd'
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$sb.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
[void]$sb.AppendLine('  <url>')
[void]$sb.AppendLine('    <loc>https://www.valdon.bg/</loc>')
[void]$sb.AppendLine("    <lastmod>$today</lastmod>")
[void]$sb.AppendLine('  </url>')
foreach ($p in $pages) {
    [void]$sb.AppendLine('  <url>')
    [void]$sb.AppendLine("    <loc>https://www.valdon.bg/$($p.slug).html</loc>")
    [void]$sb.AppendLine("    <lastmod>$today</lastmod>")
    [void]$sb.AppendLine('  </url>')
}
[void]$sb.AppendLine('</urlset>')
[System.IO.File]::WriteAllText((Join-Path $root 'sitemap.xml'), $sb.ToString().TrimEnd() + "`n", $utf8)

Write-Host "Generated $($pages.Count) pages and sitemap.xml"
