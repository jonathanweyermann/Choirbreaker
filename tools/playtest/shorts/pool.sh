#!/bin/sh
# Runs one script once per level, a few at a time, each in its own browser: sh pool.sh <workers> <script> "<levels>" [more arguments]
workers=$1; script=$2; levels=$3; shift 3
printf '%s\n' $levels | xargs -P "$workers" -I{} sh -c 'n=$1; shift; script=$1; shift; node "$script" "$n" "$@" 2>&1 | grep -v "^ *at \|^$\|log: \[\]\|^}\|Node.js" ' _ {} "$script" "$@"
