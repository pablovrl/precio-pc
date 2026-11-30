import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  host: {
    class: 'grid min-w-0 gap-4 rounded-2xl border border-brand/30 bg-white p-6',
    role: 'region',
  },
  template: '<ng-content />',
})
export class Card {}
