import { Component } from '@angular/core';

@Component({
  selector: 'app-a-propos',
  templateUrl: './a-propos.component.html',
  styleUrls: ['./a-propos.component.css']
})
export class AProposComponent {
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
