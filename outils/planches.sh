#!/usr/bin/env bash
# planches.sh <sortie.jpg> <id> <id>… : planche a = 0 / 1 de chaque démo, assemblées deux par ligne
cd "$(dirname "$0")/.." || exit 1; S=$1; shift; T="$LOCALAPPDATA/Temp/noel-3d"; A=(); for i in "$@"; do node outils/voir.mjs "$i" --a "${AA:-0,1}" --t "${TT:-0.4,1.9}" 2>&1 | grep -v "png$"; A+=(-i "$T/$i.png"); done
n=$#; F=""; for ((i=0;i<n;i++)); do F+="[$i]scale=800:626[s$i];"; done; if ((n%2)); then F+="color=c=black:s=800x626:d=1[s$n];"; n=$((n+1)); fi; L=""; r=0; for ((i=0;i<n;i+=2)); do F+="[s$i][s$((i+1))]hstack[r$r];"; L+="[r$r]"; r=$((r+1)); done; if ((r>1)); then F+="${L}vstack=inputs=$r"; else F="${F%;}"; F="${F%\[r0\]}"; fi
ffmpeg -v error -y "${A[@]}" -filter_complex "$F" -frames:v 1 -q:v 3 "$S"
