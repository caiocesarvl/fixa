# Desenha o ícone da Fixa (cabeça de arara de perfil) em 16/32/48/128 px, e um .ico para o Windows.
Add-Type -AssemblyName System.Drawing
$dest = Join-Path $PSScriptRoot 'src\icones'
New-Item -ItemType Directory -Force $dest | Out-Null
function C($r, $g, $b) { [System.Drawing.Color]::FromArgb($r, $g, $b) }
function P($x, $y) { New-Object System.Drawing.PointF([single]$x, [single]$y) }

function Desenhar([int]$n) {
  $bmp = New-Object System.Drawing.Bitmap($n, $n)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.PixelOffsetMode = 'HighQuality'; $g.Clear([System.Drawing.Color]::Transparent)
  $g.ScaleTransform([single]($n / 128.0), [single]($n / 128.0))

  # fundo: quadrado arredondado azul (as penas azuis da arara)
  $r = 30; $fundo = New-Object System.Drawing.Drawing2D.GraphicsPath
  $fundo.AddArc(0, 0, 2*$r, 2*$r, 180, 90); $fundo.AddArc(128-2*$r, 0, 2*$r, 2*$r, 270, 90)
  $fundo.AddArc(128-2*$r, 128-2*$r, 2*$r, 2*$r, 0, 90); $fundo.AddArc(0, 128-2*$r, 2*$r, 2*$r, 90, 90); $fundo.CloseFigure()
  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush((P 0 0), (P 128 128), (C 38 110 230), (C 20 62 160))
  $g.FillPath($grad, $fundo)
  $g.SetClip($fundo)

  # penas amarelas e verdes da nuca (atrás da cabeça)
  $amarelo = New-Object System.Drawing.Drawing2D.GraphicsPath
  $amarelo.AddBezier((P -10 70), (P 10 70), (P 30 92), (P 34 138)); $amarelo.AddLine((P 34 138), (P -10 138)); $amarelo.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (C 255 196 0)), $amarelo)

  # cabeça vermelha
  $cab = New-Object System.Drawing.Drawing2D.GraphicsPath
  $cab.AddBezier((P 18 120), (P 8 70), (P 26 22), (P 66 20))
  $cab.AddBezier((P 66 20), (P 96 19), (P 104 44), (P 100 66))
  $cab.AddBezier((P 100 66), (P 96 92), (P 78 104), (P 70 138))
  $cab.AddLine((P 70 138), (P 22 138)); $cab.CloseFigure()
  $g.FillPath((New-Object System.Drawing.Drawing2D.LinearGradientBrush((P 20 20), (P 90 120), (C 238 52 46), (C 196 24 30))), $cab)

  # máscara branca do rosto
  $masc = New-Object System.Drawing.Drawing2D.GraphicsPath
  $masc.AddBezier((P 56 44), (P 66 32), (P 90 34), (P 96 50))
  $masc.AddBezier((P 96 50), (P 98 64), (P 88 76), (P 72 76))
  $masc.AddBezier((P 72 76), (P 58 76), (P 50 58), (P 56 44)); $masc.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (C 250 246 238)), $masc)

  # olho
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (C 255 205 60)), 64, 44, 18, 18)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (C 20 20 24)), 68, 48, 10, 10)
  $g.FillEllipse([System.Drawing.Brushes]::White, 71, 49, 4, 4)

  # bico de baixo (escuro)
  $baixo = New-Object System.Drawing.Drawing2D.GraphicsPath
  $baixo.AddBezier((P 86 78), (P 92 96), (P 100 102), (P 110 100))
  $baixo.AddBezier((P 110 100), (P 108 90), (P 104 82), (P 98 74)); $baixo.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush (C 40 40 46)), $baixo)

  # bico de cima (marfim, curvo, em gancho)
  $cima = New-Object System.Drawing.Drawing2D.GraphicsPath
  $cima.AddBezier((P 88 44), (P 112 34), (P 132 56), (P 120 96))
  $cima.AddBezier((P 120 96), (P 118 104), (P 112 106), (P 112 96))
  $cima.AddBezier((P 112 96), (P 112 80), (P 100 74), (P 86 78))
  $cima.AddBezier((P 86 78), (P 82 66), (P 82 52), (P 88 44)); $cima.CloseFigure()
  $g.FillPath((New-Object System.Drawing.Drawing2D.LinearGradientBrush((P 86 40), (P 124 100), (C 255 250 238), (C 222 208 180))), $cima)
  $g.DrawPath((New-Object System.Drawing.Pen((C 90 80 70), 1.5)), $cima)

  $g.ResetClip(); $g.Dispose()
  $bmp
}

# Marca de correção: um check feito de pena de arara (amarelo, vermelho e ponta azul).
# Aparece no balão de sugestão dos sites e na etiqueta "Revisando…" do Windows.
function DesenharCorrecao([int]$n) {
  $bmp = New-Object System.Drawing.Bitmap($n, $n)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.PixelOffsetMode = 'HighQuality'; $g.Clear([System.Drawing.Color]::Transparent)
  $g.ScaleTransform([single]($n / 128.0), [single]($n / 128.0))
  $r = 30; $fundo = New-Object System.Drawing.Drawing2D.GraphicsPath
  $fundo.AddArc(0, 0, 2*$r, 2*$r, 180, 90); $fundo.AddArc(128-2*$r, 0, 2*$r, 2*$r, 270, 90)
  $fundo.AddArc(128-2*$r, 128-2*$r, 2*$r, 2*$r, 0, 90); $fundo.AddArc(0, 128-2*$r, 2*$r, 2*$r, 90, 90); $fundo.CloseFigure()
  $azul = C 36 99 214
  $g.FillPath((New-Object System.Drawing.SolidBrush $azul), $fundo)
  function Traco($cor, $x1, $y1, $x2, $y2, $w) {
    $p = New-Object System.Drawing.Pen($cor, [single]$w); $p.StartCap = 'Round'; $p.EndCap = 'Round'
    $g.DrawLine($p, [single]$x1, [single]$y1, [single]$x2, [single]$y2); $p.Dispose()
  }
  Traco (C 255 196 0) 30 68 54 94 18      # perna curta, amarela
  Traco (C 226 48 44) 54 94 102 32 18     # perna longa, vermelha
  Traco (C 127 211 255) 88 50 102 32 18   # ponta azul da pena
  foreach ($b in @(@(66, 66, 76, 74), @(74, 56, 84, 64), @(82, 46, 90, 52))) { Traco $azul $b[0] $b[1] $b[2] $b[3] 3 }  # barbas da pena
  $g.Dispose()
  $bmp
}
$b = DesenharCorrecao 64; $b.Save((Join-Path $dest 'correcao64.png'), [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose()

foreach ($n in 16, 32, 48, 128) { $b = Desenhar $n; $b.Save((Join-Path $dest "icone$n.png"), [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose() }
# revisor.ico para o Windows (ícone perto do relógio e atalho do menu Iniciar): PNGs dentro de um .ico
$tamanhos = 16, 24, 32, 48, 64, 256
$pngs = foreach ($n in $tamanhos) { $b = Desenhar $n; $ms = New-Object IO.MemoryStream; $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose(); , $ms.ToArray() }
$ico = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter($ico)
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$tamanhos.Count)
$pos = 6 + 16 * $tamanhos.Count
for ($i = 0; $i -lt $tamanhos.Count; $i++) {
  $n = $tamanhos[$i]; $d = if ($n -ge 256) { 0 } else { $n }
  $w.Write([byte]$d); $w.Write([byte]$d); $w.Write([byte]0); $w.Write([byte]0); $w.Write([uint16]1); $w.Write([uint16]32)
  $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$pos); $pos += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Flush(); [IO.File]::WriteAllBytes((Join-Path (Split-Path $PSScriptRoot) 'revisor.ico'), $ico.ToArray())
"Ícones em $dest"
