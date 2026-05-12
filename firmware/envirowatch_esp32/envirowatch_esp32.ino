/*
 * EnviroWatch ESP32 Firmware
 * BME280 temperature/humidity/pressure sensor
 *
 * SETUP MODE  — first boot, no saved WiFi credentials
 *   Creates hotspot "EnviroWatch-Setup" / "12345678"
 *   Serves captive portal at 192.168.4.1
 *   User enters WiFi + optional name + location
 *   Saves to flash, reboots into normal mode
 *
 * NORMAL MODE — credentials exist
 *   Connects to WiFi and MQTT broker
 *   Publishes BME280 readings every 5 s
 *   Topic: envirowatch/{device_id}/data
 */

#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <ArduinoJson.h>
#include <time.h>
#include "portal.h"

// ── MQTT broker ─────────────────────────────────────────────────────────────
#define MQTT_HOST       "your-mqtt-broker.example.com"   // Change before flashing
#define MQTT_PORT       1883
#define MQTT_USER       ""
#define MQTT_PASS       ""

// ── AP credentials ───────────────────────────────────────────────────────────
#define AP_SSID         "EnviroWatch-Setup"
#define AP_PASS         "12345678"
#define AP_IP           "192.168.4.1"
#define DNS_PORT        53

// ── Timing ───────────────────────────────────────────────────────────────────
#define PUBLISH_INTERVAL_MS   5000
#define WIFI_TIMEOUT_MS       15000
#define MQTT_RECONNECT_MS     5000

// ── BME280 ───────────────────────────────────────────────────────────────────
Adafruit_BME280 bme;

// ── State ────────────────────────────────────────────────────────────────────
Preferences prefs;
WebServer   server(80);
DNSServer   dns;
WiFiClient  wifiClient;
PubSubClient mqtt(wifiClient);

bool setupMode   = false;
bool bmeFailed   = false;

String deviceId;
String wifiSSID;
String wifiPass;
String deviceName;
String deviceLocation;

unsigned long lastPublish = 0;
unsigned long lastMqttRetry = 0;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

String buildDeviceId() {
  uint64_t mac = ESP.getEfuseMac();
  char buf[16];
  snprintf(buf, sizeof(buf), "ENV-%06llX", mac & 0xFFFFFF);
  return String(buf);
}

String isoTimestamp() {
  struct tm t;
  if (!getLocalTime(&t)) return "1970-01-01T00:00:00Z";
  char buf[32];
  strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%SZ", &t);
  return String(buf);
}

void loadPrefs() {
  prefs.begin("envirowatch", true);
  wifiSSID       = prefs.getString("ssid", "");
  wifiPass       = prefs.getString("pass", "");
  deviceName     = prefs.getString("name", deviceId);
  deviceLocation = prefs.getString("loc",  "Kitchen");
  prefs.end();
}

void savePrefs(const String& ssid, const String& pass,
               const String& name, const String& loc) {
  prefs.begin("envirowatch", false);
  prefs.putString("ssid", ssid);
  prefs.putString("pass", pass);
  prefs.putString("name", name.length() ? name : deviceId);
  prefs.putString("loc",  loc.length()  ? loc  : "Kitchen");
  prefs.end();
}

// ─────────────────────────────────────────────────────────────────────────────
// Setup-mode web handlers
// ─────────────────────────────────────────────────────────────────────────────

void handleRoot() {
  // Scan networks for the dropdown (async scan started in setup)
  String networkOptions = "";
  int n = WiFi.scanComplete();
  if (n > 0) {
    for (int i = 0; i < n; i++) {
      String ssid = WiFi.SSID(i);
      ssid.replace("\"", "&quot;");
      networkOptions += "<option value=\"" + ssid + "\">" + ssid + "</option>\n";
    }
  }
  String html = PORTAL_HTML;
  html.replace("{{NETWORKS}}", networkOptions);
  html.replace("{{DEVICE_ID}}", deviceId);
  server.send(200, "text/html", html);
}

void handleSave() {
  String ssid = server.arg("ssid");
  String pass = server.arg("pass");
  String name = server.arg("name");
  String loc  = server.arg("loc");

  if (ssid.length() == 0) {
    server.send(400, "text/html", "<h2>Please enter a WiFi name.</h2><a href='/'>Go back</a>");
    return;
  }

  // Send success page immediately, then try connecting
  server.send(200, "text/html", PORTAL_CONNECTING);

  savePrefs(ssid, pass, name, loc);

  // Try connecting to verify credentials
  Serial.printf("[Setup] Testing WiFi: %s\n", ssid.c_str());
  WiFi.mode(WIFI_AP_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());

  unsigned long t = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t < WIFI_TIMEOUT_MS) {
    delay(200);
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("[Setup] WiFi OK — rebooting into normal mode");
    delay(1500);
    ESP.restart();
  } else {
    // Wrong password or SSID — clear saved creds, reboot back to setup
    Serial.println("[Setup] WiFi failed — clearing credentials");
    prefs.begin("envirowatch", false);
    prefs.remove("ssid");
    prefs.remove("pass");
    prefs.end();
    delay(500);
    ESP.restart();
  }
}

// Captive portal redirect for Android / iOS auto-detection
void handleCaptivePortal() { server.sendHeader("Location", "http://192.168.4.1/", true); server.send(302, "text/plain", ""); }

// ─────────────────────────────────────────────────────────────────────────────
// Normal-mode MQTT
// ─────────────────────────────────────────────────────────────────────────────

void connectMqtt() {
  if (mqtt.connected()) return;
  unsigned long now = millis();
  if (now - lastMqttRetry < MQTT_RECONNECT_MS) return;
  lastMqttRetry = now;

  Serial.printf("[MQTT] Connecting to %s:%d …\n", MQTT_HOST, MQTT_PORT);
  String clientId = "envirowatch-" + deviceId;
  bool ok = (strlen(MQTT_USER) > 0)
    ? mqtt.connect(clientId.c_str(), MQTT_USER, MQTT_PASS)
    : mqtt.connect(clientId.c_str());

  if (ok) {
    Serial.println("[MQTT] Connected");
  } else {
    Serial.printf("[MQTT] Failed rc=%d — retrying in %ds\n", mqtt.state(), MQTT_RECONNECT_MS / 1000);
  }
}

void publishReading() {
  float temp = bmeFailed ? NAN : bme.readTemperature();
  float hum  = bmeFailed ? NAN : bme.readHumidity();
  float pres = bmeFailed ? NAN : bme.readPressure() / 100.0F;

  StaticJsonDocument<256> doc;
  doc["device_id"]   = deviceId;
  doc["name"]        = deviceName;
  doc["location"]    = deviceLocation;
  doc["temperature"] = isnan(temp) ? JsonVariant() : JsonVariant(round(temp * 10) / 10.0);
  doc["humidity"]    = isnan(hum)  ? JsonVariant() : JsonVariant(round(hum  * 10) / 10.0);
  doc["pressure"]    = isnan(pres) ? JsonVariant() : JsonVariant(round(pres * 10) / 10.0);
  doc["timestamp"]   = isoTimestamp();

  char payload[256];
  serializeJson(doc, payload);

  String topic = "envirowatch/" + deviceId + "/data";
  if (mqtt.publish(topic.c_str(), payload, true)) {
    Serial.printf("[MQTT] Published → %s\n", payload);
  } else {
    Serial.println("[MQTT] Publish failed");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Setup
// ─────────────────────────────────────────────────────────────────────────────

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("\n[Boot] EnviroWatch ESP32 starting…");

  deviceId = buildDeviceId();
  Serial.printf("[Boot] Device ID: %s\n", deviceId.c_str());

  // BME280
  Wire.begin();
  if (!bme.begin(0x76) && !bme.begin(0x77)) {
    Serial.println("[BME] Sensor not found — readings will be null");
    bmeFailed = true;
  } else {
    bme.setSampling(Adafruit_BME280::MODE_NORMAL,
                    Adafruit_BME280::SAMPLING_X2,
                    Adafruit_BME280::SAMPLING_X16,
                    Adafruit_BME280::SAMPLING_X1,
                    Adafruit_BME280::FILTER_X16,
                    Adafruit_BME280::STANDBY_MS_0_5);
    Serial.println("[BME] Sensor ready");
  }

  loadPrefs();

  if (wifiSSID.length() == 0) {
    // ── SETUP MODE ──────────────────────────────────────────────────────────
    setupMode = true;
    Serial.println("[Mode] SETUP — starting hotspot");

    WiFi.mode(WIFI_AP);
    IPAddress apIP(192, 168, 4, 1);
    WiFi.softAPConfig(apIP, apIP, IPAddress(255, 255, 255, 0));
    WiFi.softAP(AP_SSID, AP_PASS);
    Serial.printf("[AP] SSID: %s  IP: %s\n", AP_SSID, AP_IP);

    // Start background WiFi scan for portal dropdown
    WiFi.scanNetworks(true);

    // DNS — redirect all domains to captive portal
    dns.start(DNS_PORT, "*", apIP);

    // Web routes
    server.on("/",               HTTP_GET,  handleRoot);
    server.on("/save",           HTTP_POST, handleSave);
    server.on("/generate_204",   HTTP_GET,  handleCaptivePortal);   // Android
    server.on("/hotspot-detect.html", HTTP_GET, handleCaptivePortal); // iOS
    server.on("/ncsi.txt",       HTTP_GET,  handleCaptivePortal);   // Windows
    server.onNotFound(handleCaptivePortal);
    server.begin();
    Serial.println("[Web] Portal ready at http://192.168.4.1");

  } else {
    // ── NORMAL MODE ─────────────────────────────────────────────────────────
    setupMode = false;
    Serial.printf("[Mode] NORMAL — connecting to %s\n", wifiSSID.c_str());

    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(wifiSSID.c_str(), wifiPass.c_str());

    unsigned long t = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - t < WIFI_TIMEOUT_MS) {
      delay(200);
      Serial.print(".");
    }
    Serial.println();

    if (WiFi.status() == WL_CONNECTED) {
      Serial.printf("[WiFi] Connected, IP: %s\n", WiFi.localIP().toString().c_str());
      configTime(0, 0, "pool.ntp.org");
    } else {
      Serial.println("[WiFi] Could not connect — rebooting to setup mode");
      prefs.begin("envirowatch", false);
      prefs.remove("ssid");
      prefs.end();
      delay(500);
      ESP.restart();
    }

    mqtt.setServer(MQTT_HOST, MQTT_PORT);
    mqtt.setKeepAlive(30);
    mqtt.setBufferSize(512);
    connectMqtt();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Loop
// ─────────────────────────────────────────────────────────────────────────────

void loop() {
  if (setupMode) {
    dns.processNextRequest();
    server.handleClient();
    return;
  }

  // Normal mode — maintain WiFi + MQTT, publish on interval
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WiFi] Reconnecting…");
    delay(1000);
    return;
  }

  connectMqtt();
  mqtt.loop();

  unsigned long now = millis();
  if (now - lastPublish >= PUBLISH_INTERVAL_MS) {
    lastPublish = now;
    if (mqtt.connected()) publishReading();
  }
}
