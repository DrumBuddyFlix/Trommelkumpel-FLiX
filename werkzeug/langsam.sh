#!/bin/bash
# Langsame Fassungen der Ping-Pong-Videos: Das Bild wird verkleinert und entrauscht (sonst wird alles zusammen zu groß fürs Hochladen)
# und gedehnt, der Ton in guter Qualität gestreckt und umso weicher gemacht, je langsamer es wird. So hat das Gerät beim Abspielen nichts zu rechnen.
#   werkzeug/langsam.sh videos/stufe8-grooves2-zeile1.mp4 60 40        Video, sein Tempo, gewünschte Tempi
#   → videos/stufe8-grooves2-zeile1-40.mp4
set -e
video=$1; original=$2; shift 2
klein=$(mktemp --suffix=.mp4); trap 'rm -f "$klein"' EXIT
ffmpeg -v error -y -i "$video" -an -vf hqdn3d=3:3:8:8,scale=1280:-2:flags=lanczos -c:v libx264 -preset slow -crf 33 -pix_fmt yuv420p "$klein"
for tempo in "$@"; do
  dehnung=$(awk "BEGIN { print $original / $tempo }")
  leiser=$(awk "BEGIN { d = $dehnung; g = 7 + 5 * (d - 1); print (g > 14 ? 14 : g) }")   # Höhen, in dB
  spaeter=$(awk "BEGIN { print 2 + 20 * ($dehnung - 1) }")   # Millisekunden; so viel zu früh kommt der gestreckte Ton (gemessen)
  ffmpeg -v error -y -itsscale "$dehnung" -i "$klein" -i "$video" -map 0:v -map 1:a -c:v copy \
    -af "rubberband=tempo=$(awk "BEGIN { print 1 / $dehnung }"):transients=mixed:detector=percussive:pitchq=quality,highshelf=f=2800:t=q:w=0.6:g=-$leiser,lowpass=f=9000,adelay=$spaeter:all=1" \
    -c:a aac -b:a 80k -movflags +faststart "${video%.mp4}-$tempo.mp4"
done
