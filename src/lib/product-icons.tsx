import {
  Database,
  Droplets,
  Gauge,
  Monitor,
  Signal,
  Thermometer,
  Wind,
  Wifi,
  Zap,
} from "lucide-react";
import type { ProductIconName } from "./types";

export const productIcons: Record<ProductIconName, typeof Droplets> = {
  thermometer: Thermometer,
  droplets: Droplets,
  wifi: Wifi,
  gauge: Gauge,
  monitor: Monitor,
  database: Database,
  wind: Wind,
  signal: Signal,
  zap: Zap,
};
