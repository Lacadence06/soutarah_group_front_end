import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/accueil/accueil.module').then(m => m.AccueilModule)
  },
  {
    path: 'a-propos',
    loadChildren: () => import('./features/a-propos/a-propos.module').then(m => m.AProposModule)
  },
  {
    path: 'services',
    children: [
      {
        path: 'car-rental',
        loadChildren: () => import('./features/services/car-rental/car-rental.module').then(m => m.CarRentalModule)
      },
      {
        path: 'negoce',
        loadChildren: () => import('./features/services/negoce/negoce.module').then(m => m.NegoceModule)
      },
      {
        path: 'technique',
        loadChildren: () => import('./features/services/technique/technique.module').then(m => m.TechniqueModule)
      },
      {
        path: 'immobilier',
        loadChildren: () => import('./features/services/immobilier/immobilier.module').then(m => m.ImmobilierModule)
      },
      {
        path: 'energies-renouvelables',
        loadChildren: () => import('./features/services/energies-renouvelables/energies-renouvelables.module').then(m => m.EnergiesRenouvelablesModule)
      },
      {
        path: 'agropastorale',
        loadChildren: () => import('./features/services/agropastorale/agropastorale.module').then(m => m.AgropastoraleModule)
      }
    ]
  },
  {
    path: 'contact',
    loadChildren: () => import('./features/contact/contact.module').then(m => m.ContactModule)
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top',
    enableTracing: false
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
