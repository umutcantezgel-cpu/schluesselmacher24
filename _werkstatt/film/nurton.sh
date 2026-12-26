#!/bin/bash
# nurton.sh <name> : Ton neu mischen, Bild unverändert übernehmen
cd "$(dirname "$0")"; n=$1; unset PLAN; v/bin/python ton.py $n; bash master.sh ton/$n-roh.wav ton/$n-m.wav 0
t=$(python3 -c "import json;print(json.load(open('plan/$n.json'))['titel'].replace('|',' '))")
ffmpeg -nostdin -loglevel error -y -i teile/$n.mp4 -i ton/$n-m.wav -map 0:v -map 1:a -c:v copy -af volume=-0.6dB -c:a aac -b:a 224k -ar 48000 -shortest -movflags +faststart -metadata title="$t" -metadata artist="SCHLÜSSELMACHER24" -metadata comment="Stimme, Bilder und 3D computergeneriert" fertig/$n.mp4; echo "NEU $n"
