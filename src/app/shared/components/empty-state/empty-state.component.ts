import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-state">
      <span class="material-icons empty-icon">{{ icon }}</span>
      <p class="empty-msg">{{ message }}</p>
      <ng-content></ng-content>
    </div>`,
  styles: [`
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 24px; gap: 12px; }
    .empty-icon { font-size: 48px; color: var(--text-muted); opacity: 0.5; }
    .empty-msg { font-size: 14px; color: var(--text-muted); text-align: center; margin: 0; }
  `],
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() message = 'Nothing here yet';
}
