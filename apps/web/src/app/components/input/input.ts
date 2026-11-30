import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  imports: [ReactiveFormsModule],
  host: { class: 'block min-w-0' },
  templateUrl: './input.html',
})
export class Input {
  readonly inputId = input.required<string>();
  readonly control = input.required<FormControl<string> | FormControl<number>>();
  readonly type = input<'text' | 'number'>('text');
  readonly placeholder = input('');
  readonly min = input<number>();
  readonly max = input<number>();
  readonly step = input<number>();
  readonly maxLength = input<number>();
  readonly invalid = input(false);
  readonly describedBy = input<string>();
}
