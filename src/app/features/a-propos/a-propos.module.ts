import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AProposComponent } from './a-propos.component';

const routes: Routes = [
  { path: '', component: AProposComponent }
];

@NgModule({
  declarations: [
    AProposComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class AProposModule { }
