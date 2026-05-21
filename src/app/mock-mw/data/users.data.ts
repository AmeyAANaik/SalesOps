import { User } from '../../core/models';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Rajesh Kumar', email: 'admin@fmcg.com', role: 'admin', phone: '9876543210' },
  { id: 'u2', name: 'Suresh Distributor', email: 'dist@fmcg.com', role: 'distributor', distributorId: 'd1', territory: 'Mumbai West', phone: '9876543211' },
  { id: 'u3', name: 'Amit Salesman', email: 'sales@fmcg.com', role: 'salesman', distributorId: 'd1', territory: 'Andheri', phone: '9876543212' },
  { id: 'u4', name: 'Priya Singh', email: 'sales2@fmcg.com', role: 'salesman', distributorId: 'd1', territory: 'Bandra', phone: '9876543213' },
];

export const MOCK_CREDENTIALS: Record<string, { password: string; userId: string }> = {
  'admin@fmcg.com':  { password: 'Admin@123', userId: 'u1' },
  'dist@fmcg.com':   { password: 'Dist@123',  userId: 'u2' },
  'sales@fmcg.com':  { password: 'Sales@123', userId: 'u3' },
  'sales2@fmcg.com': { password: 'Sales@123', userId: 'u4' },
};
