import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { TechniqueComponent } from './technique.component';

const routes: Routes = [
  { path: '', component: TechniqueComponent }
];

@NgModule({
  declarations: [
    TechniqueComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class TechniqueModule { }
