import {
    BedDouble,
    Building2,
    Bus,
    Camera,
    Car,
    Compass,
    Headset,
    Heart,
    IdCard,
    Map,
    Mountain,
    Plane,
    ScrollText,
    Ship,
    ShieldCheck,
    Ticket,
    TrainFront,
    Umbrella,
    Users,
    UtensilsCrossed,
    Wallet,
} from "lucide-react";

/** Icons an admin can pick for a service card, keyed like Service::ICONS on the server. */
export const serviceIcons = {
    plane: { icon: Plane, label: "Flights" },
    hotel: { icon: BedDouble, label: "Hotel" },
    car: { icon: Car, label: "Car" },
    visa: { icon: IdCard, label: "Visa" },
    group: { icon: Users, label: "Group" },
    corporate: { icon: Building2, label: "Corporate" },
    passport: { icon: ScrollText, label: "Documents" },
    ticket: { icon: Ticket, label: "Tickets" },
    bus: { icon: Bus, label: "Bus" },
    ship: { icon: Ship, label: "Cruise" },
    train: { icon: TrainFront, label: "Train" },
    map: { icon: Map, label: "Map" },
    camera: { icon: Camera, label: "Sightseeing" },
    umbrella: { icon: Umbrella, label: "Beach" },
    mountain: { icon: Mountain, label: "Hills" },
    heart: { icon: Heart, label: "Honeymoon" },
    shield: { icon: ShieldCheck, label: "Insurance" },
    headset: { icon: Headset, label: "Support" },
    wallet: { icon: Wallet, label: "Money exchange" },
    utensils: { icon: UtensilsCrossed, label: "Food" },
};

export function serviceIcon(key) {
    return serviceIcons[key]?.icon ?? Compass;
}
