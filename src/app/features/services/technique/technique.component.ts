import { Component } from '@angular/core';

@Component({
  selector: 'app-technique',
  templateUrl: './technique.component.html',
  styleUrls: ['./technique.component.css']
})
export class TechniqueComponent {
  typesMaintenance = [
    'Prédictive',
    'Préventive',
    'Corrective'
  ];
}
