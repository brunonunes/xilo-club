#!/bin/sh
set -eu
command -v xmllint >/dev/null || { echo 'Instale xmllint (libxml2-utils no Ubuntu) para validar MusicXML.' >&2; exit 1; }
schema_dir=$(mktemp -d)
trap 'rm -rf "$schema_dir"' EXIT HUP INT TERM
schema_url=https://raw.githubusercontent.com/w3c/musicxml/v4.0/schema
for name in musicxml xml xlink; do
  curl --fail --silent --show-error --location "$schema_url/$name.xsd" --output "$schema_dir/$name.xsd"
done
# Resolve official imported schemas locally; XML validation never accesses the network.
sed 's#http://www.musicxml.org/xsd/##g' "$schema_dir/musicxml.xsd" > "$schema_dir/score.xsd"
xmllint --nonet --noout --schema "$schema_dir/score.xsd" src/data/scores/*.musicxml
