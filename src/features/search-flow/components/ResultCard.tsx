import React from 'react';
import { CheckCircle, MapPin, Shield, Truck, ExternalLink } from 'lucide-react';
import RatingStars from './RatingStars';
import type { PlatformSearchResult } from '../../../services/platform-search/service';
import { useSearchContext } from '../context/SearchProvider';


export default function ResultCard({ result }: { result: PlatformSearchResult }) {
  const { dispatch } = useSearchContext();

  return (
    <div className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all">
      {/* Imagen / Badges */}
      <div className="relative">
        <img src={result.image} alt={result.title} className="w-full h-48 object-cover" />
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm">
            {result.platform}
          </span>
        </div>
        {result.discount && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex px-2 py-1 rounded-full text-xs font-semibold bg-rose-500 text-white shadow-sm">
              -{result.discount}%
            </span>
          </div>
        )}
        {result.inStock && (
          <div className="absolute bottom-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-emerald-500 text-white shadow-sm">
              <CheckCircle className="w-3 h-3" /> במלאי
            </span>
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="p-5 space-y-3">
        <h3 className="text-base font-semibold text-gray-900 leading-snug line-clamp-2">{result.title}</h3>
        <p className="text-sm text-gray-600 line-clamp-2">{result.description}</p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">מק״ט: {result.partNumber}</span>
          <RatingStars value={Number(result.rating) || 0} />
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4" />
            {result.condition} • {result.warrantyMonths} חודשי אחריות
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Truck className="w-4 h-4" />
            {result.deliveryTime}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {result.location}
          </div>
        </div>

        <div className="flex items-end justify-between pt-2">
          <div>
            {result.originalPrice && (
              <span className="text-sm text-gray-400 line-through ml-2">₪{result.originalPrice}</span>
            )}
            <div className="text-2xl font-bold text-blue-600">₪{Math.round(result.price)}</div>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              result.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {result.availability}
          </span>
        </div>

        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-sm font-medium text-gray-700">ספק: {result.supplierName}</p>
          <p className="text-xs text-gray-600">טלפון: {result.supplierPhone}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => {
              dispatch({ type: 'SET_SELECTED_PART', part: result });
              dispatch({ type: 'SET_STEP', step: 'INSTALLATION' });
            }}
            className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-all"
          >
            חפש מוסכים להתקנה
          </button>

          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-1 bg-gray-100 text-gray-800 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all"
          >
            צפה באתר {result.platform}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
