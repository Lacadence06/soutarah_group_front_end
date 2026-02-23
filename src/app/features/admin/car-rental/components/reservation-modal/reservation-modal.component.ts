/**
 * Reservation Modal Component
 * Modal de réservation avec formulaire réactif et validations
 */
import { Component, inject, input, output, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Vehicle } from '../../../../../core/models/vehicle.model';
import { VehicleService } from '../../../../../core/services/vehicle.service';
import { LocalReservationService } from '../../../../../core/services/local-reservation.service';

/**
 * Validateur personnalisé pour le format téléphone
 */
function phoneValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const phoneRegex = /^(\+?[0-9]{1,3}[-.\s]?)?[0-9]{8,15}$/;
  return phoneRegex.test(control.value) ? null : { invalidPhone: true };
}

/**
 * Validateur personnalisé pour vérifier que dateFin > dateDebut
 */
function dateRangeValidator(control: AbstractControl): ValidationErrors | null {
  const dateDebut = control.get('dateDebut')?.value;
  const dateFin = control.get('dateFin')?.value;
  if (!dateDebut || !dateFin) return null;
  if (new Date(dateFin) <= new Date(dateDebut)) {
    return { invalidDateRange: true };
  }
  return null;
}

@Component({
  selector: 'app-reservation-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reservation-modal.component.html',
  styleUrls: ['./reservation-modal.component.css'],
})
export class ReservationModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly vehicleService = inject(VehicleService);
  private readonly localReservation = inject(LocalReservationService);

  vehicle = input.required<Vehicle>();
  close = output<void>();
  reservationCreated = output<void>();

  reservationForm!: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  isCheckingAvailability = signal(false);
  availabilityStatus = signal<{ available: boolean; reason?: string } | null>(null);
  totalCost = signal(0);

  // Dates minimales
  minDate = new Date().toISOString().split('T')[0];
  minEndDate = computed(() => {
    const startDate = this.reservationForm?.get('dateDebut')?.value;
    if (!startDate) return this.minDate;
    const nextDay = new Date(startDate);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay.toISOString().split('T')[0];
  });

  ngOnInit(): void {
    this.initForm();
    this.setupFormListeners();
  }

  /**
   * Initialise le formulaire
   */
  private initForm(): void {
    this.reservationForm = this.fb.group(
      {
        nomPrenoms: ['', [Validators.required, Validators.minLength(3)]],
        contact1: ['', [Validators.required, phoneValidator]],
        contact2: ['', [phoneValidator]],
        email: ['', [Validators.required, Validators.email]],
        modeleVehicule: [{ value: this.vehicle().model, disabled: true }],
        dateDebut: ['', [Validators.required]],
        dateFin: ['', [Validators.required]],
        avecChauffeur: [false, [Validators.required]],
      },
      { validators: dateRangeValidator }
    );
  }

  /**
   * Configure les listeners pour le calcul automatique
   */
  private setupFormListeners(): void {
    // Calcul du coût total quand les dates ou le chauffeur changent
    this.reservationForm.get('dateDebut')?.valueChanges.subscribe(() => {
      this.checkAvailability();
      this.calculateTotalCost();
    });

    this.reservationForm.get('dateFin')?.valueChanges.subscribe(() => {
      this.checkAvailability();
      this.calculateTotalCost();
    });

    this.reservationForm.get('avecChauffeur')?.valueChanges.subscribe(() => {
      this.calculateTotalCost();
    });
  }

  /**
   * Vérifie la disponibilité du véhicule
   */
  private checkAvailability(): void {
    const dateDebut = this.reservationForm.get('dateDebut')?.value;
    const dateFin = this.reservationForm.get('dateFin')?.value;

    if (!dateDebut || !dateFin) {
      this.availabilityStatus.set(null);
      return;
    }

    this.isCheckingAvailability.set(true);
    this.vehicleService
      .checkAvailability(this.vehicle().id, new Date(dateDebut), new Date(dateFin))
      .subscribe({
        next: (result) => {
          this.availabilityStatus.set(result);
          this.isCheckingAvailability.set(false);
        },
        error: () => {
          this.isCheckingAvailability.set(false);
        },
      });
  }

  /**
   * Calcule le coût total de la réservation
   */
  private calculateTotalCost(): void {
    const dateDebut = this.reservationForm.get('dateDebut')?.value;
    const dateFin = this.reservationForm.get('dateFin')?.value;
    const avecChauffeur = this.reservationForm.get('avecChauffeur')?.value;

    if (!dateDebut || !dateFin) {
      this.totalCost.set(0);
      return;
    }

    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    let cost = days * this.vehicle().dailyRate;
    if (avecChauffeur && this.vehicle().driverRate) {
cost += days * (this.vehicle()?.driverRate || 0);    }

    this.totalCost.set(cost);
  }

  /**
   * Soumet le formulaire
   */
  onSubmit(): void {
    if (this.reservationForm.invalid) {
      this.markFormGroupTouched(this.reservationForm);
      return;
    }

    if (this.availabilityStatus() && !this.availabilityStatus()!.available) {
      this.errorMessage.set('Le véhicule n\'est pas disponible sur cette période.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const formValue = this.reservationForm.getRawValue();
    try {
      this.localReservation.createReservation({
        vehiculeId: this.vehicle().id,
        modeleVehicule: formValue.modeleVehicule,
        nomPrenoms: formValue.nomPrenoms,
        contact1: formValue.contact1,
        contact2: formValue.contact2 || undefined,
        email: formValue.email,
        dateDebut: formValue.dateDebut,
        dateFin: formValue.dateFin,
        avecChauffeur: formValue.avecChauffeur,
      });
      this.isLoading.set(false);
      this.reservationCreated.emit();
    } catch (error) {
      this.isLoading.set(false);
      this.errorMessage.set('Erreur lors de la création de la réservation.');
    }
  }

  /**
   * Ferme la modal
   */
  onClose(): void {
    this.close.emit();
  }

  /**
   * Marque tous les champs comme touchés
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Vérifie si un champ a une erreur
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.reservationForm.get(fieldName);
    return !!(field?.hasError(errorType) && field?.touched);
  }

  /**
   * Obtient le nombre de jours
   */
  getNumberOfDays(): number {
    const dateDebut = this.reservationForm.get('dateDebut')?.value;
    const dateFin = this.reservationForm.get('dateFin')?.value;
    if (!dateDebut || !dateFin) return 0;
    const start = new Date(dateDebut);
    const end = new Date(dateFin);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }
}
