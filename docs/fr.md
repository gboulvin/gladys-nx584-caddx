# NX584 (Caddx)

Surveillez et armez les centrales d'alarme GE/Caddx depuis Gladys, via un serveur NX584 sur votre réseau local.

## Prérequis

Une centrale GE/Caddx (NX-4, NX-6, NX-8, NX-8E...) avec une interface série (NX-584 ou celle intégrée), reliée à un ordinateur qui exécute le serveur [pynx584](https://github.com/kk7ds/pynx584) (`nx584_server`, port 5007 par défaut). Le serveur NX584 n'a aucune authentification : gardez-le sur votre réseau local, ne l'exposez jamais sur Internet.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **NX584 (Caddx)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

- **Adresse du serveur** et **Port** : où répond le serveur NX584.
- **Code maître** (facultatif) : nécessaire uniquement pour désarmer. Il est stocké comme un secret et jamais écrit dans les logs.
- **Intervalle d'actualisation** : secondes entre deux lectures de la centrale (10 par défaut). Il règle la réactivité des déclencheurs.

Utilisez le bouton **Tester la connexion**, puis l'onglet **Découverte** : chaque partition et chaque zone de la centrale est proposée comme appareil.

## Appareils

- **Zone** : un capteur d'ouverture, à 1 quand la zone est ouverte (porte, fenêtre, mouvement...). Les zones sont identifiées par leur numéro sur la centrale.
- **Partition d'alarme** : un interrupteur **Armée** (allumé = armée en absence, éteint = désarmée avec le code maître) et un capteur **Sirène** en lecture seule.

## Scènes et tableaux de bord

Déclencheurs : **Zone ouverte**, **Sirène déclenchée**, **Alarme armée ou désarmée** (un événement par changement, aucun pour ce qui est déjà ouvert au démarrage).

Actions : **Armer l'alarme** (absent ou présent), **Désarmer l'alarme** (code maître requis), **Lire la centrale maintenant**.

Widget **État de l'alarme** : état de l'alarme, zones ouvertes et inhibées, raccourcis d'armement. Il n'y a volontairement aucun bouton de désarmement sur le tableau de bord.

## Limites

Les commandes d'armement et de désarmement s'appliquent à toute la centrale, quelle que soit la partition. L'inhibition de zone et les boutons panique ne sont pas encore pris en charge.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-nx584-caddx/issues).
