/**
 * MechanicGrid Component - Responsive grid of mechanic cards
 * 
 * Displays 8 mechanic cards in responsive grid layout.
 * UI-only component that passes through onContact callbacks.
 */

import type { MockMechanic } from './mock/mechanics';
import MechanicCard from './MechanicCard';

interface MechanicGridProps {
    /** List of mechanics to display */
    mechanics: MockMechanic[];
    /** Callback when any contact button is clicked */
    onContact: (mechanic: MockMechanic) => void;
}

export default function MechanicGrid({ mechanics, onContact }: MechanicGridProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {mechanics.map((mechanic) => (
                <MechanicCard
                    key={mechanic.id}
                    mechanic={mechanic}
                    onContact={onContact}
                />
            ))}
        </div>
    );
}
