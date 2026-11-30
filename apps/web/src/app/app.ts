import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import {
  LucideLoaderCircle,
  LucideTrash2,
  LucideCpu,
  LucideGpu,
  LucideMemoryStick,
  LucideCircuitBoard,
  LucideHardDrive,
  LucideDatabase,
  LucidePcCase,
  LucidePlugZap,
  LucideSnowflake,
  LucideFan,
} from '@lucide/angular';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Card } from './components/card/card';
import { Input } from './components/input/input';
import { QuantitySelector } from './components/quantity-selector/quantity-selector';
import { Tooltip } from './components/tooltip';
import { QuotesApi } from './features/quotes/services/quotes-api';
import type { ComponentType, QuoteResponse } from './features/quotes/models/quote';

@Component({
  selector: 'app-root',
  imports: [
    Card,
    Input,
    QuantitySelector,
    Tooltip,
    ReactiveFormsModule,
    LucideTrash2,
    LucideLoaderCircle,
    LucideCpu,
    LucideGpu,
    LucideMemoryStick,
    LucideCircuitBoard,
    LucideHardDrive,
    LucideDatabase,
    LucidePcCase,
    LucidePlugZap,
    LucideSnowflake,
    LucideFan,
  ],
  host: { class: 'block' },
  templateUrl: './app.html',
})
export class App {
  private readonly quotesApi = inject(QuotesApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly currencyFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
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

  protected readonly selectedCategory = signal<ComponentType>('cpu');
  protected readonly components = new FormArray([this.createComponent('cpu')]);
  protected readonly form = new FormGroup({ components: this.components });
  protected readonly submitted = signal(false);
  protected readonly loading = signal(false);
  protected readonly extracting = signal(false);
  protected readonly busy = computed(() => this.loading() || this.extracting());
  protected readonly warnings = signal<string[]>([]);
  protected readonly extractionNotice = signal<string | null>(null);
  protected readonly quote = signal<QuoteResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly mode = signal<'components' | 'description'>('components');
  protected readonly description = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(3000)],
  });

  protected setMode(mode: 'components' | 'description'): void {
    if (this.busy()) {
      return;
    }
    this.mode.set(mode);
    this.quote.set(null);
    this.error.set(null);
    this.submitted.set(false);
  }

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.quote.set(null);
      this.error.set(null);
    });
    this.description.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.error.set(null);
      this.warnings.set([]);
      this.extractionNotice.set(null);
    });
  }

  protected formatPrice(price: string | undefined): string {
    return price === undefined ? '—' : this.currencyFormatter.format(Number(price));
  }

  protected get matchedCount(): number {
    return (
      this.quote()?.components.filter((component) => component.status === 'matched').length ?? 0
    );
  }

  private createComponent(type: ComponentType, search = '', quantity = 1) {
    return new FormGroup({
      type: new FormControl<ComponentType>(type, {
        nonNullable: true,
        validators: [Validators.required],
      }),
      search: new FormControl(search, {
        nonNullable: true,
        validators: [Validators.maxLength(200)],
      }),
      quantity: new FormControl(quantity, {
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
    if (this.busy() || this.components.length >= 30) {
      return;
    }
    this.components.push(this.createComponent(this.selectedCategory()));
  }

  protected selectCategory(type: ComponentType): void {
    if (this.busy()) {
      return;
    }
    this.selectedCategory.set(type);
    if (
      this.components.length < 30 &&
      !this.components.controls.some((component) => component.controls.type.value === type)
    ) {
      this.components.push(this.createComponent(type));
    }
  }

  protected categoryCount(type: ComponentType): number {
    return this.components.controls.filter(
      (component) =>
        component.controls.type.value === type && component.controls.search.value.trim(),
    ).length;
  }

  protected removeComponent(index: number): void {
    if (this.busy()) {
      return;
    }
    this.components.removeAt(index);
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
    if (this.busy()) {
      return;
    }
    if (this.mode() === 'description') {
      this.extractComponents();
      return;
    }
    this.submitted.set(true);
    this.form.markAllAsTouched();
    const activeComponents = this.components.controls.filter((component) =>
      component.controls.search.value.trim(),
    );
    if (!activeComponents.length || activeComponents.some((component) => component.invalid)) {
      const invalidComponent = activeComponents.find((component) => component.invalid);
      if (invalidComponent) {
        this.selectedCategory.set(invalidComponent.controls.type.value);
      }
      return;
    }
    const request = {
      components: activeComponents.map((component) => {
        const value = component.getRawValue();
        return { ...value, search: value.search.trim() };
      }),
    };
    this.error.set(null);
    this.quote.set(null);
    this.loading.set(true);
    this.form.disable({ emitEvent: false });
    this.quotesApi
      .create(request)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading.set(false);
          this.form.enable({ emitEvent: false });
        }),
      )
      .subscribe({
        next: (quote) => this.quote.set(quote),
        error: () =>
          this.error.set(
            'No pudimos obtener la cotización. Verifica que el backend esté disponible e inténtalo nuevamente.',
          ),
      });
  }

  private extractComponents(): void {
    this.submitted.set(true);
    this.description.markAsTouched();
    const description = this.description.value.trim();
    if (!description || this.description.invalid) {
      return;
    }
    this.error.set(null);
    this.quote.set(null);
    this.warnings.set([]);
    this.extractionNotice.set(null);
    this.extracting.set(true);
    this.description.disable({ emitEvent: false });
    this.form.disable({ emitEvent: false });
    this.quotesApi
      .extract({ description })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.extracting.set(false);
          this.description.enable({ emitEvent: false });
          this.form.enable({ emitEvent: false });
        }),
      )
      .subscribe({
        next: (result) => {
          this.warnings.set(result.warnings);
          if (!result.components.length) {
            this.error.set(
              'No encontramos componentes en el texto. Agrega modelos o características e inténtalo nuevamente.',
            );
            return;
          }
          this.components.clear({ emitEvent: false });
          for (const component of result.components) {
            this.components.push(
              this.createComponent(component.type, component.search, component.quantity),
              { emitEvent: false },
            );
          }
          this.mode.set('components');
          this.selectedCategory.set(result.components[0].type);
          this.submitted.set(false);
          this.form.markAsPristine();
          this.form.markAsUntouched();
          this.extractionNotice.set('Revisa los componentes y sus cantidades antes de cotizar.');
        },
        error: () =>
          this.error.set(
            'No pudimos obtener los componentes. Inténtalo nuevamente o ingrésalos en Por piezas.',
          ),
      });
  }
}
