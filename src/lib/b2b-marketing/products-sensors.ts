export type B2BProductFilter =
  | "all"
  | "geotechnical"
  | "structural"
  | "environmental"
  | "process";

export const B2B_SENSOR_FILTERS: { id: B2BProductFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "geotechnical", label: "Geotechnical" },
  { id: "structural", label: "Structural" },
  { id: "environmental", label: "Environmental" },
  { id: "process", label: "Process" },
] as const;

export type B2BProductItem = {
  name: string;
  desc: string;
  filter: B2BProductFilter | B2BProductFilter[];
};

export const B2B_GEOTECH_PRODUCTS: B2BProductItem[] = [
  { name: "Piezometers", desc: "Vibrating wire and digital pore pressure.", filter: "geotechnical" },
  { name: "Inclinometers", desc: "Borehole and traverse deformation.", filter: "geotechnical" },
  { name: "Tiltmeters", desc: "High-resolution structural tilt.", filter: ["structural", "geotechnical"] },
  { name: "Extensometers", desc: "Rock and soil displacement.", filter: "geotechnical" },
  { name: "Crack meters", desc: "Joint and surface opening.", filter: "structural" },
  { name: "Strain gauges", desc: "Embedment and surface strain.", filter: "structural" },
  { name: "Load cells", desc: "Anchors, struts, and piles.", filter: "structural" },
  { name: "Pressure cells", desc: "Earth and contact pressure.", filter: "geotechnical" },
  { name: "GPS / GNSS monitors", desc: "Surface displacement networks.", filter: ["structural", "environmental"] },
];

export const B2B_PROCESS_PRODUCTS: B2BProductItem[] = [
  { name: "Pressure", desc: "Transmitters, switches, and differential.", filter: "process" },
  { name: "Temperature", desc: "RTDs, thermocouples, and transmitters.", filter: "process" },
  { name: "Flow", desc: "Electromagnetic, ultrasonic, and differential.", filter: "process" },
  { name: "Level", desc: "Hydrostatic, radar, and guided wave.", filter: "process" },
  { name: "Liquid analysis", desc: "Conductivity, pH, and turbidity.", filter: ["process", "environmental"] },
  { name: "Humidity & vibration", desc: "Ambient and machine health.", filter: ["environmental", "structural"] },
];
