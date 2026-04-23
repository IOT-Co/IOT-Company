import {
  Axis3D,
  Database,
  Droplets,
  Gauge,
  MoveVertical,
  Ruler,
} from "lucide-react";
import type { ProductIconName } from "./types";

export const productIcons: Record<ProductIconName, typeof Droplets> = {
  droplets: Droplets,
  axis: Axis3D,
  tilt: MoveVertical,
  gauge: Gauge,
  ruler: Ruler,
  database: Database,
};
