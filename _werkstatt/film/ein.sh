#!/bin/bash
# ein.sh <name> : Film, Ton, Titelbild und fertige Datei
cd "$(dirname "$0")"; n=$1; unset PLAN
[ -s teile/$n.mp4 ] && [ teile/$n.mp4 -nt plan/$n.json ] || v/bin/python film.py $n 2>&1 | grep -v -i fontconfig
v/bin/python ton.py $n; bash master.sh ton/$n-roh.wav ton/$n-m.wav 0 
v/bin/python film.py $n --titel 2>&1 | grep -v -i fontconfig
t=$(python3 -c "import json;print(json.load(open('plan/$n.json'))['titel'].replace('|',' '))")
ffmpeg -nostdin -loglevel error -y -i teile/$n.mp4 -i ton/$n-m.wav -map 0:v -map 1:a -c:v copy -af volume=-0.6dB -c:a aac -b:a 224k -ar 48000 -shortest -movflags +faststart -metadata title="$t" -metadata artist="SCHLÜSSELMACHER24" -metadata comment="Stimme, Bilder und 3D computergeneriert" fertig/$n.mp4
ls -la fertig/$n.mp4 | awk '{printf "FERTIG '$n' %.1f MB\n",$5/1e6}'
