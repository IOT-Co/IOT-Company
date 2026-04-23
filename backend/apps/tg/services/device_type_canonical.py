"""
Canonical v1 JSON for DeviceType fields — used by seed_demo and data migrations.
Keep slugs aligned with DeviceType.slug and frontend slugToCategory.
"""
from __future__ import annotations

from typing import Any


def _ms(keys: list[tuple[str, str, str]]) -> dict[str, Any]:
    """(key, label, unit) tuples -> measurement_schema v1."""
    return {
        "schema_version": 1,
        "measurements": [
            {
                "key": k,
                "label": lab,
                "unit": u,
                "type": "numeric",
                "required_for_ingest": False,
            }
            for k, lab, u in keys
        ],
        "ingest_validation_mode": "off",
    }


def _viz(series: list[dict[str, Any]]) -> dict[str, Any]:
    return {"schema_version": 1, "series": series}


def _ai(
    keys: list[str],
    horizons: list[str],
    per_key: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    return {
        "schema_version": 1,
        "measurement_keys": keys,
        "forecast_horizons": horizons,
        "sensitivity": 1.0,
        "features": {"anomaly": True, "predictive": True},
        "per_key": per_key,
    }


CANONICAL_BY_SLUG: dict[str, dict[str, Any]] = {
    "piezometer": {
        "measurement_schema": _ms(
            [
                ("pressure", "Pressure", "kPa"),
                ("temperature", "Temperature", "°C"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "pressure",
                    "chart": "area",
                    "title": "Pressure / head",
                    "y_axis_label": "kPa",
                    "color_rgb": "96 165 250",
                },
                {
                    "measurement_key": "temperature",
                    "chart": "area",
                    "title": "Temperature",
                    "y_axis_label": "°C",
                    "color_rgb": "125 211 252",
                },
            ]
        ),
        "ai_config": _ai(
            ["pressure", "temperature"],
            ["24h", "7d"],
            {
                "pressure": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "unusual_pressure_pattern",
                },
                "temperature": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "measurement_pattern_deviation",
                },
            },
        ),
    },
    "inclinometer": {
        "measurement_schema": _ms(
            [
                ("angle", "Angle", "degrees"),
                ("displacement", "Displacement", "mm"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "displacement",
                    "chart": "area",
                    "title": "Displacement",
                    "y_axis_label": "mm",
                    "color_rgb": "74 222 128",
                },
                {
                    "measurement_key": "angle",
                    "chart": "area",
                    "title": "Angle",
                    "y_axis_label": "degrees",
                    "color_rgb": "167 139 250",
                },
            ]
        ),
        "ai_config": _ai(
            ["displacement", "angle"],
            ["24h", "7d", "30d"],
            {
                "displacement": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "displacement_trend_deviation",
                },
                "angle": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "displacement_trend_deviation",
                },
            },
        ),
    },
    "tiltmeter": {
        "measurement_schema": _ms(
            [
                ("tilt_x", "Tilt X", "mrad"),
                ("tilt_y", "Tilt Y", "mrad"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "tilt_x",
                    "chart": "area",
                    "title": "Tilt X",
                    "y_axis_label": "mrad",
                    "color_rgb": "167 139 250",
                },
                {
                    "measurement_key": "tilt_y",
                    "chart": "area",
                    "title": "Tilt Y",
                    "y_axis_label": "mrad",
                    "color_rgb": "192 132 252",
                },
            ]
        ),
        "ai_config": _ai(
            ["tilt_x", "tilt_y"],
            ["24h", "7d"],
            {
                "tilt_x": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "tilt_trend_deviation",
                },
                "tilt_y": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "tilt_trend_deviation",
                },
            },
        ),
    },
    "strain_gauge": {
        "measurement_schema": _ms([("strain", "Strain", "µε")]),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "strain",
                    "chart": "area",
                    "title": "Strain",
                    "y_axis_label": "µε",
                    "color_rgb": "251 191 36",
                },
            ]
        ),
        "ai_config": _ai(
            ["strain"],
            ["7d", "30d"],
            {
                "strain": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "strain_trend_deviation",
                },
            },
        ),
    },
    "crack_meter": {
        "measurement_schema": _ms([("crack_width", "Crack width", "mm")]),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "crack_width",
                    "chart": "area",
                    "title": "Crack movement",
                    "y_axis_label": "mm",
                    "color_rgb": "248 150 150",
                },
            ]
        ),
        "ai_config": _ai(
            ["crack_width"],
            ["7d", "30d"],
            {
                "crack_width": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "rapid_crack_change",
                },
            },
        ),
    },
    "data_logger": {
        "measurement_schema": _ms([("channel_a", "Channel A", "mV")]),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "channel_a",
                    "chart": "area",
                    "title": "Channel activity",
                    "y_axis_label": "mV",
                    "color_rgb": "125 211 252",
                },
            ]
        ),
        "ai_config": _ai(
            ["channel_a"],
            ["24h"],
            {
                "channel_a": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "signal_stability_concern",
                },
            },
        ),
    },
    "temp_humidity_sensor": {
        "measurement_schema": {
            **_ms(
                [
                    ("temperature", "Temperature", "°C"),
                    ("humidity", "Humidity", "%RH"),
                ]
            ),
            "ingest_mapping": {"vendor_preset": "shelly_ht"},
        },
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "temperature",
                    "chart": "area",
                    "title": "Temperature",
                    "y_axis_label": "°C",
                    "color_rgb": "251 191 36",
                },
                {
                    "measurement_key": "humidity",
                    "chart": "area",
                    "title": "Humidity",
                    "y_axis_label": "%RH",
                    "color_rgb": "56 189 248",
                },
            ]
        ),
        "ai_config": _ai(
            ["temperature", "humidity"],
            ["24h", "7d"],
            {
                "temperature": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "measurement_pattern_deviation",
                },
                "humidity": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "measurement_pattern_deviation",
                },
            },
        ),
    },
    "accelerometer": {
        "measurement_schema": _ms(
            [
                ("acceleration_x", "Acceleration X", "m/s²"),
                ("acceleration_y", "Acceleration Y", "m/s²"),
                ("acceleration_z", "Acceleration Z", "m/s²"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "acceleration_x",
                    "chart": "line",
                    "title": "Acceleration X",
                    "y_axis_label": "m/s²",
                    "color_rgb": "248 150 150",
                },
                {
                    "measurement_key": "acceleration_y",
                    "chart": "line",
                    "title": "Acceleration Y",
                    "y_axis_label": "m/s²",
                    "color_rgb": "251 191 36",
                },
                {
                    "measurement_key": "acceleration_z",
                    "chart": "line",
                    "title": "Acceleration Z",
                    "y_axis_label": "m/s²",
                    "color_rgb": "125 211 252",
                },
            ]
        ),
        "ai_config": _ai(
            ["acceleration_x", "acceleration_y", "acceleration_z"],
            ["24h", "7d"],
            {
                "acceleration_x": {
                    "z_threshold": 4.0,
                    "min_points": 20,
                    "anomaly_type": "vibration_anomaly",
                },
                "acceleration_y": {
                    "z_threshold": 4.0,
                    "min_points": 20,
                    "anomaly_type": "vibration_anomaly",
                },
                "acceleration_z": {
                    "z_threshold": 4.0,
                    "min_points": 20,
                    "anomaly_type": "vibration_anomaly",
                },
            },
        ),
    },
    "weather_station": {
        "measurement_schema": _ms(
            [
                ("temperature", "Temperature", "°C"),
                ("humidity", "Humidity", "%RH"),
                ("wind_speed", "Wind Speed", "m/s"),
                ("barometric_pressure", "Barometric Pressure", "hPa"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "wind_speed",
                    "chart": "area",
                    "title": "Wind Speed",
                    "y_axis_label": "m/s",
                    "color_rgb": "74 222 128",
                },
                {
                    "measurement_key": "barometric_pressure",
                    "chart": "area",
                    "title": "Barometric Pressure",
                    "y_axis_label": "hPa",
                    "color_rgb": "96 165 250",
                },
                {
                    "measurement_key": "temperature",
                    "chart": "area",
                    "title": "Temperature",
                    "y_axis_label": "°C",
                    "color_rgb": "251 191 36",
                },
                {
                    "measurement_key": "humidity",
                    "chart": "area",
                    "title": "Humidity",
                    "y_axis_label": "%RH",
                    "color_rgb": "125 211 252",
                },
            ]
        ),
        "ai_config": _ai(
            ["wind_speed", "barometric_pressure", "temperature"],
            ["24h", "7d"],
            {
                "wind_speed": {
                    "z_threshold": 3.0,
                    "min_points": 12,
                    "anomaly_type": "environmental_event_detected",
                },
                "barometric_pressure": {
                    "z_threshold": 3.0,
                    "min_points": 12,
                    "anomaly_type": "environmental_event_detected",
                },
                "temperature": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "measurement_pattern_deviation",
                },
            },
        ),
    },
    "multi_sensor_node": {
        "measurement_schema": _ms(
            [
                ("tilt_x", "Tilt X", "°"),
                ("tilt_y", "Tilt Y", "°"),
                ("temperature", "Temperature", "°C"),
                ("humidity", "Humidity", "%RH"),
                ("pressure", "Pressure", "kPa"),
            ]
        ),
        "visualization_config": _viz(
            [
                {
                    "measurement_key": "tilt_x",
                    "chart": "line",
                    "title": "Tilt X",
                    "y_axis_label": "°",
                    "color_rgb": "167 139 250",
                },
                {
                    "measurement_key": "tilt_y",
                    "chart": "line",
                    "title": "Tilt Y",
                    "y_axis_label": "°",
                    "color_rgb": "52 211 153",
                },
                {
                    "measurement_key": "pressure",
                    "chart": "area",
                    "title": "Pressure",
                    "y_axis_label": "kPa",
                    "color_rgb": "96 165 250",
                },
            ]
        ),
        "ai_config": _ai(
            ["tilt_x", "tilt_y", "pressure", "temperature"],
            ["24h", "7d"],
            {
                "tilt_x": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "tilt_pattern_change",
                },
                "tilt_y": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "tilt_pattern_change",
                },
                "pressure": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "unusual_pressure_pattern",
                },
                "temperature": {
                    "z_threshold": 3.5,
                    "min_points": 12,
                    "anomaly_type": "measurement_pattern_deviation",
                },
            },
        ),
    },
}


def canonical_for_slug(slug: str) -> dict[str, Any]:
    """Return merged dict with keys measurement_schema, visualization_config, ai_config."""
    base = CANONICAL_BY_SLUG.get(slug)
    if not base:
        return {
            "measurement_schema": {"schema_version": 1, "measurements": [], "ingest_validation_mode": "off"},
            "visualization_config": {"schema_version": 1, "series": []},
            "ai_config": {
                "schema_version": 1,
                "measurement_keys": [],
                "forecast_horizons": ["24h"],
                "sensitivity": 1.0,
                "features": {"anomaly": True, "predictive": True},
                "per_key": {},
            },
        }
    return {
        "measurement_schema": base["measurement_schema"],
        "visualization_config": base["visualization_config"],
        "ai_config": base["ai_config"],
    }
