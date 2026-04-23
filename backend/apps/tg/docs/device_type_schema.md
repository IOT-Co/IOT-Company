# Device type JSON contracts (v1)

`DeviceType` has a model field **`ingest_adapter`** (default `generic_http`: config-driven mapping).  
It also stores JSON for schema, visualization, and AI. All JSON blobs may include `"schema_version": 1`.  
Effective values for a **device** merge: **DeviceType → CompanyDeviceTypePolicy → Device.custom_config** (see `device_type_effective.py`).

### `ingest_adapter` (CharField on `DeviceType`)

Default ingest adapter slug for devices of this type. Built-in slugs include `generic_http`, `shelly`, `dragino`, `milesight`, `ttn` (see Django admin “Registered adapter slugs”). Adapter **`ttn`** applies the same LoRa envelope unwrap as `dragino` / `milesight`, then generic `vendor_keys` mapping.  
**Precedence:** `POST /api/iot/ingest/<vendor>/` path → merged `ingest_mapping.adapter` (`Device.metadata` wins over type schema) → `DeviceType.ingest_adapter` → `generic_http`.

## `measurement_schema`

Defines allowed measurements and optional ingest validation.

```json
{
  "schema_version": 1,
  "measurements": [
    {
      "key": "pressure",
      "label": "Pore pressure",
      "unit": "kPa",
      "type": "numeric",
      "required_for_ingest": false
    }
  ],
  "ingest_validation_mode": "off"
}
```

- `ingest_validation_mode`: `off` (default) | `warn` | `strict`. Unknown keys: ignored / logged / rejected with 400.
- **Legacy shape** `{ "pressure": { "unit": "kPa" } }` is still supported; code normalizes to v1.

### Optional `ingest_mapping` (vendor payloads)

Maps top-level JSON fields from gateways into canonical `measurements` before validation.  
Per-device overrides live in `Device.metadata.ingest_mapping` and merge over this block.

```json
{
  "schema_version": 1,
  "measurements": [...],
  "ingest_validation_mode": "off",
  "ingest_mapping": {
    "adapter": "shelly",
    "vendor_preset": "shelly_ht",
    "vendor_keys": { "tmp": "temperature", "hum": "humidity" },
    "vendor_payload_map": { "bat_v": "temperature" },
    "field_aliases": { "bat": "battery", "rssi": "signal_strength" }
  }
}
```

- `adapter`: optional override of `DeviceType.ingest_adapter` for this type (device `metadata.ingest_mapping.adapter` wins when set).
- `vendor_preset`: built-in map name (e.g. `shelly_ht` for `tmp`/`hum` → `temperature`/`humidity`).
- `vendor_keys`: explicit `incoming_key` → `measurement_key` (overrides preset for the same key).
- `vendor_payload_map`: **alias** for `vendor_keys` (same merge semantics); useful for admin UX / external docs.
- `field_map`: **alias** for `vendor_keys` (merged in the same order as `vendor_payload_map`); matches external “field map” terminology.
- `field_aliases`: map **top-level** vendor keys to canonical envelope fields `battery`, `signal_strength`, or `status` (not measurement keys). Values are coerced to integers/strings as appropriate.

### LoRa / LNS webhooks (`dragino` and `milesight` adapters)

Adapters **`dragino`** and **`milesight`** run an extra unwrap step before `vendor_keys` / `vendor_payload_map` are applied. Nested JSON dicts from common network servers are merged **onto the top level only for keys that are not already present** on the root object (explicit top-level fields win).

| Wrapper | JSON path |
| --- | --- |
| The Things Stack / TTN v3 | `uplink_message.decoded_payload` |
| ChirpStack-style integrations | `object` |
| Some forwarders | `payload_fields` |

You still define **`vendor_keys`** (or presets) for your application’s field names after unwrapping. Binary application payloads are not decoded here—configure the gateway to send decoded JSON or map via your own integration.

### Sample ingest payload (single source of truth)

Do **not** maintain a separate “sample_payload_schema” field. Connection docs and admin examples are generated from **`measurements[].key`** plus defaults (`sample_measurements_for_device` in `provisioning.py`): the canonical POST body is always `device_serial`, ISO `timestamp`, `measurements` (numeric keys from the schema), optional `battery`, `signal_strength`, `status`.

## `visualization_config`

Drives dashboard charts without hardcoded TS enums.

```json
{
  "schema_version": 1,
  "series": [
    {
      "measurement_key": "pressure",
      "chart": "area",
      "title": "Pressure / head",
      "y_axis_label": "kPa",
      "color_rgb": "96 165 250"
    }
  ]
}
```

- `chart`: `area` | `line` (extensible).

## `integration_capabilities` (on `DeviceType`)

Optional JSON to document which connection modes make sense for a type (UX / validation hints). Empty `{}` means all modes are allowed.

```json
{ "push": true, "poll": true, "bridge": true }
```

## `ai_config`

Anomaly and prediction behaviour for `telemetry_ai` / `device_ai_profile`.

```json
{
  "schema_version": 1,
  "measurement_keys": ["pressure", "temperature"],
  "forecast_horizons": ["24h", "7d"],
  "sensitivity": 1.0,
  "features": { "anomaly": true, "predictive": true },
  "per_key": {
    "pressure": {
      "z_threshold": 3.5,
      "min_points": 12,
      "anomaly_type": "unusual_pressure_pattern"
    }
  }
}
```

## `CompanyDeviceTypePolicy` (model)

Per **company** + **device_type**:

- `threshold_defaults` — JSON template for ops (documentation / future automation).
- `ai_overrides` — deep-merge over `DeviceType.ai_config`.
- `feature_flags` — e.g. `{ "ai_anomaly": true, "ai_predictive": false }`.

## `Device.custom_config`

Per-device deep-merge over merged type + policy for `ai` and `visualization` subtrees:

```json
{
  "ai": { "sensitivity": 1.2, "per_key": { "pressure": { "z_threshold": 4.0 } } },
  "visualization": { "series": [] }
}
```

`Device.metadata` remains free-form (firmware, site notes).
