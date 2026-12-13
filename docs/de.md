# NX584 (Caddx)

GE/Caddx-Alarmzentralen in Gladys überwachen und scharf schalten, über einen NX584-Server im Heimnetz.

## Voraussetzungen

Eine GE/Caddx-Zentrale (NX-4, NX-6, NX-8, NX-8E...) mit serieller Schnittstelle (NX-584 oder die eingebaute), angeschlossen an einen Rechner, auf dem der [pynx584](https://github.com/kk7ds/pynx584)-Server läuft (`nx584_server`, standardmäßig Port 5007). Der NX584-Server hat keine Authentifizierung: Betreiben Sie ihn nur im Heimnetz und machen Sie ihn nie aus dem Internet erreichbar.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **NX584 (Caddx)** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

- **Serveradresse** und **Port**: Wo der NX584-Server antwortet.
- **Master-PIN** (optional): Nur zum Unscharfschalten nötig. Sie wird als Geheimnis gespeichert und nie protokolliert.
- **Aktualisierungsintervall**: Sekunden zwischen zwei Abfragen der Zentrale (standardmäßig 10). Es bestimmt, wie schnell Auslöser feuern.

Nutzen Sie die Schaltfläche **Verbindung testen** und danach den Tab **Erkennung**: Jede Partition und jede Zone der Zentrale wird als Gerät angeboten.

## Geräte

- **Zone**: Ein Öffnungssensor, 1 solange die Zone offen ist (Tür, Fenster, Bewegung...). Zonen werden über ihre Nummer an der Zentrale identifiziert.
- **Alarm-Partition**: Ein Schalter **Scharf** (an = abwesend scharf, aus = mit dem Master-PIN unscharf) und ein schreibgeschützter Sensor **Sirene**.

## Szenen und Dashboards

Auslöser: **Zone geöffnet**, **Sirene ausgelöst**, **Alarm scharf oder unscharf** (ein Ereignis pro Änderung, keines für das, was beim Start schon offen ist).

Aktionen: **Alarm scharf schalten** (abwesend oder anwesend), **Alarm unscharf schalten** (Master-PIN nötig), **Zentrale jetzt abfragen**.

Widget **Alarmstatus**: Alarmzustand, offene und überbrückte Zonen sowie Schnellzugriffe zum Scharfschalten. Es gibt bewusst keine Schaltfläche zum Unscharfschalten im Dashboard.

## Grenzen

Die Befehle zum Scharf- und Unscharfschalten gelten für die ganze Zentrale, unabhängig von der Partition. Zonen-Überbrückung und Panikknöpfe werden noch nicht unterstützt.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-nx584-caddx/issues).
