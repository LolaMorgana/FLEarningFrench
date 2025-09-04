# Agenda FLE — v1 (React + FullCalendar)

Première version testable d'un agenda interactif pour prise de rendez-vous, sans backend (stockage localStorage).

## 🚀 Lancer en local
1. Installer Node.js 18+
2. Dans ce dossier :
```bash
npm install
npm run dev
```
3. Ouvre l'URL affichée (par ex. http://localhost:5173)

## ✈️ Déployer sur Vercel
1. Crée un nouveau projet Vercel et importe ce dossier depuis ton Git ou upload ZIP.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Framework Preset: **Vite**

## 🧠 Rappels fonctionnels
- Clique sur une case du calendrier pour réserver.
- Choisis la durée (30, 60, 90, 120 min).
- Les réservations à moins de 12h ne sont pas autorisées.
- Alerte si chevauchement de créneaux.
- Clique sur un évènement pour le supprimer.
- Les données sont stockées **localement** dans le navigateur (clé `ff_v1_events`).

## 🔜 Prochaines étapes (v2)
- Connexion à **Supabase** (auth + base de données).
- Rôles utilisateur (standard / soir / samedi / admin).
- Notifications email (admin à la réservation + rappel 24h élève).
- Liens d'invitation par type d'utilisateur.
- Thème aux couleurs jaune/rouge finalisées + logo.
