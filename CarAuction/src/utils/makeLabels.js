
export const MAKE_LABELS = {
    // cars
    toyota: 'Toyota',
    nissan: 'Nissan',
    honda: 'Honda',
    mercedes: 'Mercedes-Benz',
    bmw: 'BMW',
    land_rover: 'Land Rover',
    lexus: 'Lexus',
    mitsubishi: 'Mitsubishi',
    hyundai: 'Hyundai',
    kia: 'Kia',
    audi: 'Audi',
    ford: 'Ford',
    chevrolet: 'Chevrolet',
    porsche: 'Porsche',
    volkswagen: 'Volkswagen',
    gmc: 'GMC',
    jeep: 'Jeep',
    mazda: 'Mazda',
    tesla: 'Tesla',
    ferrari: 'Ferrari',
    lamborghini: 'Lamborghini',
    bentley: 'Bentley',
    other: 'Other',
    // motorcycles
    harley_davidson: 'Harley-Davidson',
    ducati: 'Ducati',
    yamaha: 'Yamaha',
    kawasaki: 'Kawasaki',
    suzuki: 'Suzuki',
    ktm: 'KTM',
    triumph: 'Triumph',
    royal_enfield: 'Royal Enfield',
};

export const makeLabel = (code) => {
    if (!code) return '';
    const key = String(code).toLowerCase().trim();
    if (MAKE_LABELS[key]) return MAKE_LABELS[key];
    return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};