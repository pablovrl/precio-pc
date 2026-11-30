import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';

@Directive({
  selector: '[appTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hideUnlessFocused()',
    '(focus)': 'show()',
    '(blur)': 'hideUnlessHovered()',
    '(keydown.escape)': 'hide()',
    '(click)': 'hide()',
  },
})
export class Tooltip implements OnDestroy {
  readonly appTooltip = input.required<string>();
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private tooltip: HTMLElement | null = null;
  private readonly dismiss = () => this.hide();

  protected show(): void {
    this.hide();
    const tooltip = this.document.createElement('div');
    tooltip.setAttribute('popover', 'manual');
    tooltip.setAttribute('aria-hidden', 'true');
    tooltip.textContent = this.appTooltip();
    Object.assign(tooltip.style, {
      position: 'fixed',
      inset: 'auto',
      margin: '0',
      padding: '4px 8px',
      border: '0',
      borderRadius: '4px',
      background: '#000',
      color: '#fff',
      fontSize: '12px',
      lineHeight: '1.4',
      textAlign: 'center',
      maxWidth: 'min(160px, calc(100vw - 16px))',
      overflowWrap: 'anywhere',
      pointerEvents: 'none',
    });
    this.document.body.append(tooltip);
    this.tooltip = tooltip;
    tooltip.showPopover();

    const anchor = this.host.nativeElement.getBoundingClientRect();
    const bounds = tooltip.getBoundingClientRect();
    const view = this.document.documentElement;
    const left = Math.max(
      8,
      Math.min(
        anchor.left + (anchor.width - bounds.width) / 2,
        view.clientWidth - bounds.width - 8,
      ),
    );
    const top =
      anchor.bottom + bounds.height + 14 <= view.clientHeight
        ? anchor.bottom + 6
        : Math.max(8, anchor.top - bounds.height - 6);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    this.document.addEventListener('scroll', this.dismiss, true);
    this.document.defaultView?.addEventListener('resize', this.dismiss);
  }

  protected hideUnlessFocused(): void {
    if (this.document.activeElement !== this.host.nativeElement) {
      this.hide();
    }
  }

  protected hideUnlessHovered(): void {
    if (!this.host.nativeElement.matches(':hover')) {
      this.hide();
    }
  }

  protected hide(): void {
    this.tooltip?.remove();
    this.tooltip = null;
    this.document.removeEventListener('scroll', this.dismiss, true);
    this.document.defaultView?.removeEventListener('resize', this.dismiss);
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
