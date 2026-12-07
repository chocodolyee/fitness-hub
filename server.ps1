param([int]$Port = 8788)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".ico"  = "image/x-icon"
    ".woff2"= "font/woff2"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")
$Listener.Start()

Write-Output "FITNESS HUB server listening on http://localhost:$Port/"

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response
        try {
            $UrlPath = $Request.Url.AbsolutePath
            if ($UrlPath -eq "/" -or [string]::IsNullOrWhiteSpace($UrlPath)) {
                $UrlPath = "/index.html"
            }
            $RelPath = ($UrlPath.TrimStart("/") -replace "/", "\")
            if ($RelPath.Contains("..")) {
                $Response.StatusCode = 403
                $Response.Close()
                continue
            }
            $FullPath = Join-Path $Root $RelPath
            if (-not (Test-Path -LiteralPath $FullPath -PathType Leaf)) {
                $Response.StatusCode = 404
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $Response.ContentType = "text/plain; charset=utf-8"
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                $Response.Close()
                continue
            }
            $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
            $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
            $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
            $Response.StatusCode = 200
            $Response.ContentType = $Mime
            $Response.Headers.Add("Cache-Control", "no-cache")
            $Response.ContentLength64 = $Bytes.Length
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
            $Response.Close()
        } catch {
            try {
                $Response.StatusCode = 500
                $Response.Close()
            } catch {}
        }
    }
} finally {
    $Listener.Stop()
    $Listener.Close()
}
