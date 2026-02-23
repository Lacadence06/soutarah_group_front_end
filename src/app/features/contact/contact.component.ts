import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent implements OnInit {
  contactForm!: FormGroup;
  services = [
    'Car Rental',
    'Négoce - Import/Export',
    'Technique',
    'Immobilier',
    'Énergies Renouvelables',
    'Agropastorale',
    'Autre'
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.contactForm = this.fb.group({
      nom: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required]],
      sujet: ['', [Validators.required]],
      message: ['', [Validators.required]]
    });
  }

  onSubmit() {
    if (this.contactForm.valid) {
      console.log('Form submitted:', this.contactForm.value);
      // Ici vous pouvez ajouter la logique d'envoi du formulaire
      alert('Votre message a été envoyé avec succès !');
      this.contactForm.reset();
    }
  }
}
