# SOUTARAH GROUP - Application Angular 17

Application web professionnelle pour SOUTARAH GROUP développée avec Angular 17, implémentant un système complet de gestion de location de véhicules avec interface d'administration.

## 🚀 Technologies Utilisées

- **Angular 17** - Framework front-end avec standalone components
- **TypeScript 5.2** - Langage de programmation
- **Tailwind CSS 3.4** - Framework CSS utilitaire
- **RxJS 7.8** - Programmation réactive
- **Angular Router** - Routing avec lazy loading
- **Angular Forms (Reactive)** - Gestion des formulaires
- **Angular Animations** - Animations fluides

## 📋 Prérequis

- **Node.js** (version 18 ou supérieure)
- **npm** (version 9 ou supérieure)
- **Angular CLI 17**

## 🛠️ Installation

1. **Cloner le projet** (si applicable)
```bash
git clone <repository-url>
cd soutarah_group_project
```

2. **Installer les dépendances :**
```bash
npm install
```

3. **Installer Angular CLI globalement (si nécessaire) :**
```bash
npm install -g @angular/cli@17
```

## 🏃 Démarrage

**Démarrer le serveur de développement :**
```bash
npm start
# ou
ng serve
```

L'application sera accessible sur `http://localhost:4200`

## 📦 Build de Production

**Créer un build de production :**
```bash
npm run build
# ou
ng build --configuration production
```

Les fichiers compilés seront dans le dossier `dist/soutarah-angular`

## 🏗️ Architecture du Projet

```
src/
├── app/
│   ├── core/                    # Services, guards, interceptors, modèles
│   │   ├── guards/             # Guards d'authentification
│   │   ├── interceptors/       # Interceptors HTTP (auth, errors)
│   │   ├── models/             # Modèles TypeScript
│   │   └── services/           # Services injectables
│   ├── shared/                  # Composants partagés
│   │   └── components/
│   │       ├── navbar/         # Barre de navigation
│   │       └── footer/         # Pied de page
│   ├── features/               # Modules fonctionnels
│   │   ├── accueil/           # Page d'accueil
│   │   ├── auth/              # Authentification
│   │   │   └── login/         # Page de connexion
│   │   ├── admin/             # Administration
│   │   │   ├── dashboard/     # Tableau de bord principal
│   │   │   └── car-rental/    # Gestion location véhicules
│   │   │       └── components/
│   │   │           ├── vehicle-list/          # Liste des véhicules
│   │   │           ├── reservation-modal/      # Modal de réservation
│   │   │           ├── revenue-analytics/      # Statistiques revenus
│   │   │           ├── reservation-management/ # Gestion réservations
│   │   │           └── evaluation-ratios/     # Ratios d'évaluation
│   │   └── services/          # Pages des services
│   └── layouts/               # Layouts réutilisables
├── assets/                    # Images, icônes, etc.
├── environments/             # Configuration par environnement
└── styles.css                # Styles globaux et design system
```

## 🔐 Authentification

### Identifiants de Démo

Pour accéder à l'interface d'administration :

- **Email:** `admin@soutarahgroup.com`
- **Mot de passe:** `admin123`

> ⚠️ **Important:** Ces identifiants sont uniquement pour le développement. En production, configurez un système d'authentification sécurisé avec un backend réel.

### Accès à l'Administration

1. Cliquez sur le bouton **"Administration"** dans le footer de la page d'accueil
2. Connectez-vous avec les identifiants ci-dessus
3. Vous serez redirigé vers le dashboard d'administration

## 📊 Fonctionnalités Administratives

### 1. Liste des Véhicules
- Table professionnelle avec colonnes : Photo, Modèle, Immatriculation, Statut, Tarif
- Filtres avancés (statut, catégorie, recherche)
- Pagination avec options de lignes par page
- Export CSV/Excel
- Recherche en temps réel
- Bouton "Réserver" pour chaque véhicule

### 2. Chiffres d'Affaires par Véhicule
- Cards avec indicateurs de CA par véhicule
- Indicateurs de tendance (↗ hausse / ↘ baisse) avec pourcentage
- Comparaison avec période précédente
- Graphiques d'évolution mensuelle (à intégrer avec Chart.js)
- Top 5 véhicules les plus rentables
- Taux d'occupation par véhicule

### 3. Gestion des Réservations
- Modal de réservation avec formulaire réactif
- Validations en temps réel :
  - Nom (min 3 caractères)
  - Contacts (format téléphone)
  - Email (format valide)
  - Dates (dateFin > dateDebut, min: aujourd'hui)
  - Vérification de disponibilité du véhicule
- Calcul automatique du coût total
- Animation de confirmation après soumission

### 4. Liste des Demandes de Réservation
- Table avec statuts : En attente / Approuvée / Refusée / Annulée
- Filtres par statut, date, véhicule
- Actions rapides : Approuver, Refuser, Voir détails
- Timeline de l'historique de la demande
- Pagination

### 5. Évaluation et Ratios
- Système de scoring des demandes
- Dashboard analytique avec :
  - Ratio demandes approuvées/refusées par service
  - Taux de conversion global
  - Temps moyen de traitement des demandes
  - Graphiques circulaires et barres empilées (à intégrer avec Chart.js)

## 🎨 Design System

Le projet utilise un design system personnalisé avec :

- **Variables CSS** : Couleurs, espacements, typographie, ombres
- **Classes utilitaires** : Boutons, inputs, badges, cards
- **Animations** : fadeIn, slideUp, scaleIn
- **Thème cohérent** : Palette de couleurs professionnelle (vert primaire)

Voir `src/styles.css` pour les détails complets.

## 🔧 Configuration

### Environment Variables

Les fichiers d'environnement se trouvent dans `src/environments/` :

- `environment.ts` : Configuration de développement
- `environment.prod.ts` : Configuration de production

### ESLint & Prettier

Le projet est configuré avec ESLint et Prettier pour maintenir un code uniforme :

```bash
# Vérifier le code
npm run lint

# Formater le code
npm run format
```

## 🧪 Tests

```bash
# Lancer les tests unitaires
npm test

# Lancer les tests avec couverture
npm run test:coverage
```

## 📝 Structure des Services

### Services Principaux

- **AuthService** : Gestion de l'authentification JWT
- **VehicleService** : Gestion des véhicules
- **ReservationService** : Gestion des réservations
- **AnalyticsService** : Statistiques et analyses

### Guards

- **authGuard** : Protection des routes nécessitant une authentification

### Interceptors

- **authInterceptor** : Ajout automatique du token JWT aux requêtes
- **errorInterceptor** : Gestion centralisée des erreurs HTTP

## 🚧 Développement

### Backend Mock

Actuellement, les services utilisent des données mock pour le développement. Pour connecter à un backend réel :

1. Mettez à jour `environment.ts` avec l'URL de votre API
2. Remplacez les appels mock dans les services par des appels HTTP réels
3. Configurez CORS sur votre backend

### Intégration Chart.js

Les graphiques sont actuellement des placeholders. Pour intégrer Chart.js :

1. Installez les dépendances :
```bash
npm install chart.js ng2-charts
```

2. Importez les modules dans les composants concernés
3. Remplacez les placeholders par les graphiques réels

## 📚 Documentation Technique

### Standalone Components

Le projet utilise exclusivement des standalone components (Angular 17) :

```typescript
@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, RouterModule],
  // ...
})
```

### Signals

Utilisation des signals Angular pour la gestion d'état réactive :

```typescript
data = signal<Type[]>([]);
isLoading = signal(false);
```

### Dependency Injection Moderne

Utilisation de `inject()` au lieu des constructors :

```typescript
private readonly service = inject(MyService);
```

## 🔒 Sécurité

- **Validation stricte** côté client ET serveur (à implémenter)
- **Sanitization** des inputs (XSS prevention)
- **JWT tokens** avec refresh mechanism
- **Guards** pour protection des routes
- **Auto-logout** en cas d'expiration du token

## 📱 Responsive Design

L'application est entièrement responsive avec une approche mobile-first :

- Breakpoints Tailwind : `sm:`, `md:`, `lg:`, `xl:`
- Navigation mobile avec menu hamburger
- Tables avec scroll horizontal sur mobile

## 🐛 Débogage

### Console Logs

Les erreurs sont loggées dans la console avec des détails structurés.

### DevTools

Utilisez les DevTools Angular pour inspecter :
- L'état des composants
- Les requêtes HTTP
- Les performances

## 📄 Licence

Propriétaire - SOUTARAH GROUP © 2025

## 👥 Support

Pour toute question ou problème, contactez l'équipe de développement.

---

**Note:** Ce projet est en cours de développement. Certaines fonctionnalités peuvent nécessiter l'intégration d'un backend réel pour fonctionner complètement.
