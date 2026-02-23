import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { ImmobilierComponent } from './immobilier.component';

const routes: Routes = [
  { path: '', component: ImmobilierComponent }
];

@NgModule({
  declarations: [
    ImmobilierComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class ImmobilierModule { }
