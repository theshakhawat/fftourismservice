import {
    Bike,
    Building2,
    Camera,
    Compass,
    Globe,
    Heart,
    Landmark,
    Mountain,
    Palmtree,
    Plane,
    Ship,
    Snowflake,
    Sun,
    Tent,
    Trees,
    Waves,
} from 'lucide-react';

/**
 * Icons an admin can give a tour type. Keys must match App\Models\TourType::ICONS.
 */
export const tourTypeIcons = {
    compass: { label: 'Compass', icon: Compass },
    palmtree: { label: 'Beach', icon: Palmtree },
    mountain: { label: 'Mountain', icon: Mountain },
    trees: { label: 'Forest', icon: Trees },
    globe: { label: 'World', icon: Globe },
    waves: { label: 'Sea', icon: Waves },
    tent: { label: 'Camping', icon: Tent },
    ship: { label: 'Cruise', icon: Ship },
    plane: { label: 'Flight', icon: Plane },
    landmark: { label: 'Heritage', icon: Landmark },
    camera: { label: 'Sightseeing', icon: Camera },
    heart: { label: 'Honeymoon', icon: Heart },
    sun: { label: 'Summer', icon: Sun },
    snowflake: { label: 'Winter', icon: Snowflake },
    bike: { label: 'Adventure', icon: Bike },
    building: { label: 'City', icon: Building2 },
};

/** The icon component for a tour type's icon key, falling back to a compass. */
export function tourTypeIcon(key) {
    return tourTypeIcons[key]?.icon ?? Compass;
}
