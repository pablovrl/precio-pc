import { Component, signal } from '@angular/core';
import { LucideTrash2 } from '@lucide/angular';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Card } from './components/card/card';
import { Input } from './components/input/input';
import { QuantitySelector } from './components/quantity-selector/quantity-selector';
import { Select } from './components/select/select';

@Component({
  selector: 'app-root',
  imports: [Card, Input, QuantitySelector, Select, ReactiveFormsModule, LucideTrash2],
  host: { class: 'block' },
  templateUrl: './app.html',
})
export class App {
  protected readonly categories = [
    { type: 'cpu', label: 'Procesador (CPU)', example: 'Ryzen 5 7600' },
    { type: 'gpu', label: 'Tarjeta de video (GPU)', example: 'RTX 4060' },
    { type: 'ram', label: 'Memoria RAM', example: 'Kingston Fury 16GB DDR5' },
    { type: 'motherboard', label: 'Placa madre', example: 'MSI B650 Gaming Plus WiFi' },
    { type: 'hdd', label: 'Disco duro (HDD)', example: 'Seagate Barracuda 1TB' },
    { type: 'ssd', label: 'Disco de estado sólido (SSD)', example: 'Kingston NV3 1TB' },
    { type: 'case', label: 'Gabinete', example: 'Corsair 4000D' },
    { type: 'psu', label: 'Fuente de poder', example: 'Corsair RM850e 850W' },
    { type: 'cpu_cooler', label: 'Cooler de CPU', example: 'DeepCool AK400' },
    { type: 'case_fan', label: 'Ventiladores', example: 'Arctic P12 120mm' },
  ] as const;

  protected readonly categoryOptions = this.categories.map(({ type, label }) => ({
    value: type,
    label,
  }));

  protected readonly components = new FormArray(
    ['cpu', 'gpu', 'motherboard'].map((type) => this.createComponent(type)),
  );
  protected readonly form = new FormGroup({ components: this.components });
  protected readonly submitted = signal(false);
  protected readonly ready = signal(false);

  private createComponent(type: string) {
    return new FormGroup({
      type: new FormControl(type, { nonNullable: true, validators: [Validators.required] }),
      search: new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(200)],
      }),
      quantity: new FormControl(1, {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.min(1),
          Validators.max(100),
          Validators.pattern(/^\d+$/),
        ],
      }),
    });
  }

  protected addComponent(): void {
    if (this.components.length >= 30) {
      return;
    }
    this.components.push(this.createComponent('ram'));
    this.ready.set(false);
  }

  protected removeComponent(index: number): void {
    this.components.removeAt(index);
    this.ready.set(false);
  }

  protected categoryFor(type: string) {
    return this.categories.find((category) => category.type === type) ?? this.categories[0];
  }

  protected get hasComponents(): boolean {
    return this.componentCount > 0;
  }

  protected get componentCount(): number {
    return this.components.controls.filter((component) => component.controls.search.value.trim())
      .length;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.ready.set(false);
    this.form.markAllAsTouched();
    const activeComponents = this.components.controls.filter((component) =>
      component.controls.search.value.trim(),
    );
    if (!activeComponents.length || activeComponents.some((component) => component.invalid)) {
      return;
    }
    this.ready.set(true);
  }
}
