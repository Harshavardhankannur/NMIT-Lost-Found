
import { Item, ItemStatus, Category, User, UserRole, Claim } from '../types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Rahul (ISE 5th Sem)',
    email: 'rahul.ise@nmit.ac.in',
    role: UserRole.USER,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'a1',
    name: 'Admin (Security Office)',
    email: 'admin@nmit.ac.in',
    role: UserRole.ADMIN,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'u2',
    name: 'Priya (CSE 3rd Sem)',
    email: 'priya.cse@nmit.ac.in',
    role: UserRole.USER,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'u3',
    name: 'Vikram (Mech Dept)',
    email: 'vikram.mech@nmit.ac.in',
    role: UserRole.USER,
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80'
  }
];

export const MOCK_ITEMS: Item[] = [
  {
    id: 'i1',
    title: 'Scientific Calculator',
    description: 'Found a Casio fx-991EX Classwiz calculator left on a desk in the library 2nd floor.',
    category: Category.ELECTRONICS,
    date: '2023-10-25',
    location: 'Library 2nd Floor, NMIT',
    imageURL: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80',
    status: ItemStatus.FOUND,
    postedBy: 'u2',
    postedByName: 'Priya (CSE 3rd Sem)',
    createdAt: Date.now() - 10000000
  },

  {
    id: 'i2',
    title: 'NMIT ID Card',
    description: 'Found an ID card belonging to a 1st year ECE student near the Nescafe Canteen.',
    category: Category.DOCUMENTS,
    date: '2023-10-27',
    location: 'Nescafe Canteen',
    imageURL: 'https://images.unsplash.com/photo-1579180905003-50ea3993ff51?auto=format&fit=crop&w=600&q=80',
    status: ItemStatus.PENDING,
    postedBy: 'u3',
    postedByName: 'Vikram (Mech Dept)',
    createdAt: Date.now()
  },
  {
    id: 'i3',
    title: 'Black Water Bottle',
    description: 'Found a black metal water bottle with sticker in LHC Room 203.',
    category: Category.ACCESSORIES,
    date: '2023-10-28',
    location: 'LHC Room 203',
    imageURL: 'https://images.unsplash.com/photo-1559056199-641a0ac8b3f4?auto=format&fit=crop&w=600&q=80',
    status: ItemStatus.FOUND,
    postedBy: 'u1',
    postedByName: 'Rahul (ISE 5th Sem)',
    createdAt: Date.now() - 2000000
  }
];

export const MOCK_CLAIMS: Claim[] = [
  {
    id: 'c1',
    itemId: 'i1',
    claimantId: 'u1',
    claimantName: 'Rahul (ISE 5th Sem)',
    answer1: 'It has a small scratch on the back cover near the battery.',
    answer2: 'User secret: 1NT21IS001',
    status: 'PENDING',
    timestamp: Date.now()
  }
];
