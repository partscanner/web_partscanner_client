// Mock installation services data
// TODO: Replace with real backend API call in future versions

import { InstallationService } from '../../features/search-flow/context/searchTypes';
import { PlatformSearchResult } from '../platform-search/types';

const baseServices: Omit<InstallationService, 'id' | 'price'>[] = [
    {
        name: 'Alon Garage - Japanese Car Specialists',
        location: 'Tel Aviv',
        address: 'Herzl St 45, Tel Aviv',
        specialties: ['Toyota', 'Honda', 'Mazda', 'Nissan'],
        basePrice: 150,
        rating: 4.8,
        reviews: 127,
        verified: true,
        workingHours: 'Sun-Thu 8:00-17:00',
        warranty: '6 months on labor',
        estimatedTime: '1-2 hours',
        image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
        name: 'David Garage - Fast & Reliable Service',
        location: 'Ramat Gan',
        address: 'Bialik St 23, Ramat Gan',
        specialties: ['Volkswagen', 'Skoda', 'Seat'],
        basePrice: 120,
        rating: 4.6,
        reviews: 89,
        verified: true,
        workingHours: 'Sun-Thu 7:30-16:30',
        warranty: '3 months on labor',
        estimatedTime: '45 mins - 1.5 hours',
        image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
        name: 'Star Garage - Korean Car Specialists',
        location: 'Petach Tikva',
        address: 'Rothschild St 67, Petach Tikva',
        specialties: ['Hyundai', 'Kia', 'Daihatsu'],
        basePrice: 100,
        rating: 4.4,
        reviews: 156,
        verified: false,
        workingHours: 'Sun-Thu 8:00-17:00, Fri 8:00-13:00',
        warranty: '3 months on labor',
        estimatedTime: '1-2 hours',
        image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
        name: 'Premium Garage - European Cars',
        location: 'Herzliya',
        address: 'Sokolov St 12, Herzliya',
        specialties: ['BMW', 'Mercedes', 'Audi', 'Volkswagen'],
        basePrice: 200,
        rating: 4.9,
        reviews: 203,
        verified: true,
        workingHours: 'Sun-Thu 8:00-18:00',
        warranty: '12 months on labor',
        estimatedTime: '2-3 hours',
        image: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400'
    }
];

const getInstallationPrice = (basePrice: number, partTitle: string | null): number => {
    if (!partTitle) return basePrice;

    let multiplier = 1;
    const title = partTitle.toLowerCase();

    if (title.includes('brake') || title.includes('בלם')) multiplier = 1.5;
    else if (title.includes('filter') || title.includes('פילטר')) multiplier = 0.5;
    else if (title.includes('battery') || title.includes('מצבר')) multiplier = 0.3;
    else if (title.includes('oil') || title.includes('שמן')) multiplier = 0.8;
    else if (title.includes('tire') || title.includes('צמיג')) multiplier = 1.2;
    else if (title.includes('engine') || title.includes('מנוע')) multiplier = 2.0;

    return Math.round(basePrice * multiplier);
};

export function generateInstallationServices(
    part: PlatformSearchResult | null,
    vehicleInfo: any
): InstallationService[] {
    const partTitle = part?.title || '';

    return baseServices.map((service, index) => ({
        ...service,
        id: `service_${index}`,
        price: getInstallationPrice(service.basePrice, partTitle)
    }));
}

// Service to get installation services
export class InstallationService {
    static async getInstallationServices(
        part: PlatformSearchResult | null,
        vehicleInfo: any
    ): Promise<InstallationService[]> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        return generateInstallationServices(part, vehicleInfo);
    }
}
