import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { MOCK_USERS } from '../../../mock-mw/data';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  showRoleSwitcher = false;
  mockUsers = MOCK_USERS;

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  switchRole(userId: string): void {
    const user = this.mockUsers.find(u => u.id === userId);
    if (user) {
      this.auth.switchRole(user);
      this.showRoleSwitcher = false;
      if (user.role === 'admin') this.router.navigate(['/admin/dashboard']);
      else if (user.role === 'distributor') this.router.navigate(['/distributor/orders']);
      else this.router.navigate(['/salesman/today']);
    }
  }
}
