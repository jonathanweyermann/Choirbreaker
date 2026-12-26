#!/bin/sh
# A contact sheet of filmed levels: a row each, three shots of three stills.   sh look.sh 04 05 06  -> out/shorts-levels/look.jpg
cd "$(dirname "$0")/../out/shorts-levels" || exit 1
in=""; stack=""; k=0
for n in "$@"; do
  i=""; for s in a b c; do i="$i -i clips/$n-$s.mp4"; done
  ffmpeg -y -loglevel error $i -filter_complex "[0]fps=1/2:start_time=0.4,scale=200:-1,tile=3x1[a];[1]fps=1/2:start_time=0.4,scale=200:-1,tile=3x1[b];[2]fps=1/2:start_time=0.4,scale=200:-1,tile=3x1[c];[a][b][c]hstack=3" -frames:v 1 "row-$n.jpg" &
  in="$in -i row-$n.jpg"; stack="$stack[$k]"; k=$((k + 1))
done; wait
[ $k = 1 ] && cp "row-$1.jpg" look.jpg || ffmpeg -y -loglevel error $in -filter_complex "${stack}vstack=$k" look.jpg
