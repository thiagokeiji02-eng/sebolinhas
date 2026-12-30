#!/bin/bash
# mistura.sh voz.wav trilha.wav saida.wav   (a música abaixa quando a voz fala; -14 LUFS)
ffmpeg -loglevel error -y -i "$1" -i "$2" -filter_complex "[0:a]highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0,asplit[v][k];[1:a]loudnorm=I=-23:TP=-4:LRA=12,aresample=48000[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=350[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[x]" -map "[x]" -t 78.33 "$3"
