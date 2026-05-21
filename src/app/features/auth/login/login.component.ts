import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  form: FormGroup;
  error = '';
  loading = false;
  showPassword = false;

  demoAccounts = [
    { label: 'Admin',       email: 'admin@fmcg.com',  password: 'Admin@123' },
    { label: 'Distributor', email: 'dist@fmcg.com',   password: 'Dist@123'  },
    { label: 'Salesman',    email: 'sales@fmcg.com',  password: 'Sales@123' },
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email:    ['sales@fmcg.com', [Validators.required, Validators.email]],
      password: ['Sales@123',       Validators.required],
    });
  }

  fillDemo(acc: { email: string; password: string }): void {
    this.form.patchValue(acc);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: ({ user }) => {
        if (user.role === 'admin') this.router.navigate(['/admin/dashboard']);
        else if (user.role === 'distributor') this.router.navigate(['/distributor/orders']);
        else this.router.navigate(['/salesman/today']);
      },
      error: () => { this.error = 'Invalid email or password'; this.loading = false; },
    });
  }
}
