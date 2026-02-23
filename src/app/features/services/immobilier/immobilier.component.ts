import { Component } from '@angular/core';

@Component({
  selector: 'app-immobilier',
  templateUrl: './immobilier.component.html',
  styleUrls: ['./immobilier.component.css']
})
export class ImmobilierComponent {
  services = [
    {
      title: 'Lotissement',
      avantages: [
        'Emplacement stratégique',
        'Aménagements modernes et de qualité',
        'Rentabilité et potentiel d\'investissement',
        'Sécurité et tranquillité',
        'Facilité d\'acquisition et financement',
        'Personnalisation du projet'
      ]
    },
    {
      title: 'Vente de terrains',
      avantages: [
        'Emplacement privilégié',
        'Terrains prêts à bâtir',
        'Potentiel de valorisation',
        'Flexibilité des projets',
        'Accompagnement personnalisé',
        'Sécurité juridique'
      ]
    },
    {
      title: 'Rénovation de domicile',
      avantages: [
        'Expertise technique et professionnelle',
        'Valorisation du bien',
        'Personnalisation selon besoins',
        'Amélioration efficacité énergétique',
        'Suivi et accompagnement',
        'Respect délais et budget'
      ]
    },
    {
      title: 'Résidences meublées',
      avantages: [
        'Confort clé en main',
        'Flexibilité des locations',
        'Emplacement stratégique',
        'Sécurité et confort',
        'Entretien et services inclus',
        'Rentabilité pour investisseurs'
      ]
    },
    {
      title: 'Location de bureaux et locaux',
      avantages: [
        'Emplacement stratégique',
        'Services et équipements inclus',
        'Moderne et fonctionnel',
        'Rentabilité pour entreprises'
      ]
    }
  ];
}
