import { useCallback } from 'react';
import { useSearchContext } from '../context/SearchProvider';
import type { PlatformSearchResult } from '../../../services/platform-search/service';
import { PlatformSearchService } from '../../../services/platform-search/service';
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
          dispatch({
            type: 'PATCH_PROGRESS',
            platformId,
            patch: { isSearching: false, isComplete: true, resultsCount: results.length }
          });
          dispatch({
            type: 'SET_RESULTS',
            results: sortResults([...(state.searchResults || []), ...results], filters.sortBy)
          });
        },
        true // 👉 OEM enhancement activado
      );

      dispatch({ type: 'SET_RESULTS', results: sortResults(allResults, filters.sortBy) });
    } catch (e) {
      console.error('Search failed:', e);

      // Caso especial: no se encontró OEM
      if (e instanceof Error && e.message === "NO_OEM_FOUND") {
        // volvemos al paso 1
        dispatch({ type: 'SET_STEP', step: 'PART_SELECTION' });

        // popup amigable
        dispatch({
          type: 'SET_ERROR',
          message: "אופס, לא מצאתי את החלק המדויק, נסה להיות יותר ספציפי."
        });
      } else {
        dispatch({ type: 'SET_RESULTS', results: [] });
      }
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
      // ... demás servicios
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
