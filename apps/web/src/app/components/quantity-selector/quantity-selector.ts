import { Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { LucideMinus, LucidePlus } from '@lucide/angular';

@Component({
  selector: 'app-quantity-selector',
  imports: [LucideMinus, LucidePlus],
  host: { class: 'block min-w-0' },
  templateUrl: './quantity-selector.html',
})
export class QuantitySelector {
  readonly control = input.required<FormControl<number>>();
  readonly labelId = input.required<string>();
  readonly describedBy = input<string>();
  readonly min = input(1);
  readonly max = input(100);

  protected changeQuantity(change: number): void {
    const control = this.control();
    if (control.disabled) {
      return;
    }
    const nextValue = Math.min(this.max(), Math.max(this.min(), control.value + change));
    if (nextValue === control.value) {
      return;
    }
    control.setValue(nextValue);
    control.markAsDirty();
    control.markAsTouched();
  }
}
