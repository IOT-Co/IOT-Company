# TestoGauge — Platform Reference

## What is TestoGauge?

TestoGauge is a **precision monitoring and data intelligence platform** built for structural engineers, infrastructure operators, and project teams who need real-time visibility into critical asset health. It provides advanced instrumentation and data workflows to reveal movement, pressure, strain, and crack response in geotechnical, structural, and infrastructure assets — so risk is visible early and performance is understood over the full life of the asset.

**Core positioning:** "Engineering intelligence for teams who own structural safety."

**Tech stack**

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router, TypeScript) |
| Auth | NextAuth v5 with Django JWT backend |
| Backend | Django 5 + Django REST Framework |
| Real-time | Django Channels (WebSockets) + Redis |
| Task queue | Celery + Celery Beat (Redis broker) |
| Database | PostgreSQL |
| AI | OpenAI GPT-4o (optional, for summaries / advisor) |
| Billing | Stripe |
| Deployment | Docker Compose / Gunicorn + Daphne (ASGI) |

---

## Platform Features

The dashboard is organized into three sidebar sections — Monitor, Insights, and Workspace.

---

### Monitor

#### Overview Dashboard

The main command center. Shows the company's live state at a glance.

- Modular widget grid — alert cards, device attention summary, live sensor charts, activity feed, geo map
- Live project selector — switch between monitoring programs without reloading
- Anomaly and prediction badges across devices
- Role-based widget visibility
- Customizable layout (widget order and show/hide) — persisted per user
- AI monitoring section (anomalies, trend summaries, predictions)

#### Projects

A monitoring program corresponds to a physical site or contract.

- Project list with health state (healthy / warning / degraded), asset count, device count, last update, and operational status (active / on\_hold / completed / archived)
- Per-project health is aggregated from its assets and devices
- Create new project from dashboard
- Per-project detail page with AI analysis section

#### Assets

Infrastructure objects within a project — buildings, bridges, retaining walls, tunnels, slopes.

- Asset fleet view with type labels, geo-coordinates, location descriptions
- Health and anomaly badge per asset
- Asset detail page (devices assigned, readings overview)
- Create asset dialog with geo-coordinate input
- Device assignment within assets

#### Devices

Individual sensors and gateways deployed in the field.

- Fleet view with live status (online / offline / warning / critical), battery %, signal strength, connection mode
- Onboarding state machine: `draft → registered → credentials_issued → awaiting_first_data → active → offline → retired`
- Device detail page:
  - Serial, model, vendor, connection mode, project link
  - Live telemetry charts (per-measurement, time-range presets)
  - Connection instructions (ingest URL, sample payload, curl example)
  - API key display and one-click rotation
  - Device health panel (reasons, last seen, battery, signal, poll failure count)
  - Recent readings link
  - **Remote Command Panel** (new — see ThingsBoard features below)
- Connection modes: **push** (device HTTP POSTs), **poll** (platform fetches on schedule), **bridge** (edge gateway)
- Filtering by status, project, device type

#### Alerts

Unified alert centre across all projects, assets, and devices.

- Alert list with:
  - Severity filters: critical / warning / info
  - Workflow status: new / acknowledged / resolved
  - Source filters: threshold / anomaly / predictive / device\_health
  - Project and device filters
  - Deduplication grouping toggle
- Alert detail slide-over:
  - Full context — device, measurement key, actual vs threshold values
  - AI-generated explanation (OpenAI, optional)
  - Assign to team member
  - Workflow actions — acknowledge, resolve
  - **Threaded comments** (new — see ThingsBoard features below)
- Alert sources:
  - **Threshold** — measurement crossed a configured rule
  - **Anomaly** — statistical deviation detected by AI pipeline
  - **Predictive** — trend analysis projects a future breach
  - **Device health** — offline, battery critical, signal lost

---

### Insights

#### AI Advisor

Streaming chat assistant with full project context injected into every message.

- Real-time streaming responses (Server-Sent Events)
- Context sources: projects, assets, devices, device types, recent alerts
- Capabilities:
  - Sensor recommendations with confidence levels
  - System architecture analysis
  - Bill of materials (BOM) generation
  - Cost estimation
  - Monitoring decision support
  - Clarification question handling
- Structured side panel for outputs (tables, lists)
- Context source tracking
- Audit log of all queries (`AssistantQueryLog`)

#### Data Explorer

Interactive sensor chart viewer with export.

- Device and measurement key selection
- Time range presets: 1h, 24h, 7d, 30d
- Chart types driven by device type visualization config (area, line, bar, gauge)
- CSV download
- Table view toggle
- Anomaly event markers overlaid on chart
- AI insight panel per device
- **Aggregation controls** (new — see ThingsBoard features below): bucket raw readings into avg / min / max / sum / count over 1h / 6h / 1d / 1w

#### Thresholds

Alert rule configuration — define when a measurement should trigger an alert.

- Rule fields: measurement key, operator (gt / gte / lt / lte / eq), threshold value, severity, deduplication window
- Scoping: company-wide, project-level, device-level, device-type-level
- Active / inactive toggle per rule
- List view sorted by severity
- Form validation with measurement key autocomplete from device type schema

#### Activity Log

Immutable audit trail of all platform actions.

- Columns: timestamp, user, action type, entity type, entity ID, metadata
- Action types: `device_created`, `key_generated`, `key_rotated`, `first_telemetry`, `alert.comment_added`, `threshold_created`, `member_invited`, etc.
- Sorted by recency
- Used for compliance and incident review

#### Notes

Free-form monitoring notes tied to projects or assets.

- Create, edit, delete notes
- Scope per project or per asset
- Author and timestamp
- Searchable list view

#### Reports

Async report generation and delivery.

- **Report catalog** — list of generated PDFs with status (pending / ready / failed) and download links
- **Scheduled reports** — recurring jobs (daily / weekly / monthly) with recipient email list
- **Export jobs** — on-demand CSV and Excel exports with date range and device filters
- Report types: monitoring summary, alert digest, telemetry export
- PDF rendering with ReportLab; optional AI-drafted narrative sections (GPT-4o)
- Multi-sheet Excel export: Summary, Readings, Alerts tabs
- Celery async job queue — non-blocking generation
- Email delivery of completed reports

---

### Workspace

#### Billing

Subscription and usage overview.

- Current plan name and label
- Usage metrics against plan limits: projects used, devices used, seats used
- Monthly charge and setup fee breakdown
- Invoice history (Stripe)
- Customer Portal link (Stripe-hosted — update card, download receipts)
- Owners see live API-sourced counts; other roles see plan labels only

#### Team

User management and invitations.

- Member list: email, name, role badge
- Role hierarchy: owner > engineer > project\_manager > consultant > viewer
- Invite new members (owner only): email + role → sends invitation email with token link
- Role assignment per member
- Acceptance flow via email token

#### Device Types

Sensor and gateway class definitions that drive how data is ingested, validated, and displayed.

- Catalog of all device types (piezometer, inclinometer, tiltmeter, strain\_gauge, crack\_meter, data\_logger, accelerometer, weather\_station, plus vendor-specific slugs)
- Per device type:
  - Measurement schema (measurement keys, units, validation ranges)
  - Units config (display labels and units per measurement)
  - Visualization config (chart types, axis labels, color, series definitions)
  - AI config (anomaly detection params, forecast horizon, per-key settings)
  - Default threshold hints
  - Ingest adapter (data normalisation: `generic_http`, `shelly_ht`, `dragino`, `milesight`, etc.)
  - Integration capabilities (which connection modes are allowed)

#### Settings

- **Account profile** — name, email, company, role, user ID
- **Dashboard preferences** — widget visibility and drag-and-drop reordering (new — see ThingsBoard features below)
- **Report preferences** — default project, recipient email
- **Outgoing Webhooks** — create/update/delete HTTP endpoints with event-type filtering, optional HMAC-SHA256 signing, delivery log with status codes and response bodies
- **Notification Channels** (new) — Slack, MS Teams, email, SMS routing with per-channel severity and source-type filters
- **Data Retention Policies** (new, owner only) — company-wide and per-device-type TTL rules, automatic nightly cleanup

#### Support

Help and contact information page.

---

### Staff-Only: Internal Provisioning

- Device registration wizard: company / project / asset selection, device type, serial number, API key generation
- Device connect page: connection instructions, API key display (once), key rotation, test telemetry button
- Provisioning history view per device

---

## ThingsBoard-Inspired Features Added

Six features ported from [ThingsBoard](https://github.com/thingsboard/thingsboard) into TestoGauge.

---

### 1. Alert Comments / Thread

Threaded collaboration on each alert — operators annotate, escalate notes, or hand off context without leaving the platform.

**Backend**

| Layer | File | Detail |
|---|---|---|
| Model | `backend/apps/tg/models.py` | `AlertComment(SoftDeleteModel)` — `alert FK`, `author FK (null)`, `body TextField`, timestamps |
| Serializer | `backend/apps/tg/serializers.py` | `AlertCommentSerializer` with `author_email` (read-only); `comment_count` annotation on `AlertSerializer` |
| ViewSet | `backend/apps/tg/views.py` | `comments` action on `AlertViewSet` (GET / POST); `AlertCommentViewSet` with soft-delete; viewers blocked from POST |
| Migration | `backend/apps/tg/migrations/0018_thingsboard_features.py` | Creates `tg_alertcomment` table |
| URLs | `backend/apps/tg/urls.py` | Router: `alert-comments/`; action: `alerts/{id}/comments/` |

**Endpoints**
```
GET    /api/alerts/{id}/comments/    # list thread
POST   /api/alerts/{id}/comments/    { body, alert }
DELETE /api/alert-comments/{id}/     # soft-delete (non-viewers)
```

**Frontend**

| File | Detail |
|---|---|
| `src/app/dashboard/alerts/PlatformAlertsClient.tsx` | Comment thread inside the alert slide-over — loads on open, textarea + Post button for non-viewers, author email + timestamp per comment |
| `src/lib/iot/types.ts` | `AlertComment` interface |

---

### 2. Multi-Channel Notification Channels

Route alert fires to Slack, MS Teams, email, or SMS with per-channel severity and source-type filters.

**Backend**

| Layer | File | Detail |
|---|---|---|
| Model | `backend/apps/tg/models.py` | `NotificationChannel` — `company FK`, `name`, `channel_type (slack/msteams/email/sms)`, `webhook_url`, `filters JSONField`, `is_active` |
| Serializer | `backend/apps/tg/serializers.py` | `NotificationChannelSerializer` |
| ViewSet | `backend/apps/tg/views.py` | `NotificationChannelViewSet` — owner-only writes |
| Service | `backend/apps/tg/services/notification_channels.py` | `fire_alert_to_channels(alert)` — Slack Block Kit + Teams MessageCard via `requests.post`; applies `min_severity` and `source_types` filters |
| Hook | `backend/apps/tg/services/threshold_engine.py` | Calls `fire_alert_to_channels` after every alert fire |
| Migration | `backend/apps/tg/migrations/0018_thingsboard_features.py` | Creates `tg_notificationchannel` table |
| URLs | `backend/apps/tg/urls.py` | Router: `notification-channels/` |

**Endpoints**
```
GET    /api/notification-channels/
POST   /api/notification-channels/     { name, channel_type, webhook_url, filters, is_active }
PATCH  /api/notification-channels/{id}/
DELETE /api/notification-channels/{id}/
```

**Filter JSON shape**
```json
{ "min_severity": "warning", "source_types": ["threshold", "anomaly"] }
```

**Frontend**

| File | Detail |
|---|---|
| `src/app/dashboard/settings/NotificationChannelsClient.tsx` | CRUD table — type badge, min severity column, create modal with channel type + severity filter + webhook URL |
| `src/app/dashboard/settings/page.tsx` | `#notification-channels` section |
| `src/lib/iot/types.ts` | `NotificationChannel` interface |

---

### 3. Aggregation Controls in Data Explorer

Bucket raw telemetry into min / max / avg / sum / count over configurable time intervals and render as a chart series.

**Backend**

| Layer | File | Detail |
|---|---|---|
| View | `backend/apps/tg/views.py` | `readings_aggregate` — params: `device`, `measurement_key`, `date_from`, `date_to`, `bucket (1h/6h/1d/1w)`, `agg (avg/min/max/sum/count)`; uses `TruncHour`/`TruncDate`/`TruncWeek` + `KeyTextTransform` + `Cast(FloatField())`; 6h buckets post-processed in Python |
| URLs | `backend/apps/tg/urls.py` | `readings/aggregate/` |

**Endpoint**
```
GET /api/readings/aggregate/?device=1&measurement_key=temperature
    &date_from=2026-01-01&date_to=2026-04-18&bucket=1d&agg=avg
```
**Response**
```json
[{ "bucket_start": "2026-04-17T00:00:00Z", "value": 23.4 }, ...]
```

**Frontend**

| File | Detail |
|---|---|
| `src/app/dashboard/data/DataExplorerClient.tsx` | Raw / Aggregated toggle; agg function select (avg/min/max/sum/count); bucket size select (1h/6h/1d/1w); fetches aggregate endpoint and passes to chart |
| `src/components/dashboard/LiveSensorChart.tsx` | `externalPoints` prop — when set, renders aggregated series instead of live socket data |
| `src/lib/iot/types.ts` | `AggregatedPoint` interface |

---

### 4. Drag-and-Drop Dashboard Builder

Reorder and show/hide dashboard widgets via drag-and-drop using `@dnd-kit`.

**Backend** — no changes; layout persisted client-side (localStorage + optional Django prefs endpoint).

**Packages added**

```
@dnd-kit/core    ^6.3.1
@dnd-kit/sortable ^10.0.0
@dnd-kit/utilities ^3.2.2
```

**Frontend**

| File | Detail |
|---|---|
| `src/app/dashboard/settings/DashboardPreferences.tsx` | `DndContext` + `SortableContext` + `DragOverlay`; `SortableWidgetItem` sub-component with `useSortable` grip handle; `handleDragStart`/`handleDragEnd` with `arrayMove`; floating ghost card overlay during drag |
| `package.json` | dnd-kit packages added |

**UX behaviour**
- Grip handle (`⠿`) on each widget row — drag to reorder
- Floating ghost card follows cursor showing the widget label (via `DragOverlay`)
- Visibility toggle (show/hide) is independent of reorder
- Save persists new order; Reset restores defaults

---

### 5. Data Retention / TTL Policies

Per-company and per-device-type automatic deletion of old telemetry, enforced nightly by Celery.

**Backend**

| Layer | File | Detail |
|---|---|---|
| Model | `backend/apps/tg/models.py` | `DataRetentionPolicy` — `company FK`, `device_type FK (null = all types)`, `retention_days`, `is_active`, `created_by FK`; `unique_together = [["company", "device_type"]]` |
| Serializer | `backend/apps/tg/serializers.py` | `DataRetentionPolicySerializer` with `device_type_name` |
| ViewSet | `backend/apps/tg/views.py` | `DataRetentionPolicyViewSet` — owner-only create/delete |
| Service | `backend/apps/tg/services/data_retention.py` | `enforce_retention_for_company(company_id)` — device-type policy takes precedence over company default; calls `.delete()` per cutoff |
| Task | `backend/apps/tg/tasks.py` | `enforce_data_retention_task()` — iterates all companies with active policies |
| Celery beat | `backend/config/celery.py` | `enforce-data-retention` — daily at 02:00 |
| Migration | `backend/apps/tg/migrations/0018_thingsboard_features.py` | Creates table + `unique_together` + `telreading_created_at_idx` on `TelemetryReading` |
| URLs | `backend/apps/tg/urls.py` | Router: `retention-policies/` |

**Endpoints**
```
GET    /api/retention-policies/
POST   /api/retention-policies/    { device_type (optional), retention_days }
DELETE /api/retention-policies/{id}/    # owner only
```

**Policy precedence**
```
device-type-specific policy  >  company-wide default
```

**Frontend**

| File | Detail |
|---|---|
| `src/app/dashboard/settings/RetentionPolicyClient.tsx` | Owner-only section — create form (device type optional, days 7–3650), table shows scope + days, delete |
| `src/app/dashboard/settings/page.tsx` | `#data-retention` section gated by `role === "owner"` |
| `src/lib/iot/types.ts` | `DataRetentionPolicy` interface |

---

### 6. Remote Device Control (RPC)

Send named commands to devices via WebSocket push or HTTP polling queue. Devices acknowledge and post results back.

**Backend**

| Layer | File | Detail |
|---|---|---|
| Model | `backend/apps/tg/models.py` | `DeviceCommand` — `device FK`, `issued_by FK`, `method CharField(64)`, `params JSONField`, `status`, `result`, `error_message`, `expires_at`; composite index on `["device","status","-created_at"]` |
| Serializer | `backend/apps/tg/serializers.py` | `DeviceCommandSerializer` with `issued_by_email` + `device_serial` |
| ViewSet | `backend/apps/tg/views.py` | `DeviceCommandViewSet` — viewers and consultants blocked; `device_poll_commands` view (device-key auth); `device_command_result` view |
| Service | `backend/apps/tg/services/device_commands.py` | `issue_command()` — creates row + attempts WebSocket push via Django Channels `group_send`; `complete_command()`; `expire_stale_commands()` |
| Consumer | `backend/apps/tg/consumers.py` | `DeviceCommandConsumer(AsyncJsonWebsocketConsumer)` — device authenticates with `?key=<raw_api_key>`, joins `device_commands_{id}` group, handles ack/result frames |
| Task | `backend/apps/tg/tasks.py` | `expire_device_commands_task()` — bulk-sets past-`expires_at` rows to `timed_out` |
| Celery beat | `backend/config/celery.py` | `expire-device-commands` — every 5 minutes |
| Routing | `backend/apps/tg/routing.py` | `ws/device/<int:device_id>/commands/` |
| Migration | `backend/apps/tg/migrations/0018_thingsboard_features.py` | Creates `tg_devicecommand` table + composite index |
| URLs | `backend/apps/tg/urls.py` | Router: `device-commands/`; paths: `iot/commands/poll/`, `iot/commands/result/` |

**Endpoints**
```
# User-facing
GET  /api/device-commands/?device={id}&ordering=-created_at
POST /api/device-commands/    { device, method, params }

# Device-facing (X-Device-Key header auth)
GET  /api/iot/commands/poll/?device={id}     # device polls for pending commands
POST /api/iot/commands/result/               { command_id, result?, error? }

# WebSocket (device)
ws://.../ws/device/{id}/commands/?key={raw_api_key}
```

**Command lifecycle**
```
pending → sent (WS push or first poll) → acknowledged → completed
                                                       → failed
                                       → timed_out (Celery after TTL)
```

**Preset command methods**

| Method | Purpose |
|---|---|
| `restart` | Reboot the device firmware |
| `ping` | Confirm device responsiveness |
| `get_status` | Request current state snapshot |
| `set_interval` | Change telemetry reporting interval (params: `{ interval_seconds }`) |
| `factory_reset` | Restore factory defaults |
| `custom` | Arbitrary method name defined at send time |

**Frontend**

| File | Detail |
|---|---|
| `src/components/dashboard/DeviceCommandPanel.tsx` | Send-command form (preset method select + JSON params textarea); command history table (method, inline params, color-coded status badge, issued by, sent at); auto-polls every 10s while active commands exist |
| `src/app/dashboard/devices/[id]/DeviceDetailClient.tsx` | Mounts `<DeviceCommandPanel>` above "Recent readings" — hidden for viewer and consultant roles |
| `src/lib/iot/types.ts` | `DeviceCommand` interface |

**Status badge colours**

| Status | Colour |
|---|---|
| pending | Amber |
| sent | Blue |
| acknowledged | Blue (stronger) |
| completed | Green |
| failed | Red |
| timed\_out | Gray |

---

## Database Migration

All six features share a single migration:

```
backend/apps/tg/migrations/0018_thingsboard_features.py
```

Tables created:
- `tg_alertcomment`
- `tg_notificationchannel`
- `tg_devicecommand` + `devcmd_dev_status_idx`
- `tg_dataretentionpolicy` + `unique_together(company, device_type)`

Index added to existing table:
- `telreading_created_at_idx` on `TelemetryReading.created_at` (required by retention delete queries)

**Run it:**
```bash
cd backend && python manage.py migrate tg 0018
```

---

## Celery Task Schedule

| Task | Cron | Purpose |
|---|---|---|
| `enforce_data_retention_task` | Daily at 02:00 | Delete telemetry older than active TTL policies |
| `expire_device_commands_task` | Every 5 minutes | Mark commands past `expires_at` as `timed_out` |

Existing tasks (unchanged):

| Task | Cron | Purpose |
|---|---|---|
| `generate_scheduled_reports_task` | Hourly | Trigger pending scheduled report jobs |
| `check_device_health_task` | Every 10 minutes | Evaluate offline / battery / signal alerts |
| `run_anomaly_detection_task` | Every 15 minutes | Statistical anomaly scan per active device |
| `run_predictive_insights_task` | Every 30 minutes | Trend-based at-risk projections |

---

## Role Permissions Summary

| Feature | owner | engineer | project_manager | consultant | viewer |
|---|---|---|---|---|---|
| View alerts | ✅ | ✅ | ✅ | ✅ | ✅ |
| Post alert comment | ✅ | ✅ | ✅ | ✅ | ❌ |
| Manage notification channels | ✅ | ✅ | ❌ | ❌ | ❌ |
| View data aggregations | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage retention policies | ✅ | ❌ | ❌ | ❌ | ❌ |
| Send device commands | ✅ | ✅ | ✅ | ❌ | ❌ |
| Reorder dashboard widgets | ✅ | ✅ | ✅ | ✅ | ✅ |
| Rotate device API key | ✅ | ✅ | ✅ | ❌ | ❌ |
| Invite team members | ✅ | ❌ | ❌ | ❌ | ❌ |
