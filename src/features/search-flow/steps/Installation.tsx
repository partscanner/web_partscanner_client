import React from 'react';
import { ArrowRight, Loader2, CheckCircle, MapPin, Phone, Star, Clock, Settings } from 'lucide-react';
import { useSearchContext } from '../context/SearchProvider';
import type { InstallationService } from '../context/searchTypes';
import type { PlatformSearchResult } from '../../../services/platformSearchService.ts';

function generateInstallationServices(part: PlatformSearchResult, vehicleInfo: any): InstallationService[] {
  const baseServices = [
    {
      name: 'מוסך אלון - מומחים לרכב יפני',
      location: 'תל אביב',
      address: 'רחוב הרצל 45, תל אביב',
      specialties: ['טויוטה', 'הונדה', 'מזדה', 'ניסאן'],
      basePrice: 150,
      rating: 4.8,
      reviews: 127,
      verified: true,
      workingHours: 'א׳-ה׳ 8:00-17:00',
      warranty: '6 חודשים על העבודה',
      estimatedTime: '1-2 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'מוסך דוד - שירות מהיר ואמין',
      location: 'רמת גן',
      address: 'רחוב ביאליק 23, רמת גן',
      specialties: ['פולקסווגן', 'סקודה', 'סיאט'],
      basePrice: 120,
      rating: 4.6,
      reviews: 89,
      verified: true,
      workingHours: 'א׳-ה׳ 7:30-16:30',
      warranty: '3 חודשים על העבודה',
      estimatedTime: '45 דקות - 1.5 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'מוסך הכוכב - מומחים לרכב קוריאני',
      location: 'פתח תקווה',
      address: 'רחוב רוטשילד 67, פתח תקווה',
      specialties: ['יונדאי', 'קיה', 'דייהטסו'],
      basePrice: 100,
      rating: 4.4,
      reviews: 156,
      verified: false,
      workingHours: 'א׳-ה׳ 8:00-17:00, ו׳ 8:00-13:00',
      warranty: '3 חודשים על העבודה',
      estimatedTime: '1-2 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'מוסך פרימיום - רכב אירופאי',
      location: 'הרצליה',
      address: 'רחוב סוקולוב 12, הרצליה',
      specialties: ['BMW', 'מרצדס', 'אאודי', 'פולקסווגן'],
      basePrice: 200,
      rating: 4.9,
      reviews: 203,
      verified: true,
      workingHours: 'א׳-ה׳ 8:00-18:00',
      warranty: '12 חודשים על העבודה',
      estimatedTime: '2-3 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'מוסך המשפחה - שירות אישי',
      location: 'חולון',
      address: 'רחוב וייצמן 34, חולון',
      specialties: ['כל סוגי הרכבים', 'שירות כללי'],
      basePrice: 80,
      rating: 4.3,
      reviews: 67,
      verified: false,
      workingHours: 'א׳-ה׳ 7:00-16:00',
      warranty: '3 חודשים על העבודה',
      estimatedTime: '1-2 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'מוסך טכנולוגיה - אבחון מתקדם',
      location: 'ראשון לציון',
      address: 'רחוב הנשיא 89, ראשון לציון',
      specialties: ['אבחון ממוחשב', 'רכב חדיש', 'היברידי'],
      basePrice: 180,
      rating: 4.7,
      reviews: 134,
      verified: true,
      workingHours: 'א׳-ה׳ 8:00-17:00',
      warranty: '6 חודשים על העבודה',
      estimatedTime: '1.5-2.5 שעות',
      image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    }
  ];

  const getInstallationPrice = (basePrice: number, partTitle: string): number => {
    let multiplier = 1;
    if (partTitle.includes('בלם') || partTitle.toLowerCase().includes('brake')) multiplier = 1.5;
    else if (partTitle.includes('פילטר') || partTitle.toLowerCase().includes('filter')) multiplier = 0.5;
    else if (partTitle.includes('מצבר') || partTitle.toLowerCase().includes('battery')) multiplier = 0.3;
    else if (partTitle.includes('שמן') || partTitle.toLowerCase().includes('oil')) multiplier = 0.8;
    return Math.round(basePrice * multiplier);
  };

  return baseServices.map((service, index) => ({
    id: `service-${index}`,
    ...service,
    price: getInstallationPrice(service.basePrice, part.title),
    phone: `03-${Math.floor(Math.random() * 9000000) + 1000000}`,
    distance: `${Math.floor(Math.random() * 15) + 1} ק״מ`,
  })) as InstallationService[];
}

export default function Installation() {
  const { state, dispatch } = useSearchContext();
  const { selectedPart, vehicleInfo, isLoading, installationServices } = state;

  const goBack = () => dispatch({ type: 'SET_STEP', step: 'RESULTS' });
  const resetSearch = () => dispatch({ type: 'RESET_FLOW' });

  React.useEffect(() => {
    const load = async () => {
      if (!selectedPart) return;
      dispatch({ type: 'SET_LOADING', value: true });
      try {
        await new Promise(r => setTimeout(r, 2000)); // simulación como en tu App
        const services = generateInstallationServices(selectedPart, vehicleInfo);
        dispatch({ type: 'SET_INSTALLATION_SERVICES', services });
      } finally {
        dispatch({ type: 'SET_LOADING', value: false });
      }
    };
    load();
  }, [selectedPart]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <button onClick={goBack} className="flex items-center text-gray-600 hover:text-gray-800 transition-colors">
          <ArrowRight className="w-5 h-5 ml-1" /> חזור לתוצאות
        </button>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">שירותי התקנה עבור {selectedPart?.title}</h1>
          {vehicleInfo && (
            <p className="text-lg text-gray-600">
              {vehicleInfo.manufacturer} {vehicleInfo.model} {vehicleInfo.sub_model ? `${vehicleInfo.sub_model} ` : ''}({vehicleInfo.year})
            </p>
          )}
        </div>
        <button onClick={resetSearch} className="text-gray-600 hover:text-gray-800 transition-colors">חיפוש חדש</button>
      </div>

      {selectedPart && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center space-x-4 space-x-reverse">
            <img src={selectedPart.image} alt={selectedPart.title} className="w-24 h-24 object-cover rounded-lg" />
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{selectedPart.title}</h3>
              <p className="text-gray-600 mb-2">{selectedPart.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-600">₪{Math.round(selectedPart.price)}</span>
                <span className="text-sm text-gray-500">מק״ט: {selectedPart.partNumber}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">מחפש מוסכים באזור...</h3>
          <p className="text-gray-600">זה יכול לקחת כמה שניות</p>
        </div>
      ) : installationServices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {installationServices.map((service) => (
            <div key={service.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
              <div className="relative mb-4">
                <img src={service.image} alt={service.name} className="w-full h-48 object-cover rounded-lg" />
                {service.verified && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                    <CheckCircle className="w-3 h-3 ml-1" /> מאומת
                  </div>
                )}
                <div className="absolute bottom-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">{service.distance}</div>
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-2">{service.name}</h3>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600 mr-1">{service.rating.toFixed(1)} ({service.reviews} ביקורות)</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 ml-1" /> {service.estimatedTime}
                </div>
              </div>

              <div className="mb-3">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <MapPin className="w-4 h-4 ml-1" /> {service.location}
                </div>
                <p className="text-xs text-gray-500">{service.address}</p>
              </div>

              <div className="mb-3">
                <p className="text-sm text-gray-600 mb-1">התמחויות:</p>
                <div className="flex flex-wrap gap-1">
                  {service.specialties.slice(0, 3).map((s, i) => (
                    <span key={i} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              </div>

              <div className="mb-3 text-sm text-gray-600">
                <p>שעות פעילות: {service.workingHours}</p>
                <p>אחריות: {service.warranty}</p>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-2xl font-bold text-green-600">₪{service.price}</span>
                  <span className="text-sm text-gray-500 mr-1">עלות התקנה</span>
                </div>
              </div>

              <div className="space-y-2">
                <button className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all">
                  <Phone className="inline-block w-5 h-5 ml-2" /> התקשר למוסך
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all">
                  <MapPin className="inline-block w-4 h-4 ml-1" /> הצג מיקום במפה
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Settings className="mx-auto w-16 h-16 text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">לא נמצאו מוסכים באזור</h3>
          <p className="text-gray-600 mb-4">נסה לחפש באזור אחר או צור קשר איתנו לעזרה</p>
          <button onClick={goBack} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            חזור לתוצאות
          </button>
        </div>
      )}
    </div>
  );
}
