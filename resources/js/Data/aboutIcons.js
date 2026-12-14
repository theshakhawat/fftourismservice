import {
    Briefcase,
    Bus,
    Camera,
    Car,
    Compass,
    Headset,
    Heart,
    Hotel,
    Map,
    Mountain,
    Plane,
    ShieldCheck,
    Ship,
    Stamp,
    TreePalm,
    Users,
} from 'lucide-react';

/**
 * Icons an admin can pick for the "What we do" cards on the About page.
 * Keys must match UpdateAboutSettingsRequest::SERVICE_ICONS.
 */
export const aboutIcons = {
    map: { label: 'Map', icon: Map },
    plane: { label: 'Plane', icon: Plane },
    hotel: { label: 'Hotel', icon: Hotel },
    bus: { label: 'Bus', icon: Bus },
    car: { label: 'Car', icon: Car },
    passport: { label: 'Visa / passport', icon: Stamp },
    users: { label: 'Group', icon: Users },
    briefcase: { label: 'Business', icon: Briefcase },
    compass: { label: 'Compass', icon: Compass },
    camera: { label: 'Camera', icon: Camera },
    mountain: { label: 'Mountain', icon: Mountain },
    palmtree: { label: 'Beach', icon: TreePalm },
    ship: { label: 'Ship', icon: Ship },
    headset: { label: 'Support', icon: Headset },
    shield: { label: 'Safety', icon: ShieldCheck },
    heart: { label: 'Heart', icon: Heart },
};
