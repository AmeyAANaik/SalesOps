import { Outlet } from '../../core/models';

export const MOCK_OUTLETS: Outlet[] = [
  { id: 'out1', name: 'Ram General Store', ownerName: 'Ramesh Sharma', phone: '9812341001', address: 'Shop 5, Andheri Market', area: 'Andheri West', type: 'general_trade', beatId: 'b1', creditLimit: 20000, outstandingAmount: 5200, isActive: true, approvalStatus: 'approved' },
  { id: 'out2', name: 'Shyam Kirana', ownerName: 'Shyam Gupta', phone: '9812341002', address: '12 Veera Desai Rd', area: 'Andheri West', type: 'general_trade', beatId: 'b1', creditLimit: 15000, outstandingAmount: 0, isActive: true, approvalStatus: 'approved' },
  { id: 'out3', name: 'D-Mart Express', ownerName: 'D-Mart Manager', phone: '9812341003', address: 'Lokhandwala Complex', area: 'Andheri West', type: 'modern_trade', beatId: 'b2', creditLimit: 100000, outstandingAmount: 12500, isActive: true, approvalStatus: 'approved' },
  { id: 'out4', name: 'Patel Wholesale', ownerName: 'Kiran Patel', phone: '9812341004', address: 'APMC Market Block C', area: 'Vashi', type: 'wholesale', beatId: 'b2', creditLimit: 500000, outstandingAmount: 48000, isActive: true, approvalStatus: 'approved' },
  { id: 'out5', name: 'Hotel Sagar Deluxe', ownerName: 'Sagar Mehta', phone: '9812341005', address: '34 Linking Road', area: 'Bandra', type: 'hotel_restaurant', beatId: 'b3', creditLimit: 30000, outstandingAmount: 8700, isActive: true, approvalStatus: 'approved' },
  { id: 'out6', name: 'New Star Provision', ownerName: 'Sunil Joshi', phone: '9812341006', address: 'Juhu Scheme', area: 'Juhu', type: 'general_trade', beatId: 'b1', creditLimit: 10000, outstandingAmount: 2100, isActive: true, approvalStatus: 'approved' },
  { id: 'out7', name: 'Reliance Smart', ownerName: 'Store Manager', phone: '9812341007', address: 'Infiniti Mall, Andheri', area: 'Andheri East', type: 'modern_trade', beatId: 'b2', creditLimit: 200000, outstandingAmount: 0, isActive: true, approvalStatus: 'approved' },
  { id: 'out8', name: 'Kaveri Stores', ownerName: 'Kaveri Nair', phone: '9812341008', address: 'SVP Road, Borivali', area: 'Borivali', type: 'general_trade', beatId: 'b3', creditLimit: 12000, outstandingAmount: 3500, isActive: true, approvalStatus: 'approved' },
  { id: 'out9', name: 'Fresh Mart Outlet', ownerName: 'Dinesh Verma', phone: '9812341009', address: '7 Chembur Colony', area: 'Chembur', type: 'general_trade', beatId: 'b3', creditLimit: 8000, outstandingAmount: 0, isActive: true, approvalStatus: 'pending' },
];
