# Backlog – Idées issues du marché

*Dernière mise à jour : 12/12/2026 – lié au cahier des charges v0.3 (`Cahier des charges/cahier-des-charges.md`)*

Ce document recense les fonctionnalités observées chez les acteurs du livre photo et de la gestion de photos (CEWE, Photobox, Google Photos, Lightroom, Myposter…). Chacune peut être reprise dans l'application. Une idée **retenue** est reportée dans les lots du cahier des charges (§ 9).

**Statuts** : `Retenue MVP` · `Retenue V1` · `Retenue V2` · `À arbitrer` · `Écartée`

| ID | Fonctionnalité | Ce qu'on observe sur le marché | Valeur pour la famille | Statut | Réf. CdC |
|---|---|---|---|---|---|
| IDEA-01 | **Création automatique d'album** à partir des temps forts | L'application CEWE propose des livres déjà mis en page à partir des meilleurs moments | Gain de temps énorme pour démarrer un album | Retenue V2 | § 5.2 « Meilleurs moments » |
| IDEA-02 | **Mise en page automatique** | Photobox la met en avant pour son livre de l'année | Base d'album en un clic, ajustée ensuite | Retenue MVP | § 5.4 « Remplir automatiquement » |
| IDEA-03 | **Livre de l'année** : modèle d'album pré-structuré par mois | Le « yearbook » est un produit phare chez Photobox | Rituel familial annuel | Retenue V1 | § 9 |
| IDEA-04 | **Partage par lien ou QR code**, en lecture seule | Google Photos et Lightroom proposent le partage d'album par QR code | Montrer un album aux grands-parents sans qu'ils créent de compte | Retenue V2 (lien nominatif ou à durée limitée, à cadrer avec la règle C3) | § 4.2 |
| IDEA-05 | **Ajout de photos depuis son téléphone** en scannant un QR code | Myposter le propose : on scanne un QR code sur le site pour envoyer ses photos | Récupérer les photos des smartphones sans passer par un câble | Retenue V2 | – |
| IDEA-06 | **Contribution familiale** à un album commun | Google Photos permet de contribuer à un album partagé | Albums d'événements (anniversaires, vacances communes) | Retenue V1 (rôle co-auteur) | § 4.2 |
| IDEA-07 | **Amélioration automatique** (luminosité, netteté), non destructive | Photobox propose un rehausseur d'images par IA | Meilleur rendu à l'impression | Retenue V2 | – |
| IDEA-08 | **Page « carte »** des lieux d'un voyage, à partir du GPS | Fréquent dans les livres de voyage | Mise en récit des vacances | Retenue V2 | – |
| IDEA-09 | **QR code imprimé dans l'album**, renvoyant vers une vidéo du moment | Relie l'album papier aux vidéos | Les vidéos des enfants accessibles depuis le livre | Retenue V2 | – |
| IDEA-10 | **Commentaires et réactions** sur un album partagé | Usage familial naturel | Lien avec la famille éloignée | Retenue V2 | § 4.2 (lecteur) |
| IDEA-11 | **Liseuse en ligne** : feuilletage plein écran et diaporama (tablette, TV) | Standard des applications de photos | Consultation par les grands-parents | Retenue V1 | § 9 |
| IDEA-12 | **Suggestion de légendes** (date, lieu, événement), toujours modifiables | Assistant de rédaction | Aide à l'écriture | Retenue V2 | § 5.5 |
| IDEA-13 | **Souvenirs** : « Il y a un an… », avec proposition de créer un album | Ressort classique des applications de photos | Incite à faire des albums régulièrement | Retenue V2 | – |
| IDEA-14 | **Reconnaissance des visages** : « toutes les photos de Léa » | Très répandue (Google Photos, Apple Photos…) | Tri par enfant, très utile | **Retenue V2, avec conditions (décision D-02)** : 100 % local, désactivée par défaut, réversible, jamais partagée | § 5.7 |
| IDEA-15 | **Estimation du prix** chez l'imprimeur choisi, selon le nombre de pages | Aide à la décision | Maîtrise du budget | Retenue V2 | § 6 |

## Idées à creuser plus tard (non évaluées)

- Calendrier photo et autres produits (posters, cartes de vœux) à partir des mêmes modèles.
- Fil narratif guidé (« raconter une journée ») pour les albums de voyage.
- Vidéos courtes générées à partir d'un album (diaporama animé et musique).

## Sources

- CEWE – application Livre Photo (App Store FR) : https://apps.apple.com/fr/app/id583713833
- Photobox – application (App Store FR) : https://apps.apple.com/FR/app/id574408353
- Google Photos – partage d'album par QR code : https://www.blog-nouvelles-technologies.fr/329542/google-photos-mise-a-jour-10-ans-ia/
- Lightroom mobile – partage d'albums par lien ou QR code : https://helpx.adobe.com/ie/lightroom/mobile/whats-new/adobe-lightroom-on-mobile-release-notes.html
- Comparatif livres photo 2026, Myposter et Flexilivre (Tom's Guide) : https://www.tomsguide.fr/livre-photo-quel-est-le-meilleur-service-dalbum-photo/
