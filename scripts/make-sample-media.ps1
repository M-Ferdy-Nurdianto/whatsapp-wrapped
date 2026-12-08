Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\examples'
$root = Join-Path $outDir 'contoh-chat-media'
if (Test-Path $root) { Remove-Item $root -Recurse -Force }
New-Item -ItemType Directory -Path $root -Force | Out-Null

$photos = @(
  @{ Name = 'IMG-20240512-WA0001.jpg'; Top = '#0E3B24'; Bottom = '#25D366'; Label = 'Kopi sore' },
  @{ Name = 'IMG-20240512-WA0002.jpg'; Top = '#2A1720'; Bottom = '#F0B24A'; Label = 'Senja' },
  @{ Name = 'IMG-20240601-WA0003.jpg'; Top = '#0B0F0E'; Bottom = '#1D2522'; Label = 'Nongkrong' },
  @{ Name = 'IMG-20240718-WA0004.jpg'; Top = '#241621'; Bottom = '#F07167'; Label = 'Liburan' },
  @{ Name = 'IMG-20240803-WA0005.jpg'; Top = '#12492D'; Bottom = '#9BA8A3'; Label = 'Hujan' },
  @{ Name = 'IMG-20240909-WA0006.jpg'; Top = '#1A1526'; Bottom = '#25D366'; Label = 'Konser' }
)

foreach ($p in $photos) {
  $bmp = New-Object System.Drawing.Bitmap 800, 800
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $rect = New-Object System.Drawing.Rectangle 0, 0, 800, 800
  $c1 = [System.Drawing.ColorTranslator]::FromHtml($p.Top)
  $c2 = [System.Drawing.ColorTranslator]::FromHtml($p.Bottom)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, $c1, $c2, 45
  $g.FillRectangle($brush, $rect)

  $circle = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(38, 255, 255, 255))
  $g.FillEllipse($circle, 430, 120, 420, 420)
  $g.FillEllipse($circle, -120, 500, 380, 380)

  $font = New-Object System.Drawing.Font 'Segoe UI', 64, ([System.Drawing.FontStyle]::Bold)
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(240, 244, 241, 230))
  $g.DrawString($p.Label, $font, $white, 56, 620)

  $small = New-Object System.Drawing.Font 'Segoe UI', 26, ([System.Drawing.FontStyle]::Regular)
  $g.DrawString('contoh media', $small, $white, 60, 706)

  $bmp.Save((Join-Path $root $p.Name), [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $g.Dispose(); $bmp.Dispose()
}

# Minimal RIFF/WebP headers so the files count as stickers in the export.
$webp = [byte[]](0x52,0x49,0x46,0x46,0x24,0x00,0x00,0x00,0x57,0x45,0x42,0x50,0x56,0x50,0x38,0x20)
[System.IO.File]::WriteAllBytes((Join-Path $root 'STK-20240512-WA0007.webp'), $webp)
[System.IO.File]::WriteAllBytes((Join-Path $root 'STK-20240601-WA0008.webp'), $webp)
[System.IO.File]::WriteAllBytes((Join-Path $root 'STK-20251221-WA0010.webp'), $webp)

$chat = @'
12/05/24 21.45 - Pesan dan panggilan terenkripsi secara end-to-end. Tidak seorang pun di luar chat ini, termasuk WhatsApp, yang dapat membaca atau mendengarkannya.
12/05/24 21.46 - Budi: Halo Ani, gimana kabarnya? 😄
12/05/24 21.47 - Ani: Baik banget Bud, wkwkwk
12/05/24 21.48 - Ani: Ini lagi ngerjain project baru, lumayan seru 🔥
12/05/24 21.50 - Budi: IMG-20240512-WA0001.jpg (file terlampir)
12/05/24 21.51 - Ani: Keren banget fotonya! 😍
12/05/24 22.05 - Budi: IMG-20240512-WA0002.jpg (file terlampir)
12/05/24 22.07 - Ani: Senjanya bagus banget, kita ke sana lagi ya
12/05/24 22.10 - Budi: STK-20240512-WA0007.webp (file terlampir)
12/05/24 22.11 - Ani: Stikernya absurd wkwkwk
13/05/24 01.15 - Budi: Masih melek gak? 😂
13/05/24 08.30 - Ani: Baru bangun hehe, ketiduran semalam
13/05/24 08.32 - Budi: PTT-20240513-WA0009.opus (file terlampir)
13/05/24 09.02 - Ani: Nanti aku dengerin ya
01/06/24 14.20 - Ani: Bud, jadi nongkrong sabtu ini?
01/06/24 14.22 - Budi: Jadi dong, jam 4 sore di tempat biasa
01/06/24 14.25 - Ani: IMG-20240601-WA0003.jpg (file terlampir)
01/06/24 14.26 - Budi: Wah itu tempat lama kita
01/06/24 14.30 - Ani: STK-20240601-WA0008.webp (file terlampir)
18/07/24 10.05 - Budi: Liburan kemana tahun ini?
18/07/24 10.10 - Ani: Belum tau, kamu ada ide?
18/07/24 10.12 - Budi: IMG-20240718-WA0004.jpg (file terlampir)
18/07/24 10.14 - Ani: Itu pantai kan? Aku mau banget
18/07/24 10.15 - Budi: Ayo kita rencanain
03/08/24 19.40 - Ani: Hujan gede banget di sini
03/08/24 19.41 - Budi: Di sini juga, bawa payung gak?
03/08/24 19.42 - Ani: Gak bawa, padahal tadi panas ☀️
03/08/24 19.45 - Budi: IMG-20240803-WA0005.jpg (file terlampir)
09/09/24 20.10 - Budi: Konser bulan depan jadi nonton gak?
09/09/24 20.12 - Ani: Jadi dong, tiketnya udah kamu beli?
09/09/24 20.13 - Budi: Udah, aku beli dua
09/09/24 20.15 - Ani: IMG-20240909-WA0006.jpg (file terlampir)
09/09/24 20.16 - Ani: Aku udah nyiapin outfit dari sekarang wkwkwk
14/02/25 21.00 - Budi: Selamat hari kasih sayang, Ani
14/02/25 21.02 - Ani: Makasih Bud, kamu juga ya
14/02/25 21.03 - Budi: Makasih sudah jadi teman chat paling seru
14/02/25 21.05 - Ani: Wkwkwk dasar
14/02/25 21.06 - Budi: Panggilan video tak terjawab
01/03/25 08.00 - Ani: Pagi, udah sarapan?
01/03/25 08.02 - Budi: Udah, kamu?
01/03/25 08.03 - Ani: Belum, mau bikin kopi dulu
01/03/25 08.05 - Budi: Kirim foto kopinya dong
01/03/25 08.07 - Ani: <Media tidak disertakan>
01/03/25 08.08 - Budi: Yaudah lain kali
20/06/25 23.50 - Budi: Masih bangun?
20/06/25 23.51 - Ani: Bangun dong, lagi nonton
20/06/25 23.52 - Budi: Film apa?
20/06/25 23.54 - Ani: Film lama, kamu pasti bosen
20/06/25 23.55 - Budi: Coba aja, aku ikut nonton
20/06/25 23.57 - Ani: Wkwkwk yaudah
05/10/25 16.00 - Ani: Bud, makasih ya kemarin udah bantuin
05/10/25 16.02 - Budi: Sama sama, itu gampang kok
05/10/25 16.03 - Ani: Tetep aja aku terbantu
05/10/25 16.05 - Budi: Kapan kapan bantuin aku juga ya
05/10/25 16.06 - Ani: Siap, wkwkwk
21/12/25 20.30 - Budi: Rencana akhir tahun gimana?
21/12/25 20.32 - Ani: Belum ada, kamu?
21/12/25 20.33 - Budi: Nonton bareng aja di rumah
21/12/25 20.34 - Ani: Boleh tuh, aku bawa camilan
21/12/25 20.35 - Budi: Deal 👍
21/12/25 20.36 - Ani: STK-20251221-WA0010.webp (file terlampir)
21/12/25 20.37 - Budi: Wkwkwk stiker itu lagi
'@

$utf8 = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText((Join-Path $root '_chat.txt'), $chat, $utf8)

$zipPath = Join-Path $outDir 'contoh-chat-media.zip'
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $root '*') -DestinationPath $zipPath -CompressionLevel Optimal

Get-ChildItem $root | Select-Object Name, Length
Write-Output ("ZIP: {0} ({1:N0} bytes)" -f $zipPath, (Get-Item $zipPath).Length)
