from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from apps.tg.models import Asset, Device, Project


class AiSummaryGenerateSerializer(serializers.Serializer):
    scope = serializers.ChoiceField(
        choices=["project", "asset", "device", "weekly", "monthly", "date_range"]
    )
    project_id = serializers.IntegerField()
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    asset_id = serializers.IntegerField(required=False, allow_null=True)
    device_id = serializers.IntegerField(required=False, allow_null=True)
    persist = serializers.BooleanField(default=False)

    def validate(self, data):
        try:
            project = Project.objects.get(pk=data["project_id"])
        except Project.DoesNotExist as e:
            raise ValidationError({"project_id": "Invalid project."}) from e
        data["project"] = project

        asset = None
        if data.get("asset_id"):
            try:
                asset = Asset.objects.get(pk=data["asset_id"])
            except Asset.DoesNotExist as e:
                raise ValidationError({"asset_id": "Invalid asset."}) from e
            if asset.project_id != project.id:
                raise ValidationError({"asset_id": "Asset must belong to project."})
        data["asset"] = asset

        device = None
        if data.get("device_id"):
            try:
                device = Device.objects.select_related("project").get(pk=data["device_id"])
            except Device.DoesNotExist as e:
                raise ValidationError({"device_id": "Invalid device."}) from e
            if device.project_id != project.id:
                raise ValidationError({"device_id": "Device must belong to project."})
        data["device"] = device

        if data["end_date"] < data["start_date"]:
            raise ValidationError({"end_date": "Must be on or after start_date."})
        return data


class AiReportDraftSerializer(serializers.Serializer):
    project_id = serializers.IntegerField()
    date_from = serializers.DateTimeField(required=False, allow_null=True)
    date_to = serializers.DateTimeField(required=False, allow_null=True)
    asset_id = serializers.IntegerField(required=False, allow_null=True)
    device_id = serializers.IntegerField(required=False, allow_null=True)
    use_premium_model = serializers.BooleanField(default=False)

    def validate(self, data):
        try:
            project = Project.objects.get(pk=data["project_id"])
        except Project.DoesNotExist as e:
            raise ValidationError({"project_id": "Invalid project."}) from e
        data["project"] = project
        if data.get("asset_id"):
            try:
                a = Asset.objects.get(pk=data["asset_id"])
            except Asset.DoesNotExist as e:
                raise ValidationError({"asset_id": "Invalid asset."}) from e
            if a.project_id != project.id:
                raise ValidationError({"asset_id": "Asset must belong to project."})
        if data.get("device_id"):
            try:
                d = Device.objects.get(pk=data["device_id"])
            except Device.DoesNotExist as e:
                raise ValidationError({"device_id": "Invalid device."}) from e
            if d.project_id != project.id:
                raise ValidationError({"device_id": "Device must belong to project."})
        return data
