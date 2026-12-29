// The only crop entries allowed in the system. Each entry's name equals its
// category — there are no child crops under a category.
export const CROP_CATEGORIES = [
    'Vegetables',
    'Fruits',
    'Rice & Paddy',
    'Pulses',
    'Spices',
    'Oilseeds',
    'Cereals & Grains',
    'Flowers',
    'Herbs',
    'Nuts',
    'Sugar Crops',
    'Other Crops',
];
export function isCropCategory(value) {
    return (typeof value === 'string' &&
        CROP_CATEGORIES.includes(value));
}
