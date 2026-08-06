export type Category =
  | "CPU"
  | "GPU"
  | "RAM"
  | "Motherboard"
  | "Storage"
  | "PSU"
  | "Case"
  | "Cooler"
  | "Monitor"
  | "Peripheral"
  | "Other";

export interface Component {
  id: number;
  name: string;
  category: Category;
  brand: string;
  price: number;
  stock: number;
  description: string;
}

export interface Sale {
  id: number;
  componentId: number;
  componentName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  date: string;
}
