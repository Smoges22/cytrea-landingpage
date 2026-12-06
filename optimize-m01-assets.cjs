"use strict";
// Deterministic size derivatives of genuine owned PNGs, using installed Windows
// image tooling. No AI generation, retouching, replacement identity or new package.
const {execFileSync} = require("node:child_process");
const script = String.raw`
Add-Type -AssemblyName System.Drawing
$m01Root = [Environment]::GetEnvironmentVariable('CYTREA_ASSET_ROOT')
$m01Plans = @(
  @{Source='cytrea-wordmark-trimmed.png'; Target='cytrea-wordmark-web.png'; Width=360},
  @{Source='Cytrea-logo.png'; Target='cytrea-icon-web.png'; Width=64}
)
foreach ($m01Plan in $m01Plans) {
  $m01Image = [System.Drawing.Image]::FromFile((Join-Path $m01Root ('images/branding/' + $m01Plan.Source)))
  $m01Height = [int][Math]::Round($m01Image.Height * $m01Plan.Width / $m01Image.Width)
  $m01Bitmap = New-Object System.Drawing.Bitmap($m01Plan.Width, $m01Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $m01Graphics = [System.Drawing.Graphics]::FromImage($m01Bitmap)
  try {
    $m01Graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $m01Graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $m01Graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $m01Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $m01Graphics.DrawImage($m01Image, 0, 0, $m01Plan.Width, $m01Height)
    $m01Bitmap.Save((Join-Path $m01Root ('images/branding/' + $m01Plan.Target)), [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Output ($m01Plan.Target + ' ' + $m01Plan.Width + 'x' + $m01Height)
  } finally {
    $m01Graphics.Dispose()
    $m01Bitmap.Dispose()
    $m01Image.Dispose()
  }
}`;
process.stdout.write(execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {cwd: __dirname, env: {...process.env, CYTREA_ASSET_ROOT: __dirname}, encoding: "utf8"}));
