#!/usr/bin/env bash
# Installe des paquets Ubuntu pour les essais, sans rester bloqué : chaque commande est bornée, un apt resté en vie est arrêté
# (il gardait le verrou et faisait échouer toutes les relances, 3.87), puis on recommence.
set -u
for i in 1 2 3 4; do
  sudo dpkg --configure -a
  sudo timeout -k 10 90 apt-get -o Acquire::http::Timeout=20 -o Acquire::Retries=2 update -qq
  sudo timeout -k 10 200 apt-get -o Acquire::http::Timeout=20 -o Acquire::Retries=2 install -y -qq --no-install-recommends "$@" > /dev/null && exit 0
  echo "installation, tentative $i ratée"; sudo pkill -9 apt-get; sleep 5
done
exit 1
