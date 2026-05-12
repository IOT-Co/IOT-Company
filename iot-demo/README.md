# TestoGauge — ESP32 BME280 Live Demo

Real ESP32 sensor data appearing inside the existing TestoGauge dashboard
over a local WiFi network. No cloud, no separate server.

```
ESP32 + BME280
    ↓  HTTP POST every 5 s
Django backend  (your laptop, port 8000)
    ↓  WebSocket broadcast
TestoGauge dashboard  (browser, port 3000)
```

---

## Hardware

| Part | Notes |
|---|---|
| ESP32 dev board | Any variant (DevKit v1, WROOM, S3…) |
| BME280 breakout | I2C address 0x76 or 0x77 — both tried automatically |
| Jumper wires | 4 wires |

**Wiring:**

```
BME280 VCC  →  ESP32 3.3V
BME280 GND  →  ESP32 GND
BME280 SDA  →  ESP32 GPIO 21
BME280 SCL  →  ESP32 GPIO 22
```

> **No hardware?** The firmware detects a missing BME280 and switches to
> simulated data automatically. The demo runs identically.

---

## Step 1 — Seed the demo database (one time)

```bash
cd backend

# Creates owner@testogauge.local / demo12345 and sample devices
python manage.py seed_demo

# Creates the ESP32 DeviceType, project, and device — prints the API key
python manage.py create_iot_demo
```

Copy the config block that `create_iot_demo` prints — you'll paste it into
the firmware in Step 3.

To reset the device and get a fresh API key:

```bash
python manage.py create_iot_demo --rotate-key
```

---

## Step 2 — Start the backend

```bash
# From the repo root or backend/
python manage.py runserver 0.0.0.0:8000
```

> `0.0.0.0` makes Django reachable from the ESP32 over WiFi.
> If you use `127.0.0.1:8000` instead, only your laptop browser can reach it.

---

## Step 3 — Find your laptop's local IP

| OS | Command |
|---|---|
| macOS | `ipconfig getifaddr en0` (WiFi) or `en1` |
| Linux | `hostname -I \| awk '{print $1}'` |
| Windows | `ipconfig` → look for "IPv4 Address" under your WiFi adapter |

The IP looks like `192.168.x.x` or `10.x.x.x`.

---

## Step 4 — Flash the ESP32

1. Open `firmware/esp32_bme280/esp32_bme280.ino` in Arduino IDE
2. Paste the config block from Step 1 at the top, replacing the placeholders
3. Set `SERVER_IP` to your laptop's local IP from Step 3
4. Select board: **ESP32 Dev Module** (Tools → Board → esp32)
5. Install libraries if not already present:
   - *Adafruit BME280 Library* (also installs *Adafruit Unified Sensor*)
6. Upload → open **Serial Monitor** at **115200 baud**

You should see:

```
[WiFi] Connected  IP: 192.168.1.42  RSSI: -61 dBm
[NTP]  Time synced.
[Reading] T=23.45°C  H=51.20%  P=1013.12hPa  ts=2026-05-05T14:22:10Z
[HTTP]  201 OK → data stored in dashboard
```

---

## Step 5 — Quick curl test (optional, from your laptop)

Replace `<KEY>` with the API key from Step 1:

```bash
curl -s -w "\n%{http_code}" -X POST \
  http://localhost:8000/api/iot/ingest/ \
  -H "Content-Type: application/json" \
  -H "X-Device-Key: <KEY>" \
  -d '{"device_serial":"ESP32-01","measurements":{"temperature":24.5,"humidity":51.0,"barometric_pressure":1013.2}}'
```

Expected response: `{"ok":true,...}` followed by `201`.

---

## Step 6 — Open the dashboard

```
http://localhost:3000/sign-in

Email   : owner@testogauge.local
Password: demo12345
```

Navigate to **Projects → Live BME280 Demo → Devices → ESP32-01**.

You will see:

- Live temperature, humidity, and barometric pressure readings
- Area charts updating every ~5 seconds via WebSocket
- **Yellow alert** if temperature exceeds 30 °C
- **Red alert** if temperature exceeds 35 °C
- Device status switching from `offline` → `online` on first reading

---

## Threshold rules (pre-configured)

| Measurement | Condition | Severity |
|---|---|---|
| temperature | > 30 °C | Warning |
| temperature | > 35 °C | Critical |
| humidity | < 15 %RH | Warning |

To add more, go to **Dashboard → Devices → ESP32-01 → Thresholds** or use
the Django admin at `http://localhost:8000/admin/`.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `[HTTP] Connection error` in Serial Monitor | Check `SERVER_IP` and that `python manage.py runserver 0.0.0.0:8000` is running |
| `[HTTP] Unexpected 401` | API key mismatch — re-run `create_iot_demo --rotate-key` and re-flash |
| `[HTTP] Unexpected 404` | Device serial not found — check `DEVICE_SERIAL = "ESP32-01"` |
| `[HTTP] Unexpected 403` | Device is `draft` or `retired` — re-run `create_iot_demo` |
| Dashboard shows no data | Confirm curl test returns 201, then hard-refresh the dashboard |
| BME280 not detected | Check wiring (SDA→21, SCL→22, VCC→3.3V); firmware uses simulated data as fallback |

---

## Cloud upgrade path

The firmware is designed so moving to production requires only changing two lines:

```cpp
// Local:
String url = "http://" + String(SERVER_IP) + ":" + SERVER_PORT + "/api/iot/ingest/";

// Production (add WiFiClientSecure and your domain):
String url = "https://app.testogauge.com/api/iot/ingest/";
```

Everything else — the JSON format, the `X-Device-Key` header, the 5-second
interval — stays identical. The server-side ingest pipeline already handles
both local HTTP and production HTTPS with the same code path.
