import { Component } from '@angular/core';

@Component({
  selector: 'app-negoce',
  templateUrl: './negoce.component.html',
  styleUrls: ['./negoce.component.css']
})
export class NegoceComponent {
  piliers = [
    'Écoute et étude du besoin client',
    'Gestion efficiente du besoin',
    'Satisfaction de la demande',
    'Rapidité du service de livraison'
  ];

  avantages = [
    {
      title: 'Bon réseau de sourcing',
      description: 'Accès à un réseau international de fournisseurs de qualité'
    },
    {
      title: 'Partenaire à l\'international',
      description: 'Relations solides avec des partenaires dans le monde entier'
    },
    {
      title: 'Protection contre crises locales',
      description: 'Diversification des sources pour garantir la continuité'
    },
    {
      title: 'Fournitures diverses',
      description: 'Large gamme de produits pour tous vos besoins'
    }
  ];
}
