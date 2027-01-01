# Ressources statiques — vidéos de démonstration

Les vidéos de démonstration affichées sur la page d’accueil sont facultatives. Elles sont distinctes des vidéos importées dans le tableau de bord pour l’analyse. Aucun notebook Colab n’est fourni ni requis : le backend utilise YOLOv8n préentraîné.

## Noms de fichiers attendus

| Fichier | Onglet affiché |
|---|---|
| `demo-retail.mp4` | Commerce |
| `demo-event.mp4` | Événementiel |
| `demo-corridor.mp4` | Couloir |

## Ajouter une vidéo annotée

1. Placez une vidéo déjà annotée dans `frontend/public/`.
2. Nommez-la `demo-retail.mp4` pour l’onglet Commerce.
3. Pour alimenter les trois onglets, ajoutez également `demo-event.mp4` et `demo-corridor.mp4`.
4. Redémarrez `npm run dev` si le serveur ne détecte pas automatiquement les nouveaux fichiers.

Next.js sert les fichiers de `public/` à la racine du site : `public/demo-retail.mp4` est accessible à `/demo-retail.mp4`.

## Utiliser la même vidéo dans les trois onglets

Dans PowerShell, depuis ce dossier :

```powershell
Copy-Item demo-retail.mp4 demo-event.mp4
Copy-Item demo-retail.mp4 demo-corridor.mp4
```

## Compression

Gardez les vidéos sous 50 Mo pour faciliter leur lecture dans le navigateur. Si nécessaire, compressez-les avec FFmpeg :

```bash
ffmpeg -i video-source.mp4 -vf "format=yuv420p" -c:v libx264 -crf 28 -c:a aac -movflags +faststart demo-retail.mp4
```