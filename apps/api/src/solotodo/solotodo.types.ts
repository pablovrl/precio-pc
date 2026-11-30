export interface SoloTodoCurrencyPrice {
  currency_id: number;
  normal_price: string;
  offer_price: string;
}

export interface SoloTodoProductSpecs {
  type_name?: string | null;
  grouped_sockets?:
    | {
        sockets: { socket_unicode?: string | null }[];
      }[]
    | null;
  included_fan_count_value?: number | null;
  color_name?: string | null;
  illumination_name?: string | null;
  included_fan_count?: number | null;
  power_value?: number | null;
  size_name?: string | null;
  certification_name?: string | null;
  is_modular?: boolean | null;
  chipset_name?: string | null;
  chipset_northbridge_family_socket_unicode?: string | null;
  memory_slots_mtype_itype_type_name?: string | null;
  format_format_name?: string | null;
  ports?: { port_unicode?: string | null }[] | null;
  capacity_value?: number | null;
  bus_unicode?: string | null;
  size_value?: number | null;
  rpm_value?: number | null;
  ssd_type_bus_unicode?: string | null;
  ssd_type_format_name?: string | null;
  commercial_model?: string | null;
  line_name?: string | null;
  socket_unicode?: string | null;
  gpu_unicode?: string | null;
  memory_quantity_value?: number | null;
  bus_bus_bus_type_name?: string | null;
  bus_bus_bus_format_name?: string | null;
  capacity_total_capacity_value?: number | null;
  capacity_dimm_quantity_value?: number | null;
  bus_frequency_value?: number | null;
  part_number?: string | null;
}

export interface SoloTodoProduct {
  id: number;
  name: string;
  category_id: number;
  picture_url: string;
  brand?: { name: string };
  specs?: SoloTodoProductSpecs | null;
}

export interface SoloTodoProductEntry {
  product: SoloTodoProduct;
  metadata: {
    prices_per_currency: SoloTodoCurrencyPrice[];
  };
}

export interface SoloTodoSearchResult {
  product_entries: SoloTodoProductEntry[];
}

export interface SoloTodoSearchResponse {
  count: number;
  results: SoloTodoSearchResult[];
}
