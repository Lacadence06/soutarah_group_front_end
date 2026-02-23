import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { EnergiesRenouvelablesComponent } from './energies-renouvelables.component';

const routes: Routes = [
  { path: '', component: EnergiesRenouvelablesComponent }
];

@NgModule({
  declarations: [
    EnergiesRenouvelablesComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class EnergiesRenouvelablesModule { }
