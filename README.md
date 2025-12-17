# HACCPDesk (Next.js + Firebase) – prêt pour Vercel

## Démarrage rapide
1) `cp .env.example .env.local` puis renseigne les variables Firebase  
2) `npm i` puis `npm run dev`

## Firebase
- Active **Authentication > Email/Password**
- Crée **Firestore Database**
- Copie les règles `firebase/firestore.rules` dans Firestore > Rules

## Déploiement Vercel
- Import GitHub
- Ajoute les variables d’env de `.env.local`
- Deploy

## Bootstrap Admin
Mets ton email dans `NEXT_PUBLIC_BOOTSTRAP_ADMIN_EMAIL`, connecte-toi une fois : tu deviens admin.
