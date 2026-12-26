#!/bin/sh
# Eight stills from each finished Short, a row each.   sh sheet.sh <name> 04 06 07  -> out/shorts-levels/<name>.jpg
cd "$(dirname "$0")/../out/shorts-levels" || exit 1
name=$1; shift; i=""; s=""; k=0
for n in "$@"; do
  f=$(ls final/"$n"-*.mp4 | grep -v part | head -1); d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  ffmpeg -y -loglevel error -threads 2 -i "$f" -vf "fps=8/$d,scale=170:-1,tile=8x1" -frames:v 1 "fin-$n.jpg"; i="$i -i fin-$n.jpg"; s="$s[$k]"; k=$((k + 1))
done
ffmpeg -y -loglevel error $i -filter_complex "${s}vstack=$k" "$name.jpg"
