import { Compass, Globe, Mountain, Palmtree, Trees } from 'lucide-react';

/**
 * Icons for the tour types sent by the backend (App\Enums\TourType).
 */
export const tourTypeIcons = {
    '': Compass,
    beach: Palmtree,
    hill: Mountain,
    nature: Trees,
    international: Globe,
};
