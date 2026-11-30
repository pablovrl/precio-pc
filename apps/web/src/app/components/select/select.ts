import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideChevronDown } from '@lucide/angular';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select',
  imports: [ReactiveFormsModule, LucideChevronDown],
  host: { class: 'block min-w-0' },
  templateUrl: './select.html',
})
export class Select {
  readonly inputId = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly invalid = input(false);
  readonly describedBy = input<string>();
}
