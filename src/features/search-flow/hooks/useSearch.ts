import { useCallback } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import type { PlatformSearchResult } from '../../../services/platformSearchService';
import { PlatformSearchService } from '../../../services/platformSearchService';
import type { InstallationService } from '../context/searchTypes';

export function useSearch() {
  const { state, dispatch } = useSearchContext();

  const sortResults = useCallback((results: PlatformSearchResult[], sortBy: string) => {
    return [...results].sort((a, b) => {
      switch (sortBy) {
        case 'price': return a.price - b.price;
        case 'rating': return b.rating - a.rating;
        case 'delivery': return a.inStock ? -1 : 1;
        case 'platform': return a.platform.localeCompare(b.platform);
        default: return 0;
      }
    });
  }, []);

  const searchAll = useCallback(async () => {
    const { selectedPlatforms, partQuery, vehicleInfo, filters } = state;
    if (!partQuery.trim()) return;

    dispatch({ type: 'SET_LOADING', value: true });
    dispatch({ type: 'SET_STEP', step: 'RESULTS' });
    dispatch({ type: 'SET_RESULTS', results: [] });

    // Init progress
    const initialProgress: Record<string, any> = {};
    selectedPlatforms.forEach(pid => {
      initialProgress[pid] = { isSearching: true, isComplete: false, resultsCount: 0 };
    });
    dispatch({ type: 'RESET_PROGRESS' });
    Object.entries(initialProgress).forEach(([platformId, entry]) => {
      dispatch({ type: 'PATCH_PROGRESS', platformId, patch: entry });
    });

    try {
      const allResults = await PlatformSearchService.searchAllPlatforms(
        selectedPlatforms,
        partQuery,
        vehicleInfo,
        (platformId, results) => {
          // progress
          dispatch({
            type: 'PATCH_PROGRESS',
            platformId,
            patch: { isSearching: false, isComplete: true, resultsCount: results.length }
          });
          // partial accumulate + sort
          dispatch({
            type: 'SET_RESULTS',
            results: sortResults([...(state.searchResults || []), ...results], filters.sortBy)
          });
        }
      );

      // final sort
      dispatch({ type: 'SET_RESULTS', results: sortResults(allResults, filters.sortBy) });
    } catch (e) {
      console.error('Search failed:', e);
      dispatch({ type: 'SET_RESULTS', results: [] });
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  }, [state, dispatch, sortResults]);

  const generateInstallationServices = useCallback((part: PlatformSearchResult, vehicleInfo: any): InstallationService[] => {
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

    return baseServices.map((s, i) => ({
      id: `service-${i}`,
      ...s,
      price: getInstallationPrice(s.basePrice, part.title),
      phone: `03-${Math.floor(Math.random() * 9000000) + 1000000}`,
      distance: `${Math.floor(Math.random() * 15) + 1} ק״מ`
    })) as InstallationService[];
  }, []);

  const findInstallers = useCallback(async () => {
    const { selectedPart, vehicleInfo } = state;
    if (!selectedPart) return;
    dispatch({ type: 'SET_STEP', step: 'INSTALLATION' });
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      await new Promise(r => setTimeout(r, 2000)); // simular API
      const services = generateInstallationServices(selectedPart, vehicleInfo);
      dispatch({ type: 'SET_INSTALLATION_SERVICES', services });
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  }, [state, dispatch, generateInstallationServices]);

  return { sortResults, searchAll, findInstallers };
}
