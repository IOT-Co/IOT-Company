/*
 * ============================================================
 *  TestoGauge IoT Firmware
 *  ESP32 + sensor → TestoGauge Dashboard (local or cloud)
 * ============================================================
 *
 *  Supported sensors (set SENSOR_TYPE below):
 *    BME280  — temperature, humidity, barometric pressure (I2C)
 *    DHT11   — temperature, humidity
 *    DHT22   — temperature, humidity (more accurate than DHT11)
 *    NONE    — simulated readings (demo / no hardware)
 *
 *  BME280 wiring (I2C):
 *    VCC → 3.3V  |  GND → GND  |  SDA → GPIO 21  |  SCL → GPIO 22
 *
 *  DHT11 / DHT22 wiring:
 *    VCC → 3.3V  |  GND → GND  |  DATA → GPIO 4 (change DHT_PIN below)
 *    Install "DHT sensor library" by Adafruit in Library Manager.
 *
 *  ENROLLMENT FLOW (recommended for new devices):
 *    1. Register device in the TestoGauge dashboard → copy enrollment token
 *    2. Paste DEVICE_SERIAL + ENROLLMENT_TOKEN below, leave DEVICE_API_KEY blank
 *    3. Flash firmware — device calls POST /api/iot/enroll/ on first boot
 *       and stores its permanent API key in ESP32 NVS automatically
 *    4. Done — no more manual key management
 *
 *  DIRECT KEY FLOW (for scripts / curl):
 *    Leave ENROLLMENT_TOKEN blank and paste the API key into DEVICE_API_KEY.
 *
 *  Cloud upgrade path (comments marked [CLOUD]):
 *    - Change http:// → https:// and use WiFiClientSecure
 *    - Point SERVER_IP to your production hostname
 * ============================================================
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <Preferences.h>          // ESP32 NVS — stores enrolled API key across reboots
#include <Wire.h>
#include <time.h>

// ─── SENSOR SELECTION ────────────────────────────────────────────────────────
// Uncomment exactly one:
#define SENSOR_TYPE_BME280
// #define SENSOR_TYPE_DHT11
// #define SENSOR_TYPE_DHT22
// #define SENSOR_TYPE_NONE       // simulated data

#ifdef SENSOR_TYPE_BME280
  #include <Adafruit_Sensor.h>
  #include <Adafruit_BME280.h>
  Adafruit_BME280 bme;
#endif

#if defined(SENSOR_TYPE_DHT11) || defined(SENSOR_TYPE_DHT22)
  #include <DHT.h>
  #define DHT_PIN 4
  #ifdef SENSOR_TYPE_DHT11
    DHT dht(DHT_PIN, DHT11);
  #else
    DHT dht(DHT_PIN, DHT22);
  #endif
#endif

// ─── CONFIG ──────────────────────────────────────────────────────────────────

const char* WIFI_SSID       = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD   = "YOUR_WIFI_PASSWORD";
const char* SERVER_IP       = "192.168.1.100";    // ← laptop/server LAN IP
const int   SERVER_PORT     = 8000;
const char* DEVICE_SERIAL   = "ESP32-01";

// Enrollment flow (recommended): paste token from dashboard device creation modal.
// Leave blank if you are using DEVICE_API_KEY directly.
const char* ENROLLMENT_TOKEN = "";                // e.g. "Xk9pRm4qZ2wT8nLs"

// Direct key flow (fallback): paste permanent API key here.
// Ignored when ENROLLMENT_TOKEN is set and enrollment succeeds.
const char* DEVICE_API_KEY  = "";                // e.g. "a6PnDkKXsFBSYh7Ok..."

// ─── TUNING ──────────────────────────────────────────────────────────────────

const int  SEND_INTERVAL_MS   = 5000;   // ms between readings
const int  HTTP_TIMEOUT_MS    = 6000;   // abort request if no response
const char* NTP_SERVER        = "pool.ntp.org";
const long  GMT_OFFSET        = 0;      // seconds (e.g. -18000 for EST)
const int   DST_OFFSET        = 0;

// ─── GLOBALS ─────────────────────────────────────────────────────────────────

Preferences prefs;
String      activeApiKey;           // resolved API key (from NVS, enrollment, or direct)
bool        sensorReady = false;
bool        ntpSynced   = false;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

String isoTimestamp() {
  struct tm t;
  if (ntpSynced && getLocalTime(&t)) {
    char buf[28];
    strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%SZ", &t);
    return String(buf);
  }
  // Server will override with its own timestamp — this is just a placeholder
  unsigned long s = millis() / 1000;
  char buf[20];
  snprintf(buf, sizeof(buf), "BOOT+%02lu:%02lu:%02lu", s / 3600, (s % 3600) / 60, s % 60);
  return String(buf);
}

String f2(float v) {
  char buf[16];
  dtostrf(v, 1, 2, buf);
  return String(buf);
}

// Extract a string value from JSON: {"key":"VALUE",...}
String jsonExtractString(const String& json, const String& key) {
  String needle = "\"" + key + "\":\"";
  int start = json.indexOf(needle);
  if (start < 0) return "";
  start += needle.length();
  int end = json.indexOf("\"", start);
  if (end < 0) return "";
  return json.substring(start, end);
}

// ─── WIFI ────────────────────────────────────────────────────────────────────

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.printf("\n[WiFi] Connecting to %s", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("[WiFi] Connected  IP: %s  RSSI: %d dBm\n",
                  WiFi.localIP().toString().c_str(), WiFi.RSSI());
    configTime(GMT_OFFSET, DST_OFFSET, NTP_SERVER);
    struct tm check;
    if (getLocalTime(&check, 3000)) {
      ntpSynced = true;
      Serial.println("[NTP]  Synced.");
    } else {
      Serial.println("[NTP]  No internet — using uptime timestamps.");
    }
  } else {
    Serial.println("[WiFi] Could not connect. Retrying next cycle.");
  }
}

// ─── ENROLLMENT ──────────────────────────────────────────────────────────────

/*
 * Call POST /api/iot/enroll/ with the one-time enrollment token.
 * On success: stores the returned api_key in NVS and sets activeApiKey.
 * Returns true on success.
 */
bool enrollDevice() {
  if (WiFi.status() != WL_CONNECTED) return false;

  String url = "http://" + String(SERVER_IP) + ":" + SERVER_PORT + "/api/iot/enroll/";
  String body = "{\"serial\":\"" + String(DEVICE_SERIAL) + "\","
                "\"enrollment_token\":\"" + String(ENROLLMENT_TOKEN) + "\"}";

  Serial.println("[Enroll] Calling enrollment endpoint...");
  Serial.printf("[Enroll] POST %s\n", url.c_str());

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(HTTP_TIMEOUT_MS);

  int code = http.POST(body);
  String resp = http.getString();
  http.end();

  if (code == 200) {
    String key = jsonExtractString(resp, "api_key");
    if (key.length() > 8) {
      activeApiKey = key;
      prefs.begin("tg", false);
      prefs.putString("api_key", key);
      prefs.end();
      Serial.println("[Enroll] SUCCESS — API key stored in NVS.");
      Serial.printf("[Enroll] Key: %s...%s\n",
                    key.substring(0, 4).c_str(),
                    key.substring(key.length() - 4).c_str());
      return true;
    }
  }

  Serial.printf("[Enroll] FAILED (HTTP %d): %s\n", code, resp.c_str());
  return false;
}

/*
 * Resolve the API key to use:
 *   1. Load from NVS (persisted from a previous enrollment)
 *   2. If ENROLLMENT_TOKEN is set → call enroll endpoint (first boot)
 *   3. Fall back to DEVICE_API_KEY constant
 */
void resolveApiKey() {
  // 1. Check NVS for a previously enrolled key
  prefs.begin("tg", true);  // read-only
  String stored = prefs.getString("api_key", "");
  prefs.end();

  if (stored.length() > 8) {
    activeApiKey = stored;
    Serial.println("[Key] Loaded API key from NVS (previously enrolled).");
    return;
  }

  // 2. Enroll using one-time token
  if (strlen(ENROLLMENT_TOKEN) > 0) {
    Serial.println("[Key] No stored key — attempting enrollment...");
    if (enrollDevice()) return;
    Serial.println("[Key] Enrollment failed. Will retry each loop until successful.");
    return;
  }

  // 3. Direct key from config
  if (strlen(DEVICE_API_KEY) > 0) {
    activeApiKey = String(DEVICE_API_KEY);
    Serial.println("[Key] Using DEVICE_API_KEY from config.");
    return;
  }

  Serial.println("[Key] WARNING: no API key configured! Set ENROLLMENT_TOKEN or DEVICE_API_KEY.");
}

// ─── INGEST ──────────────────────────────────────────────────────────────────

String buildPayload(float temp, float hum, float pres = -1.0f) {
  String j = "{";
  j += "\"device_serial\":\"" + String(DEVICE_SERIAL) + "\",";
  j += "\"timestamp\":\""     + isoTimestamp()          + "\",";
  j += "\"measurements\":{";
  j += "\"temperature\":"     + f2(temp) + ",";
  j += "\"humidity\":"        + f2(hum);
  if (pres > 0) j += ",\"barometric_pressure\":" + f2(pres);
  j += "},";
  j += "\"battery\":100,";
  j += "\"signal_strength\":" + String(WiFi.RSSI());
  j += "}";
  return j;
}

bool postData(const String& payload) {
  if (WiFi.status() != WL_CONNECTED) return false;
  if (activeApiKey.length() == 0) {
    Serial.println("[HTTP] No API key — skipping send.");
    return false;
  }

  // [CLOUD] Change to https:// and use WiFiClientSecure for production
  String url = "http://" + String(SERVER_IP) + ":" + SERVER_PORT + "/api/iot/ingest/";

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-Key", activeApiKey);
  http.setTimeout(HTTP_TIMEOUT_MS);

  int code = http.POST(payload);
  bool ok  = (code >= 200 && code < 300);

  if (ok) {
    Serial.printf("[HTTP] %d  data stored\n", code);
  } else if (code < 0) {
    Serial.printf("[HTTP] Connection error: %s\n", http.errorToString(code).c_str());
  } else {
    // Truncate long error bodies (avoids watchdog issues with HTML debug pages)
    String body = http.getString();
    if (body.length() > 200) body = body.substring(0, 200) + "...";
    Serial.printf("[HTTP] %d  %s\n", code, body.c_str());
    // Re-enroll if key was rejected (e.g. rotated on server)
    if (code == 401 && strlen(ENROLLMENT_TOKEN) > 0) {
      Serial.println("[HTTP] Key rejected — clearing NVS and re-enrolling next cycle.");
      prefs.begin("tg", false);
      prefs.remove("api_key");
      prefs.end();
      activeApiKey = "";
    }
  }

  http.end();
  return ok;
}

// ─── SETUP ───────────────────────────────────────────────────────────────────

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println();
  Serial.println("================================================");
  Serial.println("  TestoGauge Firmware  v2  (enrollment flow)");
  Serial.println("================================================");

#ifdef SENSOR_TYPE_BME280
  Wire.begin();
  if (bme.begin(0x76) || bme.begin(0x77)) {
    sensorReady = true;
    Serial.printf("[BME280] Ready  T=%.1f°C  H=%.1f%%  P=%.1fhPa\n",
                  bme.readTemperature(), bme.readHumidity(), bme.readPressure() / 100.0f);
  } else {
    Serial.println("[BME280] NOT found — check wiring (SDA→GPIO21, SCL→GPIO22).");
  }
#endif

#if defined(SENSOR_TYPE_DHT11) || defined(SENSOR_TYPE_DHT22)
  dht.begin();
  delay(2000);  // DHT needs 2 s to stabilise
  float t = dht.readTemperature();
  if (!isnan(t)) {
    sensorReady = true;
    Serial.printf("[DHT]   Ready  T=%.1f°C  H=%.1f%%\n", t, dht.readHumidity());
  } else {
    Serial.printf("[DHT]   NOT found on GPIO %d — check wiring.\n", DHT_PIN);
  }
#endif

#ifdef SENSOR_TYPE_NONE
  sensorReady = false;
  Serial.println("[Sensor] Simulation mode — no hardware sensor.");
#endif

  connectWiFi();
  resolveApiKey();

  Serial.printf("[Config] Server   : http://%s:%d\n", SERVER_IP, SERVER_PORT);
  Serial.printf("[Config] Device   : %s\n", DEVICE_SERIAL);
  Serial.printf("[Config] Interval : %d s\n", SEND_INTERVAL_MS / 1000);
  Serial.printf("[Config] Key set  : %s\n", activeApiKey.length() > 0 ? "yes" : "no (pending enrollment)");
  Serial.println("------------------------------------------------");
}

// ─── MAIN LOOP ───────────────────────────────────────────────────────────────

void loop() {
  connectWiFi();

  // Retry enrollment if key not yet resolved (token invalid, server unreachable, etc.)
  if (activeApiKey.length() == 0) {
    resolveApiKey();
    if (activeApiKey.length() == 0) {
      delay(SEND_INTERVAL_MS);
      return;
    }
  }

  float temperature = 0, humidity = 0, pressure = -1.0f;
  bool  readOk = false;

#ifdef SENSOR_TYPE_BME280
  if (sensorReady) {
    temperature = bme.readTemperature();
    humidity    = bme.readHumidity();
    pressure    = bme.readPressure() / 100.0f;
    readOk      = !isnan(temperature) && !isnan(humidity);
    if (!readOk) Serial.println("[BME280] Bad reading — skipping cycle.");
  }
#endif

#if defined(SENSOR_TYPE_DHT11) || defined(SENSOR_TYPE_DHT22)
  if (sensorReady) {
    temperature = dht.readTemperature();
    humidity    = dht.readHumidity();
    readOk      = !isnan(temperature) && !isnan(humidity);
    if (!readOk) Serial.println("[DHT] Bad reading — skipping cycle.");
  }
#endif

#ifdef SENSOR_TYPE_NONE
  // Simulated realistic drift
  static float sim_temp = 23.0f, sim_hum = 48.0f;
  sim_temp += random(-12, 13) * 0.04f;
  sim_temp  = constrain(sim_temp, 18.0f, 42.0f);
  sim_hum  += random(-8, 9) * 0.1f;
  sim_hum   = constrain(sim_hum, 20.0f, 90.0f);
  temperature = sim_temp;
  humidity    = sim_hum;
  pressure    = 1012.5f + random(-20, 21) * 0.05f;
  readOk      = true;
#endif

  if (!sensorReady && !readOk) {
    // No sensor configured and not in simulation mode — use sim anyway
    static float sim_t = 23.0f, sim_h = 48.0f;
    sim_t += random(-12, 13) * 0.04f; sim_t = constrain(sim_t, 18.0f, 42.0f);
    sim_h += random(-8, 9) * 0.1f;    sim_h = constrain(sim_h, 20.0f, 90.0f);
    temperature = sim_t; humidity = sim_h;
    readOk = true;
  }

  if (readOk) {
    Serial.printf("[Reading] T=%.2f°C  H=%.2f%%", temperature, humidity);
    if (pressure > 0) Serial.printf("  P=%.2fhPa", pressure);
    Serial.println();
    postData(buildPayload(temperature, humidity, pressure));
  }

  delay(SEND_INTERVAL_MS);
}
