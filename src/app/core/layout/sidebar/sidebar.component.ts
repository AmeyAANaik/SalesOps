import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { UserRole } from '../../models';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  @Input() open = true;

  navItems: NavItem[] = [
    { label: 'Dashboard',     icon: 'dashboard',        route: '/admin/dashboard',       roles: ['admin'] },
    { label: 'Masters',       icon: 'inventory_2',      route: '/admin/masters',          roles: ['admin'] },
    { label: 'Territory',     icon: 'map',              route: '/admin/territory',        roles: ['admin'] },
    { label: 'Schemes',       icon: 'local_offer',      route: '/admin/schemes',          roles: ['admin'] },
    { label: 'Approvals',     icon: 'check_circle',     route: '/admin/approvals',        roles: ['admin'] },
    { label: 'Reports',       icon: 'bar_chart',        route: '/admin/reports',          roles: ['admin'] },
    { label: 'Settings',      icon: 'settings',         route: '/admin/settings',         roles: ['admin'] },

    { label: 'Order Inbox',   icon: 'inbox',            route: '/distributor/orders',     roles: ['distributor'] },
    { label: 'Billing',       icon: 'receipt_long',     route: '/distributor/invoices',   roles: ['distributor'] },
    { label: 'Dispatch',      icon: 'local_shipping',   route: '/distributor/dispatch',   roles: ['distributor'] },
    { label: 'Outstanding',   icon: 'account_balance_wallet', route: '/distributor/outstanding', roles: ['distributor'] },
    { label: 'Reports',       icon: 'bar_chart',        route: '/distributor/reports',    roles: ['distributor'] },

    { label: 'Today',         icon: 'today',            route: '/salesman/today',         roles: ['salesman'] },
    { label: 'Start Day',     icon: 'play_circle',      route: '/salesman/start-day',     roles: ['salesman'] },
    { label: 'Beat Plan',     icon: 'route',            route: '/salesman/beat-plan',     roles: ['salesman'] },
    { label: 'Orders',        icon: 'shopping_cart',    route: '/salesman/orders',        roles: ['salesman'] },
    { label: 'Collections',   icon: 'payments',         route: '/salesman/collections',   roles: ['salesman'] },
    { label: 'Reports',       icon: 'bar_chart',        route: '/salesman/reports',       roles: ['salesman'] },
    { label: 'End Day',       icon: 'flag',             route: '/salesman/end-day',       roles: ['salesman'] },
    { label: 'Profile',       icon: 'person',           route: '/salesman/profile',       roles: ['salesman'] },
  ];

  filteredNav: NavItem[] = [];

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    const role = this.auth.currentUser?.role;
    this.filteredNav = this.navItems.filter(n => !role || n.roles.includes(role));
  }
}
