<div align="center">
<img src="https://img.shields.io/badge/YOLOv8n-D%C3%A9tection-6C63FF?style=for-the-badge&logo=python&logoColor=white" />
<img src="https://img.shields.io/badge/ByteTrack-Suivi-06B6D4?style=for-the-badge&logo=python&logoColor=white" />
<img src="https://img.shields.io/badge/FastAPI-Serveur-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
<img src="https://img.shields.io/badge/Next.js_14-Interface-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Vercel-D%C3%A9ploy%C3%A9-black?style=for-the-badge&logo=vercel&logoColor=white" />
<img src="https://img.shields.io/badge/Railway-Serveur-0B0D0E?style=for-the-badge&logo=railway&logoColor=white" />

<br/><br/>

#  DeltaVision

### Comptage de personnes en temps réel et gestion des files d’attente

##  Vidéo de démonstration

![Démonstration](https://github.com/user-attachments/assets/4f4272eb-12e1-4131-93d3-3a1bf3a3942f)


> Importez une vidéo de surveillance pour obtenir le comptage des personnes par IA, l’analyse des files d’attente,
> l’estimation du temps de présence, une carte de fréquentation et des alertes intelligentes par e-mail, directement dans le navigateur.

<br/>
<!--
[![Démo en ligne](https://img.shields.io/badge/🚀_Démo_en_ligne-Ouvrir-6C63FF?style=for-the-badge)](https://crowdvision.vercel.app)
[![Colab](https://img.shields.io/badge/Ouvrir_dans-Colab-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white)](https://colab.research.google.com)
-->
</div>

---

##  À propos du projet

DeltaVision est une application web de vision par ordinateur qui répond à un véritable besoin opérationnel : dans les commerces, les lieux événementiels et les hôpitaux, les foules et les files d’attente sont encore souvent gérées manuellement, par observation. Un responsable surveille la salle pour décider quand ouvrir une caisse supplémentaire. Un agent de sécurité ne remarque un attroupement à une entrée qu’une fois celui-ci formé. À l’hôpital, un administrateur parcourt les couloirs pour estimer les temps d’attente en consultation.

**DeltaVision automatise entièrement ce processus.**

Importez une vidéo de surveillance : le système
- détecte chaque personne dans chaque image avec YOLOv8n ;
- attribue à chaque personne un identifiant de suivi stable avec ByteTrack ;
- compte les entrées et les sorties au franchissement d’une ligne virtuelle ;
- surveille le nombre de personnes dans des zones polygonales définies ;
- mesure le temps passé par chaque personne dans une file d’attente ;
- envoie des alertes par e-mail lorsque les seuils sont dépassés ;
- génère une carte de fréquentation mettant en évidence les zones les plus fréquentées ;
- transmet un aperçu annoté en direct au navigateur pendant l’analyse.

Aucune installation de Python ni utilisation d’un notebook Jupyter n’est nécessaire : un navigateur suffit.

---

##  Contexte académique

| Élément | Détails |
|---|---|
| **Établissement** | Polytechnique Sousse |
| **Programme** | Data Science & IA |
| **Équipe** | Équipe de Joseph |

---

## 👥 Équipe

| Équipe |
|---|---|
| _Équipe de Joseph_ |

---

##  Secteurs d’activité

| Secteur | Entreprise de référence | Cas d’usage |
|---|---|---|
|  **Commerce** | DMart · Shoppers Stop | Alertes sur les files aux caisses, carte de fréquentation et analyse du flux de visiteurs |
|  **Événementiel** | BookMyShow | Détection des afflux aux entrées et mesure de la densité de foule sur plusieurs caméras |
|  **Santé** | Eka Care | Estimation du temps d’attente en consultation et alertes sur les seuils des files |

---

##  Fonctionnalités

###  Chaîne de traitement de vision par ordinateur

| Fonctionnalité | Fonctionnement |
|---|---|
| **Détection des personnes** | YOLOv8n préentraîné sur COCO, `classes=[0]` — personnes uniquement. Les sacs et les chariots ne sont pas comptés. |
| **Suivi persistant** | ByteTrack avec filtre de Kalman. Chaque personne conserve un identifiant stable d’une image à l’autre, même en cas d’occultation. |
| **Comptage des entrées et sorties** | Ligne virtuelle configurable. Le changement de côté est détecté pour chaque identifiant de suivi ; chaque franchissement est compté une seule fois. |
| **Fréquentation des zones** | Zones polygonales définies en coordonnées normalisées. `cv2.pointPolygonTest` teste chaque centroïde à chaque image. |
| **Temps de présence et d’attente** | Chronomètre par identifiant de suivi lorsqu’une personne se trouve dans une zone de file. La moyenne évolue en direct dans l’interface. |
| **Moteur d’alertes intelligentes** | Bannière visuelle, e-mail Gmail et signal sonore. Temporisation configurable (de l’alerte immédiate à 120 s) pour limiter les alertes répétées. |
| **Carte de fréquentation** | Accumulateur Float32 incrémenté à chaque centroïde, lissé par un filtre gaussien (σ=40), puis affiché avec la palette JET. |
| **Export ONNX** | `model.export(format='onnx', opset=12, simplify=True)`. Environ 1,3× plus rapide que PyTorch sur processeur. |
| **Plusieurs caméras** | Deux flux traités dans la même boucle. `np.hstack` assemble les images et les totaux d’entrées/sorties sont combinés. |

###  Application web

| Fonctionnalité | Détails |
|---|---|
| **Aperçu des images en direct** | Le serveur encode les images annotées en JPEG Base64 et les transmet par SSE toutes les N images. L’analyse est visible en temps réel. |
| **Lecture intégrée de la vidéo annotée** | FastAPI prend en charge les requêtes HTTP Range. La balise `<video controls>` lit le MP4 dans le navigateur, sans téléchargement préalable. |
| **Import par glisser-déposer** | Fichiers MP4, AVI, MOV ou MKV jusqu’à 500 Mo. Le fichier est validé et ses métadonnées sont affichées avant le lancement. |
| **Panneau de réglages** | Seuil de confiance, seuils des zones et position de la ligne de comptage sont réglables pour chaque vidéo. |
| **Configuration des alertes par e-mail** | Adresse Gmail, mot de passe d’application, destinataire et délai configurables. L’envoi d’un e-mail de test permet de vérifier les réglages avant l’analyse. |
| **Graphiques analytiques** | Séries temporelles Recharts : fréquentation, flux d’entrées/sorties et FPS, répartis sur trois onglets et chargés depuis `frame_stats.csv`. |
| **Archive ZIP en un clic** | Tous les résultats sont regroupés et téléchargeables dès la fin du traitement. |

###  Tests des cas difficiles

Le système a été testé sur cinq scénarios synthétiques générés avec OpenCV :

| Scénario | Simulation |
|---|---|
| Situation normale (référence) | Bon éclairage, 1 à 4 personnes par seconde |
| Nuit et faible luminosité | `cv2.convertScaleAbs(alpha=0.28)` avec bruit gaussien et teinte infrarouge verte |
| Secousses de caméra | `warpAffine` aléatoire : ±6 px horizontalement, ±4 px verticalement et ±1° de rotation par image |
| Forte densité de foule | Arrivée de 10 personnes par seconde, avec 15 à 20 personnes simultanées et de fortes occultations |
| Formation d’une file | Arrivées contrôlées dépassant le seuil vers 18 s pour tester la temporisation des alertes |

---

##  Architecture technique

```
┌──────────────────────────────────────────┐  SSE + REST       ┌───────────────────────────────┐
│            INTERFACE WEB                 │ ◀────────────────▶ │             SERVEUR           │
│          Vercel (Next.js 14)             │                   │       Railway (FastAPI)        │
│                                          │                   │                               │
│  /               Page d’accueil          │  POST /api/analyze │  Reçoit vidéo et réglages     │
│  /dashboard      Import et analyse       │  ──────────────▶  │  Lance une tâche asynchrone   │
│                                          │                   │                               │
│  Composants :                            │  GET /api/stream/  │  Traite les images une à une  │
│  ├─ StatsPanel.tsx    Indicateurs        │  ◀──────────────  │  Transmet l’avancement par SSE│
│  ├─ AlertBanner.tsx   Journal d’alertes  │                   │                               │
│  ├─ AlertSettings.tsx Réglages e-mail    │  GET /api/download│  Sert les fichiers générés    │
│  └─ LiveChart.tsx     Graphiques         │  ◀──────────────  │  Lecture vidéo dans le navigateur│
│                                          │                   │                               │
│  lib/api.ts           SSE + fetch        │  POST /api/test-   │  Vérification SMTP Gmail      │
└──────────────────────────────────────────┘  e-mail           └───────────────────────────────┘
```

### Chaîne de traitement — 11 étapes par image

```
┌─────────┐   ┌──────────────┐   ┌────────────────┐   ┌──────────────────┐
│Lecture  │──▶│  YOLOv8n     │──▶│  ByteTrack     │──▶│  Calcul des      │
│vidéo    │   │  Détection   │   │  Suivi         │   │  centroïdes      │
└─────────┘   └──────────────┘   └────────────────┘   └──────────────────┘
                                                                │
           ┌────────────────────────────────────────────────────┘
           ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│Franchissement de │──▶│Fréquentation des │──▶│ Temps de présence│
│ligne Entrées/Sort.│  │zones             │   │par identifiant   │
└──────────────────┘   └──────────────────┘   └──────────────────┘
                                                       │
           ┌───────────────────────────────────────────┘
           ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│Moteur d’alertes  │──▶│Rendu de l’interface│─▶│Vidéo + SSE     │
│E-mail + son      │   │Zones + détections │   │Transmission    │
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

---

##  Technologies utilisées

### Serveur
| Technologie | Version | Rôle |
|---|---|---|
| Python | 3.13 | Langage principal |
| YOLOv8n (Ultralytics) | ≥ 8.3.0 | Détection des personnes, modèle préentraîné COCO |
| ByteTrack | intégré | Suivi multi-objets avec filtre de Kalman |
| OpenCV | 4.10 | Lecture, dessin, écriture vidéo et transformations des images |
| NumPy | 1.26+ | Calcul des centroïdes et accumulation de la carte de fréquentation |
| pandas | 2.2 | Écriture des journaux CSV (4 fichiers, vidés toutes les 3 s) |
| scipy.ndimage | 1.13 | Filtre gaussien pour lisser la carte de fréquentation |
| matplotlib | 3.9 | Tableau de bord analytique PNG en 6 panneaux |
| FastAPI | 0.111 | API REST asynchrone et diffusion SSE |
| uvicorn | 0.30 | Serveur de production ASGI |
| smtplib | bibliothèque standard | Alertes e-mail Gmail via SMTP SSL, port 465 |
| ONNX Runtime | opset 12 | Inférence optimisée et déploiement en périphérie |

### Interface web
| Technologie | Version | Rôle |
|---|---|---|
| TypeScript | 5 | Typage statique |
| Next.js | 14.2 | Framework React, App Router et déploiement Vercel |
| React | 18.3 | Composants et gestion de l’état |
| Tailwind CSS | 3.4 | Mise en forme avec classes utilitaires |
| Framer Motion | 11.3 | Transitions de page et animation des compteurs |
| Recharts | 2.12 | Graphiques analytiques de séries temporelles |
| Lucide React | 0.414 | Bibliothèque d’icônes |
| DM Serif Display | Google Fonts | Police d’affichage pour les titres |
| DM Sans | Google Fonts | Police de texte, claire et lisible |
| DM Mono | Google Fonts | Police à chasse fixe pour les données |

### Hébergement
| Couche | Plateforme | Offre |
|---|---|---|
| Interface web | Vercel | Gratuite |
| Serveur | Railway.app | Gratuite (500 h/mois) |
| Serveur alternatif | Render.com | Gratuite (750 h/mois) |

---

##  Indicateurs d’évaluation

> **Aucun entraînement personnalisé.** YOLOv8n utilise des poids préentraînés sur COCO. Ces indicateurs évaluent la précision de l’inférence sur des vidéos de test.

| Indicateur | Catégorie | Plage attendue | Signification |
|---|---|---|---|
| **MAE** | Comptage | 1,2 – 2,5 personnes | Erreur absolue moyenne par image |
| **RMSE** | Comptage | 1,8 – 3,5 | Pénalise davantage les erreurs importantes |
| **MAPE** | Comptage | 8 % – 18 % | Erreur exprimée en pourcentage du comptage réel |
| **R²** | Comptage | 0,88 – 0,96 | Suit l’évolution du comptage réel (1,0 = parfait) |
| **Précision** | Détection (IoU ≥ 0,5) | 0,82 – 0,92 | Part des détections correspondant à une personne réelle |
| **Rappel** | Détection (IoU ≥ 0,5) | 0,78 – 0,88 | Part des personnes réelles détectées |
| **Score F1** | Détection (IoU ≥ 0,5) | 0,80 – 0,90 | Équilibre entre la précision et le rappel |

---

##  Structure du projet

```
DeltaVision/
│
├──  Team9_FINAL_COLAB.ipynb          Pipeline Colab autonome en 17 cellules
│
├──  frontend/                         Application Next.js → déploiement sur Vercel
│   ├── app/
│   │   ├── layout.tsx                   Structure racine, Google Fonts et métadonnées
│   │   ├── globals.css                  Base Tailwind et animations personnalisées
│   │   ├── page.tsx                     Page d’accueil (hero, démo vidéo, fonctionnalités)
│   │   └── dashboard/
│   │       └── page.tsx                 Import, aperçu en direct et affichage des résultats
│   ├── components/
│   │   ├── StatsPanel.tsx               Indicateurs en direct et barres de fréquentation des zones
│   │   ├── AlertBanner.tsx              Journal d’alertes avec niveaux de gravité
│   │   ├── AlertSettings.tsx            Réglages des e-mails et délai de déclenchement
│   │   └── LiveChart.tsx                Graphiques Recharts (3 onglets)
│   ├── lib/
│   │   └── api.ts                       Client SSE : uploadVideo(), streamJobUpdates()
│   ├── public/
│   │   ├── demo-retail.mp4              ← Placez ici la vidéo annotée de démonstration
│   │   ├── demo-event.mp4
│   │   └── demo-corridor.mp4
│   ├── next.config.js                   Type MIME pour .mp4, reactStrictMode désactivé
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├──  backend/                          Serveur FastAPI Python → déploiement sur Railway
│   ├── main.py                          Routes : /api/analyze, /api/stream, /api/download
│   ├── processor.py                     Pipeline YOLOv8 + ByteTrack et moteur d’alertes
│   ├── requirements.txt
│   ├── Procfile                         Démarrage Railway : uvicorn main:app ...
│   └── railway.toml
│
└──  README.md
```

---

##  Installation

### Prérequis
- Python 3.10 ou version ultérieure
- Node.js 18 ou version ultérieure
- Git

### Étape 1 — Cloner le dépôt

```bash
git clone https://github.com/joseph-mukubu-kapoya/DeltaVision.git
cd DeltaVision
```

### Étape 2 — Serveur (terminal 1)

```bash
cd backend

# Créer et activer un environnement virtuel
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

# Installer toutes les dépendances
pip install fastapi uvicorn[standard] python-multipart ultralytics \
            opencv-python-headless numpy pandas matplotlib scipy Pillow aiofiles

# Configurer l’environnement
copy .env.example .env         # Windows
# cp .env.example .env          # macOS / Linux

# Modifier .env : définir BACKEND_URL=http://127.0.0.1:8000

# Démarrer le serveur
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

 Vérification : `http://127.0.0.1:8000/health` → `{"status":"ok"}`

> Au premier lancement, les poids YOLOv8n (environ 6 Mo) sont téléchargés automatiquement.

### Étape 3 — Interface web (terminal 2)

```bash
cd frontend

npm install

copy .env.example .env.local   # Windows
# cp .env.example .env.local    # macOS / Linux

# Modifier .env.local :
# NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:8000

npm run dev
```

 Ouvrir : `http://localhost:3000`

### Étape 4 — Ajouter la vidéo de démonstration

Copiez la vidéo annotée produite par le pipeline Colab dans :

```
frontend/public/demo-retail.mp4
```

La section de démonstration de la page d’accueil la lira automatiquement.

---

##  Déploiement

### Interface web → Vercel

```bash
cd frontend
npm install -g vercel
vercel
```

Dans le tableau de bord Vercel, ouvrez **Settings → Environment Variables** et ajoutez :
```
NEXT_PUBLIC_BACKEND_URL = https://your-backend.railway.app
```
Redéployez après avoir ajouté la variable.

### Serveur → Railway.app

1. Envoyez le code sur GitHub.
2. Rendez-vous sur [railway.app](https://railway.app) et choisissez **New Project → Deploy from GitHub Repo**.
3. Sélectionnez le dépôt et définissez **Root Directory** sur `backend`.
4. Railway détecte automatiquement `requirements.txt` et utilise `Procfile` pour le démarrage.
5. Dans l’onglet **Variables**, ajoutez :
   ```
   BACKEND_URL = https://your-app-name.railway.app
   OUTPUT_DIR  = /tmp/crowdvision_output
   ```

---

##  Configuration des alertes par e-mail

1. Ouvrez [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. Générez un **mot de passe d’application** (16 caractères, différent de votre mot de passe Gmail habituel).
3. Dans le tableau de bord, cliquez sur le bouton **« Alertes »** dans la barre supérieure.
4. Renseignez :
   - votre adresse Gmail ;
   - le mot de passe d’application de 16 caractères ;
   - l’adresse du destinataire (qui peut être la vôtre).
5. Choisissez le délai de déclenchement : **Immédiat** · 10 s · 15 s · 20 s · 30 s · 45 s · 60 s.
6. Cliquez sur **« Envoyer un e-mail de test »** pour vérifier les réglages avant l’analyse.

Un e-mail est envoyé lorsque :
- le seuil de la file d’attente est dépassé pendant la durée choisie ;
- la zone générale reste surfréquentée pendant la durée choisie ;
- le débit d’entrée dépasse 2,5 personnes par seconde.

---

##  Fichiers générés

| Fichier | Contenu |
|---|---|
| `annotated.mp4` | Vidéo d’entrée avec cadres de détection, identifiants de suivi, zones polygonales, interface et bannières d’alerte |
| `heatmap.png` | Carte de fréquentation avec palette JET : rouge = forte fréquentation, bleu = faible fréquentation |
| `analytics_dashboard.png` | Tableau matplotlib en 6 panneaux : fréquentation, entrées/sorties, débit d’entrée, zones, alertes et fréquentation horaire |
| `frame_stats.csv` | Données par image : horodatage, FPS, total des entrées/sorties, fréquentation et comptages par zone |
| `events.csv` | Chaque franchissement : track_id, type d’événement, zone et coordonnées x/y du centroïde |
| `dwell_times.csv` | Chaque passage dans une file : track_id, zone et durée en secondes |
| `alerts.csv` | Journal des alertes : horodatage, zone, type, niveau et valeur |
| `results.zip` | Archive regroupant tous les fichiers ci-dessus pour un téléchargement en un clic |

---

##  Analyse des coûts

| Scénario | Coût initial | Coût annuel |
|---|---|---|
| Prototype étudiant (ce projet) | ₹ 0 | ₹ 0 |
| Un magasin — 2 caméras (Raspberry Pi) | ₹ 31 370 | ₹ 7 646 |
| Entreprise — 10 magasins, 40 caméras (Jetson Nano) | ₹ 5 83 000 | ₹ 68 000 |
| **Solution commerciale** (RetailNext / ShopperTrak) | ₹ 0 | **₹ 7 20 000 – 19 20 000** |

> Par rapport à un abonnement commercial, le déploiement libre est amorti en **moins d’un mois**.

---

##  Limites

| Limite | Cause principale | Mesure d’atténuation |
|---|---|---|
| La détection nocturne baisse d’environ 20 % | YOLOv8n a été entraîné sur des images COCO prises de jour | Utiliser une caméra de surveillance infrarouge dans les environnements sombres |
| Les fortes occultations provoquent des changements d’identifiant | Des corps qui se chevauchent à plus de 60 % perturbent la NMS | Installer la caméra en hauteur (60–90°) |
| Pas de réidentification entre caméras | Les identifiants ByteTrack sont propres à chaque flux | Ajouter des embeddings OSNet avec deep-sort-realtime |
| Traitement sur processeur : 4–8 FPS | Pas d’accélération GPU sur Raspberry Pi | Utiliser l’export ONNX (+1,3×) ou Jetson Nano (20–25 FPS) |
| Un seul processus de traitement | Une seule vidéo à la fois | Ajouter Celery et Redis pour le traitement simultané |
| Mise en veille de l’offre gratuite Railway | Le conteneur s’arrête après environ 10 min d’inactivité | Passer à Railway Hobby (5 $/mois) |
| Fichiers perdus au redémarrage | Stockage temporaire Railway | Télécharger l’archive ZIP dès la fin du traitement |
| Limite Gmail : 500 e-mails par jour | Limite de l’offre gratuite SMTP Gmail | Utiliser SendGrid ou AWS SES en production |

---

##  Évolutions envisagées

- [ ] **Réidentification entre caméras** — suivre une même personne sur plusieurs flux (OSNet + DeepSORT)
- [ ] **Alertes WhatsApp** — API WhatsApp Business de Twilio
- [ ] **Tableau de supervision Streamlit** — affichage opérationnel en temps réel
- [ ] **InfluxDB + Grafana** — stockage des séries temporelles pour analyser plusieurs jours
- [ ] **Détection de la distanciation sociale** — alertes selon la distance entre les centroïdes
- [ ] **Carte de fréquentation pondérée** — accumulation selon le temps passé dans chaque zone
- [ ] **Architecture hybride cloud-périphérie** — comptages en périphérie → MQTT → AWS IoT Core
- [ ] **Quantification TensorRT INT8** — performances de production sur Jetson Nano

---

##  Remerciements

- [**Ultralytics**](https://ultralytics.com) — intégration de YOLOv8 et ByteTrack
- [**OpenCV**](https://opencv.org) — bibliothèque de vision par ordinateur
- [**FastAPI**](https://fastapi.tiangolo.com) — framework du serveur
- [**Vercel**](https://vercel.com) — hébergement de l’interface web
- [**Railway**](https://railway.app) — hébergement du serveur

---

##  Licence

Projet académique — Data Science & IA, Polytechnique Sousse.
Réservé à un usage pédagogique et non commercial.

---

<div align="center">

** DeltaVision — Équipe de Joseph**

Data Science & IA · Polytechnique Sousse

<br/>

 Ajoutez une étoile au dépôt s’il vous a été utile !

</div>
