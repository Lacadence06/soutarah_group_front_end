import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { AgropastoraleComponent } from './agropastorale.component';

const routes: Routes = [
  { path: '', component: AgropastoraleComponent }
];

@NgModule({
  declarations: [
    AgropastoraleComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class AgropastoraleModule { }
