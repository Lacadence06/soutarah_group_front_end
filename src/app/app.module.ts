/**
 * App Module (Legacy)
 * Ce module est conservé pour la compatibilité avec les composants existants
 * qui utilisent encore NgModule. L'application utilise maintenant bootstrapApplication
 * dans main.ts pour les standalone components.
 * 
 * Note: Ce module n'est plus utilisé directement mais conservé pour référence.
 * Les routes sont maintenant définies dans app.routes.ts
 */
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SharedModule } from './shared/shared.module';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    SharedModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
