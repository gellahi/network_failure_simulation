// FILE: components/ProductCard.tsx
// Product card component with low stock indicator
// ASSIGNMENT REQUIREMENT: Card-like product items with roomy padding and subtle elevation

'use client';

import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

/**
 * ASSIGNMENT REQUIREMENT: ProductCard with low stock visual indicator when inventory < 5
 * ASSIGNMENT REQUIREMENT: Card-like items with roomy padding and subtle elevation
 */
export function ProductCard({ product }: ProductCardProps) {
  const isLowStock = product.inventory < 5;

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md border border-gray-200 p-5 transition-shadow duration-150">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{product.name}</h3>
          <p className="text-sm text-gray-500 uppercase tracking-wide">{product.category}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900">${product.price.toFixed(2)}</p>
        </div>
      </div>
      
      <p className="text-gray-700 text-base mb-4 leading-relaxed">{product.desc}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Stock:</span>
          {/* ASSIGNMENT REQUIREMENT: Low stock visual indicator */}
          <span 
            className={`text-sm font-semibold px-2 py-1 rounded ${
              isLowStock 
                ? 'bg-orange-100 text-orange-800 border border-orange-300' 
                : 'bg-green-100 text-green-800'
            }`}
          >
            {product.inventory} {isLowStock ? '⚠️ Low' : ''}
          </span>
        </div>
        <span className="text-xs text-gray-400 font-mono">ID: {product.id}</span>
      </div>
    </div>
  );
}
