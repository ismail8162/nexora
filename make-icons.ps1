# NEXORA raster assets: legacy launcher PNGs (Android 7-7.1) and the splash logo PNG.
# Geometry and colours match design/brand.js.
Add-Type -AssemblyName System.Drawing
$root = $PSScriptRoot
function Col($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
$logo = @(
    @{ pts = @(@(20,30),@(36,20),@(80,70),@(64,80)); g = @(20,25,80,75,'#4A5059','#C0C6CE') },
    @{ pts = @(@(20,84),@(20,30),@(36,20),@(36,74)); g = @(28,20,28,84,'#F4F6F8','#8A929C') },
    @{ pts = @(@(64,80),@(64,26),@(80,16),@(80,70)); g = @(72,16,72,80,'#8A929C','#F4F6F8') }
)
function Draw-Logo($g, [float]$ox, [float]$oy, [float]$size) {
    $f = $size / 100.0
    foreach ($p in $logo) {
        $pts = [System.Drawing.PointF[]]($p.pts | ForEach-Object { New-Object System.Drawing.PointF ($ox + $_[0] * $f), ($oy + $_[1] * $f) })
        $a = $p.g
        $b = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.PointF ($ox + $a[0]*$f), ($oy + $a[1]*$f)), (New-Object System.Drawing.PointF ($ox + $a[2]*$f), ($oy + $a[3]*$f + 0.01)), (Col $a[4]), (Col $a[5])
        $g.FillPolygon($b, $pts)
    }
}

# Legacy launcher icons
$sizes = @{ "mdpi" = 48; "hdpi" = 72; "xhdpi" = 96; "xxhdpi" = 144; "xxxhdpi" = 192 }
foreach ($k in $sizes.Keys) {
    $s = $sizes[$k]
    $bmp = New-Object System.Drawing.Bitmap $s, $s
    $g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = "AntiAlias"; $g.Clear([System.Drawing.Color]::Transparent)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $r = $s * 0.22; $x0 = $s * 0.04; $w = $s * 0.92
    $path.AddArc($x0, $x0, $r, $r, 180, 90); $path.AddArc($x0 + $w - $r, $x0, $r, $r, 270, 90)
    $path.AddArc($x0 + $w - $r, $x0 + $w - $r, $r, $r, 0, 90); $path.AddArc($x0, $x0 + $w - $r, $r, $r, 90, 90); $path.CloseFigure()
    $g.FillPath((New-Object System.Drawing.SolidBrush (Col '#090B0F')), $path)
    $g.SetClip($path)
    $band = [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF ($s*0.55), 0), (New-Object System.Drawing.PointF ($s*0.83), 0), (New-Object System.Drawing.PointF ($s*0.17), $s), (New-Object System.Drawing.PointF 0, $s), (New-Object System.Drawing.PointF 0, ($s*0.83)))
    $g.FillPolygon((New-Object System.Drawing.SolidBrush (Col '#171A20')), $band)
    $g.ResetClip()
    Draw-Logo $g ($s*0.18) ($s*0.18) ($s*0.64)
    $dir = Join-Path $root "res\mipmap-$k"; New-Item -ItemType Directory -Force $dir | Out-Null
    $bmp.Save((Join-Path $dir "ic_launcher.png"), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
}

# Splash logo (symbol + wordmark + tagline), transparent, shown on obsidian
$pfc = New-Object System.Drawing.Text.PrivateFontCollection
$pfc.AddFontFile((Join-Path $root "assets\fonts\SpaceGrotesk-Bold.ttf"))
$pfc.AddFontFile((Join-Path $root "assets\fonts\Inter-Regular.ttf"))
$sg = $pfc.Families | Where-Object { $_.Name -like "Space*" } | Select-Object -First 1
$it = $pfc.Families | Where-Object { $_.Name -like "Inter*" } | Select-Object -First 1
$W = 720; $H = 600
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = "AntiAlias"; $g.TextRenderingHint = "AntiAliasGridFit"; $g.Clear([System.Drawing.Color]::Transparent)
Draw-Logo $g (($W - 260) / 2) 20 260
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = "Center"
$font = New-Object System.Drawing.Font $sg, 92, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$wb = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.PointF 0, 300), (New-Object System.Drawing.PointF 0, 410), (Col '#F4F6F8'), (Col '#9AA1AA')
$g.DrawString("NEXORA", $font, $wb, (New-Object System.Drawing.RectangleF 0, 300, $W, 120), $fmt)
$font2 = New-Object System.Drawing.Font $it, 34, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$dot = [string][char]0x00B7
$g.DrawString("Convert  $dot  Manage  $dot  Transform", $font2, (New-Object System.Drawing.SolidBrush (Col '#C0C6CE')), (New-Object System.Drawing.RectangleF 0, 430, $W, 60), $fmt)
$dir = Join-Path $root "res\drawable-nodpi"; New-Item -ItemType Directory -Force $dir | Out-Null
$bmp.Save((Join-Path $dir "splash_logo.png"), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
"icons + splash done (fonts: $($sg.Name), $($it.Name))"
