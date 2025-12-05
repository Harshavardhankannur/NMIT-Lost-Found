import React, { useState } from 'react';
import { Item, ItemStatus } from '../types';
import { MapPin, Calendar, ArrowRight, AlertTriangle } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onViewDetails: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, onViewDetails }) => {
  const [imageError, setImageError] = useState(false);

  const statusColors = {
    [ItemStatus.LOST]: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    [ItemStatus.FOUND]: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    [ItemStatus.RETURNED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    [ItemStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  };

  // Fallback images based on category
  const getCategoryFallback = (category: string) => {
    const fallbacks: { [key: string]: string } = {
      'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      'Pets': 'https://images.unsplash.com/photo-1574158622282-71440be06917?auto=format&fit=crop&w=600&q=80',
      'Documents': 'https://images.unsplash.com/photo-1584622181563-430f63602d4b?auto=format&fit=crop&w=600&q=80',
      'Clothing': 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80',
      'Accessories': 'https://images.unsplash.com/photo-1457987261519-cd4628902d4a?auto=format&fit=crop&w=600&q=80',
      'Other': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
    };
    return fallbacks[category] || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80';
  };

  const imageSource = imageError ? getCategoryFallback(item.category) : item.imageURL;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 dark:border-slate-700 flex flex-col h-full">
      <div className="relative h-48 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        {imageError && (
          <div className="absolute inset-0 bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
            <div className="text-center">
              <AlertTriangle className="mx-auto text-gray-400 mb-1" size={24} />
              <p className="text-xs text-gray-500">Image not available</p>
            </div>
          </div>
        )}
        <img 
          src={imageSource}
          alt={item.title}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColors[item.status]}`}>
          {item.status}
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{item.title}</h3>
        </div>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 flex-grow">
          {item.description}
        </p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <MapPin size={14} className="mr-1" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <Calendar size={14} className="mr-1" />
            <span>{item.date}</span>
          </div>
        </div>

        <button 
          onClick={() => onViewDetails(item.id)}
          className="w-full mt-auto flex items-center justify-center space-x-2 bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <span>View Details</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default ItemCard;
