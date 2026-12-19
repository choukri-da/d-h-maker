export const PRODUCT_CATEGORIES = [
  'Home & Household',
  'Hotels & Restaurants',
  'Motorcycles & Bicycles',
  'Cars & Automotive',
  'Garden & Decoration',
  'Heating & Plumbing',
  'Refrigeration & Air Conditioning',
  'Cleaning & Laundry',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface SubcategoryMeta {
  name: string;
  image: string;
}

export interface CategoryMeta {
  name: string;
  slug?: string;
  image: string;
  subcategories: SubcategoryMeta[];
}

export const CATEGORY_TREE: CategoryMeta[] = [
  {
    name: 'Home & Household',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Home Organization', image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=400&q=80' },
      { name: 'Kitchen Accessories', image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&q=80' },
      { name: 'Bathroom Accessories', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80' },
      { name: 'Lighting & Electrical', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80' },
      { name: 'Furniture & Storage', image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Hotels & Restaurants',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Hotel Equipment', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80' },
      { name: 'Restaurant Furniture', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80' },
      { name: 'Coffee & Espresso Machines', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80' },
      { name: 'Commercial Kitchens', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Motorcycles & Bicycles',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Cruiser Motorcycles', image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80' },
      { name: 'Scooters', image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=400&q=80' },
      { name: 'Electric Bicycles', image: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=400&q=80' },
      { name: 'Mountain Bikes', image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Cars & Automotive',
    image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Car Care & Accessories', image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=400&q=80' },
      { name: 'Interior Accessories', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80' },
      { name: 'Exterior Accessories', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80' },
      { name: 'Tools & Maintenance', image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Garden & Decoration',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Outdoor Furniture', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=400&q=80' },
      { name: 'Planters & Pots', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80' },
      { name: 'Garden Lighting', image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80' },
      { name: 'Interior Decor', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Heating & Plumbing',
    image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Boilers & Water Heaters', image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=400&q=80' },
      { name: 'Showers & Faucets', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80' },
      { name: 'Pipes & Fittings', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80' },
      { name: 'Radiators', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Refrigeration & Air Conditioning',
    image: 'https://images.unsplash.com/photo-1631545806609-c2f4b8c3b3d6?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Split AC Units', image: 'https://images.unsplash.com/photo-1631545806609-c2f4b8c3b3d6?auto=format&fit=crop&w=400&q=80' },
      { name: 'Commercial Fridges', image: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=400&q=80' },
      { name: 'Cold Rooms', image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80' },
      { name: 'Ventilation Systems', image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=400&q=80' },
    ],
  },
  {
    name: 'Cleaning & Laundry',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=85',
    subcategories: [
      { name: 'Washing Machines', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80' },
      { name: 'Dryers', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80' },
      { name: 'Vacuum Cleaners', image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80' },
      { name: 'Cleaning Equipment', image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80' },
    ],
  },
];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  subcategory?: string | null;
  location?: string | null;
  stock_quantity: number;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
