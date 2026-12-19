#!/bin/sh
# Uruchom przed wysłaniem zmian: dopisuje do plików w index.html numer wersji (skrót treści),
# żeby przeglądarka nie łączyła nowej strony ze starymi, zapamiętanymi plikami.
cd "$(dirname "$0")" || exit 1
for f in style.css *.js; do
  v=$(tr -d '\r' < "$f" | md5sum | cut -c1-8)
  sed -i "s#\./$f\(?v=[0-9a-f]*\)\{0,1\}\"#./$f?v=$v\"#" index.html
done
