import { Component } from '@angular/core';

@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.css']
})
export class AccueilComponent {
  services = [
    {
      icon: 'car',
      title: 'Car Rental',
      description: 'Location de véhicules avec chauffeurs professionnels. Flotte moderne et entretenue pour tous vos déplacements.',
      route: '/services/car-rental'
    },
    {
      icon: 'globe',
      title: 'Négoce - Import/Export',
      description: 'Commerce et sourcing international. Partenariats solides à travers le monde pour répondre à vos besoins.',
      route: '/services/negoce'
    },
    {
      icon: 'wrench',
      title: 'Technique',
      description: 'Installation et maintenance électrique, entretien d\'espaces. Expertise technique et interventions rapides.',
      route: '/services/technique'
    },
    {
      icon: 'building',
      title: 'Immobilier',
      description: 'Vente, location, lotissement et rénovation. Développement immobilier et gestion de patrimoine.',
      route: '/services/immobilier'
    },
    {
      icon: 'sun',
      title: 'Énergies Renouvelables',
      description: 'Solutions solaires et photovoltaïques. Investissement durable pour l\'avenir et réduction des coûts.',
      route: '/services/energies-renouvelables'
    },
    {
      icon: 'wheat',
      title: 'Agropastorale',
      description: 'Agriculture et élevage durables. Produits locaux, sains et de qualité supérieure.',
      route: '/services/agropastorale'
    }
  ];

  valeurs = [
    {
      letter: 'S',
      title: 'Solution pérenne et innovante',
      description: 'Nous proposons des solutions durables et innovantes adaptées à vos besoins.'
    },
    {
      letter: 'A',
      title: 'Adaptabilité',
      description: 'Nous nous adaptons rapidement aux évolutions et aux besoins de nos clients.'
    },
    {
      letter: 'P',
      title: 'Priorité client',
      description: 'La satisfaction de nos clients est au cœur de toutes nos décisions.'
    },
    {
      letter: 'E',
      title: 'Efficacité du personnel',
      description: 'Notre équipe compétente garantit un service de qualité et efficace.'
    }
  ];
}
