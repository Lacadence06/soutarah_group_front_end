import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { LocalReservationService } from '../../../core/services/local-reservation.service';

function phoneValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const phoneRegex = /^(\+?[0-9]{1,3}[-.\s]?)?[0-9]{8,15}$/;
  return phoneRegex.test(control.value) ? null : { invalidPhone: true };
}

function dateRangeValidator(control: AbstractControl): ValidationErrors | null {
  const group = control as FormGroup;
  const dateDebut = group.get('dateDebut')?.value;
  const dateFin = group.get('dateFin')?.value;
  if (!dateDebut || !dateFin) return null;
  if (new Date(dateFin) <= new Date(dateDebut)) {
    return { invalidDateRange: true };
  }
  return null;
}

interface VehicleItem {
  id: string;
  category: string;
  name: string;
  capacity: string;
  fuel: string;
  transmission: string;
  insured: boolean;
  images: string[];
}

@Component({
  selector: 'app-car-rental',
  templateUrl: './car-rental.component.html',
  styleUrls: ['./car-rental.component.css'],
})
export class CarRentalComponent {
  selectedCategory: string = 'all';
  selectedVehicle: VehicleItem | null = null;
  showReservationModal = false;
  reservationForm!: FormGroup;
  reservationSuccess = false;
  reservationError = '';

  private readonly fb = inject(FormBuilder);
  private readonly localReservation = inject(LocalReservationService);

  categories = [
    { id: 'citadines', name: 'Citadines et similaires', count: 3 },
    { id: 'suv', name: 'SUV et similaires', count: 7 },
    { id: '4x4', name: '4x4 et similaires', count: 3 },
    { id: 'pickup', name: 'Pick-Up et similaires', count: 4 },
    { id: 'luxe', name: 'Luxe et similaires', count: 3 },
    { id: 'fourgon', name: 'Fourgon et similaires', count: 3 },
    { id: 'minibus', name: 'Mini Bus et similaires', count: 3 },
  ];

  vehicles: VehicleItem[] = [
    { id: 'citadines-suzuki-dzire', category: 'citadines', name: 'Suzuki Dzire', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'citadines-nissan-kicks', category: 'citadines', name: 'Nissan Kicks', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'citadines-suzuki-swift', category: 'citadines', name: 'Suzuki Swift', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-renault-kadjar', category: 'suv', name: 'Renault Kadjar', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-renault-koleos', category: 'suv', name: 'Renault Koleos', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-renault-duster', category: 'suv', name: 'Renault Duster', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-suzuki-fronx', category: 'suv', name: 'Suzuki Fronx', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-suzuki-vitara', category: 'suv', name: 'Suzuki Vitara', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-suzuki-grand-vitara-gl-4x2', category: 'suv', name: 'Suzuki Grand Vitara GL 4x2', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'suv-suzuki-new-grand-vitara', category: 'suv', name: 'Suzuki New Grand Vitara', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: '4x4-mitsubishi-pajero', category: '4x4', name: 'Mitsubishi Pajero', capacity: '7 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: '4x4-toyota-rush', category: '4x4', name: 'Toyota Rush', capacity: '7 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: '4x4-toyota-rav4', category: '4x4', name: 'Toyota RAV4', capacity: '4 personnes', fuel: 'Hybrid', transmission: 'Automatique', insured: true, images: [] },
    { id: 'pickup-isuzu-d-max', category: 'pickup', name: 'Isuzu D Max', capacity: '5 personnes', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'pickup-mitsubishi-l200', category: 'pickup', name: 'Mitsubishi L200', capacity: '5 personnes', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'pickup-toyota-tacoma', category: 'pickup', name: 'Toyota Tacoma', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'pickup-renault-oroch', category: 'pickup', name: 'Renault OROCH', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'luxe-toyota-land-cruiser-300', category: 'luxe', name: 'Toyota Land Cruiser 300', capacity: '7 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'luxe-toyota-highlander', category: 'luxe', name: 'Toyota Highlander', capacity: '7 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'luxe-mitsubishi-montero', category: 'luxe', name: 'Mitsubishi Montero', capacity: '5 personnes', fuel: 'Essence', transmission: 'Automatique', insured: true, images: [] },
    { id: 'fourgon-citroen-jumper', category: 'fourgon', name: 'Citroën Jumper', capacity: '3 places', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'fourgon-renault-dokker', category: 'fourgon', name: 'Renault Dokker', capacity: '5 personnes', fuel: 'Essence', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'fourgon-renault-express-van', category: 'fourgon', name: 'Renault Express Van', capacity: '2 places', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'minibus-hyundai-h1', category: 'minibus', name: 'Hyundai H1', capacity: '15 places', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'minibus-nissan-urvan-autocar', category: 'minibus', name: 'Nissan Urvan Autocar', capacity: '15 places', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
    { id: 'minibus-ford-transit', category: 'minibus', name: 'Ford Transit', capacity: '10 places', fuel: 'Gazoil', transmission: 'Manuelle', insured: true, images: [] },
  ];

  advantages = [
    'Vaste flotte de véhicules',
    'Équipements technologiques (GPS, wifi)',
    'Forfait unique et meilleurs tarifs',
    'Assistance 24h/7j',
    'Chauffeurs professionnels',
    'Satisfaction clientèle',
    'Véhicule relais',
    'Assurance incluse',
  ];

  minDate = new Date().toISOString().split('T')[0];

  get filteredVehicles(): VehicleItem[] {
    if (this.selectedCategory === 'all') return this.vehicles;
    return this.vehicles.filter((v) => v.category === this.selectedCategory);
  }

  /**
   * Vérifie s'il y a au moins un véhicule non disponible dans la liste filtrée
   */
  get hasUnavailableVehicles(): boolean {
    return this.filteredVehicles.some((v) => !this.isVehicleAvailable(v));
  }

  /**
   * Vérifie si un véhicule est disponible pour réservation
   */
  isVehicleAvailable(vehicle: VehicleItem): boolean {
    const status = this.localReservation.getVehicleStatus(vehicle.id);
    // Un véhicule est non disponible s'il a le statut 'reserved' ou 'rented'
    return status !== 'reserved' && status !== 'rented';
  }

  get minEndDate(): string {
    const start = this.reservationForm?.get('dateDebut')?.value;
    if (!start) return this.minDate;
    const next = new Date(start);
    next.setDate(next.getDate() + 1);
    return next.toISOString().split('T')[0];
  }

  selectCategory(categoryId: string) {
    this.selectedCategory = categoryId;
  }

  openReservationModal(vehicle: VehicleItem) {
    this.selectedVehicle = vehicle;
    this.reservationSuccess = false;
    this.reservationError = '';
    this.initForm();
    this.showReservationModal = true;
  }

  closeReservationModal() {
    this.showReservationModal = false;
    this.selectedVehicle = null;
    this.reservationSuccess = false;
    this.reservationError = '';
  }

  private initForm() {
    this.reservationForm = this.fb.group(
      {
        modeleVehicule: [{ value: this.selectedVehicle?.name ?? '', disabled: true }],
        nomPrenoms: ['', [Validators.required, Validators.minLength(3)]],
        contact1: ['', [Validators.required, phoneValidator]],
        contact2: ['', [phoneValidator]],
        email: ['', [Validators.required, Validators.email]],
        dateDebut: ['', [Validators.required]],
        dateFin: ['', [Validators.required]],
        avecChauffeur: [false, [Validators.required]],
      },
      { validators: dateRangeValidator }
    );
  }

  hasError(field: string, error: string): boolean {
    const ctrl = this.reservationForm?.get(field);
    if (!ctrl) return false;
    if (error === 'invalidDateRange') {
      return !!(this.reservationForm?.hasError('invalidDateRange') && this.reservationForm?.touched);
    }
    return !!(ctrl.hasError(error) && ctrl.touched);
  }

  onSubmit() {
    if (!this.reservationForm || !this.selectedVehicle) return;
    if (this.reservationForm.invalid) {
      Object.keys(this.reservationForm.controls).forEach((k) =>
        this.reservationForm.get(k)?.markAsTouched()
      );
      return;
    }

    const raw = this.reservationForm.getRawValue();
    this.reservationError = '';

    try {
      this.localReservation.createReservation({
        vehiculeId: this.selectedVehicle.id,
        modeleVehicule: this.selectedVehicle.name,
        nomPrenoms: raw.nomPrenoms,
        contact1: raw.contact1,
        contact2: raw.contact2 || undefined,
        email: raw.email,
        dateDebut: raw.dateDebut,
        dateFin: raw.dateFin,
        avecChauffeur: raw.avecChauffeur,
      });
      this.reservationSuccess = true;
      setTimeout(() => this.closeReservationModal(), 2000);
    } catch (e) {
      this.reservationError = 'Erreur lors de l\'enregistrement de la réservation.';
    }
  }
}
