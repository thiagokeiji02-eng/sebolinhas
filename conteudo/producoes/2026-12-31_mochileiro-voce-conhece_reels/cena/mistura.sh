#!/bin/bash
# mistura.sh voz.wav trilha.wav saida.wav   (voz só com ganho fixo, sem achatar a entonação; a música abaixa quando ela fala)
G=$(ffmpeg -hide_banner -i "$1" -af loudnorm=print_format=summary -f null - 2>&1 | awk '/Input Integrated/{print -15.2-$3}')
ffmpeg -loglevel error -y -i "$1" -i "$2" -filter_complex "[0:a]highpass=f=60,volume=${G}dB,adelay=300:all=1,aresample=48000,apad=whole_dur=84.1,pan=stereo|c0=c0|c1=c0,asplit[v][k];[1:a]loudnorm=I=-23:TP=-4:LRA=12,aresample=48000[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=350[d];[v][d]amix=inputs=2:normalize=0,volume=-0.6dB,alimiter=limit=0.84:attack=3:release=60:level=0[x]" -map "[x]" -t 84 "$3"
