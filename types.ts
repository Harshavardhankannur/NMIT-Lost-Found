
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum ItemStatus {
  LOST = 'LOST',
  FOUND = 'FOUND',
  RETURNED = 'RETURNED',
  PENDING = 'PENDING' // For admin approval
}

export enum Category {
  ELECTRONICS = 'Electronics',
  PETS = 'Pets',
  DOCUMENTS = 'Documents',
  CLOTHING = 'Clothing',
  ACCESSORIES = 'Accessories',
  OTHER = 'Other'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: Category;
  date: string;
  location: string;
  imageURL: string;
  status: ItemStatus;
  postedBy: string; // User ID
  postedByName: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isRead: boolean;
}

export interface Claim {
  id: string;
  itemId: string;
  claimantId: string;
  claimantName: string;
  answer1: string; // Specific identifiers/color/brand
  answer2: string; // Content details or secret code
  proofImage?: string; // Optional image proof
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  timestamp: number;
}

// Simple internal routing state
export type ViewState = 
  | 'HOME' 
  | 'LOGIN' 
  | 'REGISTER' 
  | 'USER_DASHBOARD' 
  | 'ADMIN_DASHBOARD' 
  | 'POST_LOST' 
  | 'POST_FOUND' 
  | 'ITEM_DETAILS' 
  | 'SEARCH'
  | 'PROFILE';
