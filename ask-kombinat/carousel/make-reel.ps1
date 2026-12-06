# Builds a 1080x1920 Instagram Reel from carousel slides with swipe transitions.
# Usage: powershell -ExecutionPolicy Bypass -File make-reel.ps1
$ErrorActionPreference = 'Continue'
$dir   = Split-Path -Parent $MyInvocation.MyCommand.Path
$build = Join-Path $dir '_build'
New-Item -ItemType Directory -Force $build | Out-Null

# ---- settings ----
$durations = @(2.5, 3.5, 3.5, 3.5, 3.5, 3.5, 4.0)   # seconds per slide
$T      = 0.4                                         # swipe duration
$padTop = 285                                         # (1920 - 1350) / 2
$dotsY  = 1675
$fps    = 30
$n      = $durations.Count

$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
          "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$inv = [Globalization.CultureInfo]::InvariantCulture
function Format-Num([double]$v) { $v.ToString('0.###', $inv) }

# ---- 1. page-indicator overlays (transparent PNG per active slide) ----
Add-Type -AssemblyName System.Drawing
$gap = 30; $x0 = 540 - ($gap * ($n - 1) / 2)
$on  = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 14, 42, 92))
$off = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(64, 14, 42, 92))
for ($a = 0; $a -lt $n; $a++) {
  $bmp = New-Object System.Drawing.Bitmap 1080, 1920, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)
  for ($i = 0; $i -lt $n; $i++) {
    $cx = $x0 + $i * $gap
    $r = if ($i -eq $a) { 9 } else { 7 }
    $brush = if ($i -eq $a) { $on } else { $off }
    $g.FillEllipse($brush, [single]($cx - $r), [single]($dotsY - $r), [single](2 * $r), [single](2 * $r))
  }
  $g.Dispose()
  $bmp.Save("$build\dots-$a.png", [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

# ---- 2. background colour sampled from slide 1 so padding has no seam ----
& ffmpeg -v error -y -i "$dir\slide-1.png" -vf "crop=40:40:900:200,scale=1:1:flags=area,format=rgb24" -f rawvideo "$build\bg.rgb"
$rgb = [IO.File]::ReadAllBytes("$build\bg.rgb")
$bg = "0x" + (($rgb[0..2] | ForEach-Object { $_.ToString('X2') }) -join '')

# ---- 3. swipe sound ----
& ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.4:c=pink:a=0.6" `
  -af "bandpass=f=1800:width_type=o:w=2,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.28,volume=0.5" `
  "$build\whoosh.wav"

# ---- 4. timings ----
$offsets = @(); $acc = 0.0
for ($i = 0; $i -lt $n - 1; $i++) { $acc += $durations[$i] - $T; $offsets += $acc }
$total = ($durations | Measure-Object -Sum).Sum - ($n - 1) * $T

# ---- 5. filter graph ----
$ffArgs = @('-v','error','-y')
for ($i = 0; $i -lt $n; $i++) { $ffArgs += @('-loop','1','-t',(Format-Num $durations[$i]),'-i',"$dir\slide-$($i+1).png") }
for ($a = 0; $a -lt $n; $a++) { $ffArgs += @('-loop','1','-t',(Format-Num $total),'-i',"$build\dots-$a.png") }
$ffArgs += @('-i',"$build\whoosh.wav")
$wIdx = 2 * $n

$f = @()
for ($i = 0; $i -lt $n; $i++) {
  $f += "[$i]scale=1080:1350,pad=1080:1920:0:${padTop}:color=$bg,setsar=1,fps=$fps,format=yuv420p[s$i]"
}
$prev = 's0'
for ($i = 1; $i -lt $n; $i++) {
  $out = "x$i"
  $f += "[$prev][s$i]xfade=transition=slideleft:duration=$(Format-Num $T):offset=$(Format-Num $offsets[$i-1])[$out]"
  $prev = $out
}
$f += "[$prev]noise=alls=5:allf=t[g0]"
$prev = 'g0'
for ($a = 0; $a -lt $n; $a++) {
  $from = if ($a -eq 0) { 0 } else { $offsets[$a-1] + $T / 2 }
  $to   = if ($a -eq $n - 1) { $total + 1 } else { $offsets[$a] + $T / 2 }
  $out = "d$a"
  $f += "[$prev][$($n + $a)]overlay=0:0:enable='between(t,$(Format-Num $from),$(Format-Num $to))'[$out]"
  $prev = $out
}
$f += "[$prev]format=yuv420p[v]"

$split = ($offsets | ForEach-Object -Begin { $k = 0 } -Process { "[w$k]"; $k++ }) -join ''
$f += "[$wIdx]asplit=$($n - 1)$split"
$mix = ""
for ($k = 0; $k -lt $n - 1; $k++) {
  $ms = [int](($offsets[$k]) * 1000)
  $f += "[w$k]adelay=${ms}|${ms}[wd$k]"
  $mix += "[wd$k]"
}
$f += "${mix}amix=inputs=$($n - 1):normalize=0,apad,atrim=0:$(Format-Num $total)[a]"

$graph = $f -join ';'
$ffArgs += @('-filter_complex', $graph, '-map','[v]','-map','[a]',
           '-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-r',"$fps",
           '-c:a','aac','-b:a','192k','-movflags','+faststart','-t',(Format-Num $total),
           "$dir\reel.mp4")
& ffmpeg @ffArgs
Write-Output ("reel.mp4: {0}s, bg {1}" -f (Format-Num $total), $bg)
