#!/bin/bash
# master.sh <ein.wav> <aus.wav> : auf -14 LUFS, Spitze höchstens -1,2 dBTP
m(){ ffmpeg -nostdin -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E " I:|LRA:|Peak:" | tr -s ' \n' ' '; }
i=$(ffmpeg -nostdin -hide_banner -i "$1" -af ebur128 -f null - 2>&1 | tail -14 | awk '$1=="I:"{print $2}' | tail -1); g=$(python3 -c "print(round(-14-($i)+${3:-0.6},2))")
ffmpeg -nostdin -loglevel error -y -i "$1" -af "volume=${g}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=false,aresample=48000" -c:a pcm_s16le "$2"; echo "$2 Zuschlag $g dB:" $(m "$2")
