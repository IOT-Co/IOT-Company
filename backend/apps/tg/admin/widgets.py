from django import forms


class LargeJSONWidget(forms.Textarea):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("attrs", {}).update(
            {"rows": 18, "cols": 100, "style": "font-family: monospace; font-size: 12px;"}
        )
        super().__init__(*args, **kwargs)
