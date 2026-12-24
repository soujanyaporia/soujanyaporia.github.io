#!/bin/sh
# Turn a 976-wide screenshot of a world into its picture in the Worlds menu: sh scripts/world-photo.sh <screenshot> <world>
W=$(sips -g pixelWidth "$1" | awk 'END{print $2}'); H=$(sips -g pixelHeight "$1" | awk 'END{print $2}')
S=$(mktemp -d); C=$((H-60*W/976)); sips -s format png --cropOffset $((58*W/976)) $(( (W-C*8/5)/2 )) -c $C $((C*8/5)) "$1" --out "$S/a.png" >/dev/null
sips -z 325 520 "$S/a.png" --out "$S/b.png" >/dev/null; sips -s format jpeg -s formatOptions 78 "$S/b.png" --out "$(dirname "$0")/../public/worlds/$2.jpg" >/dev/null; ls -la "$(dirname "$0")/../public/worlds/$2.jpg" | awk '{print $5}'
