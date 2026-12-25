Add-Type -AssemblyName System.Drawing
$ci=[Globalization.CultureInfo]::InvariantCulture
function Get-Set($key,$font,$style,$letters){
  $ff=New-Object Drawing.FontFamily $font; $em=100.0
  $fmt=[Drawing.StringFormat]::GenericTypographic; $bmp=New-Object Drawing.Bitmap 10,10; $g=[Drawing.Graphics]::FromImage($bmp); $g.PageUnit='Pixel'; $f=New-Object Drawing.Font $ff,$em,$style,([Drawing.GraphicsUnit]::Pixel)
  $zero=New-Object Drawing.PointF 0,0
  $cap=New-Object Drawing.Drawing2D.GraphicsPath; $cap.AddString('H',$ff,[int]$style,$em,$zero,$fmt); $k=74/$cap.GetBounds().Height; $base=$cap.GetBounds().Bottom
  $out=@()
  foreach($ch in $letters.ToCharArray()){ $p=New-Object Drawing.Drawing2D.GraphicsPath; $p.AddString([string]$ch,$ff,[int]$style,$em,$zero,$fmt)
    $w=$g.MeasureString([string]$ch,$f,$zero,$fmt).Width*$k; $d=New-Object Text.StringBuilder; $pts=$p.PathPoints; $ty=$p.PathTypes; $i=0
    $q={param($a) [string]::Format($ci,'{0:0.#} {1:0.#}',($a.X*$k),(($a.Y-$base)*$k))}
    while($i -lt $pts.Length){ $t=$ty[$i] -band 7; if($t -eq 0){[void]$d.Append('M'+(& $q $pts[$i]));$e=$i;$i++}elseif($t -eq 1){[void]$d.Append('L'+(& $q $pts[$i]));$e=$i;$i++}else{[void]$d.Append('C'+(& $q $pts[$i])+' '+(& $q $pts[$i+1])+' '+(& $q $pts[$i+2]));$e=$i+2;$i+=3}; if($ty[$e] -band 128){[void]$d.Append('Z')} }
    $out+="'$ch':["+[string]::Format($ci,'{0:0.#}',$w)+",'"+$d.ToString()+"']" }
  "GLY.$key={"+($out -join ',')+"};" }
$b=[Drawing.FontStyle]::Bold;$r=[Drawing.FontStyle]::Regular
$t=@('// Letter outlines for the wordmarks of the 3D games',(Get-Set 'D1' 'Impact' $r 'MIXDO'),(Get-Set 'D2' 'Bahnschrift' $b 'SIXWAYDON'),(Get-Set 'D3' 'Segoe UI Light' $r 'FADERCHMB'),(Get-Set 'D4' 'Palatino Linotype' $b 'THEISLANDOFG'))
[IO.File]::WriteAllText((Join-Path $args[0] 'glyphs3d.js'),($t -join "`n")+"`n")
