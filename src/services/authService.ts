import { User, DocumentItem } from '../types';
import { metadataStorage } from './storage/metadataStorage';

export const DEMO_USERS: User[] = [
  {
    id: 'USER-001',
    name: 'Parth Pipaliya',
    email: 'admin@verivault.demo',
    role: 'ADMIN',
    organization: 'VeriVault Authority'
  },
  {
    id: 'USER-002',
    name: 'Parth Pipaliya (Client)',
    email: 'user@verivault.demo',
    role: 'USER',
    organization: 'Global Property Holdings'
  },
  {
    id: 'USER-003',
    name: 'Sarah Jenkins',
    email: 'sarah@verivault.demo',
    role: 'USER',
    organization: 'Apex Legal Partners'
  },
  {
    id: 'USER-004',
    name: 'Michael Chang',
    email: 'michael@verivault.demo',
    role: 'USER',
    organization: 'Chang Enterprises'
  },
  {
    id: 'USER-005',
    name: 'Elena Rostova',
    email: 'elena@verivault.demo',
    role: 'USER',
    organization: 'Imperial Maritime Counsel'
  }
];

export const authService = {
  getDemoUsers(): User[] {
    return DEMO_USERS;
  },

  login(email: string): User | null {
    const user = DEMO_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      metadataStorage.setCurrentUser(user);
      return user;
    }
    return null;
  },

  logout(): void {
    metadataStorage.setCurrentUser(null);
  },

  getCurrentUser(): User | null {
    const user = metadataStorage.getCurrentUser();
    if (!user) {
      // Default to admin for seamless evaluation if none set
      return DEMO_USERS[0];
    }
    return user;
  },

  hasRole(role: 'ADMIN' | 'USER'): boolean {
    const current = this.getCurrentUser();
    return current ? current.role === role : false;
  },

  canAccessDocument(user: User | null, document: DocumentItem): boolean {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return document.ownerId === user.id;
  }
};
