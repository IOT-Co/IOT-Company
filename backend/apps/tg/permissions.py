from rest_framework import permissions


class IsCompanyViewerReadOnly(permissions.BasePermission):
    """
    Viewer role: GET only. Other roles: full CRUD on company-scoped data.
    Always enforces that the requesting user belongs to the same company as the object.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return getattr(request.user, "role", None) != "viewer"

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        # Superusers can access everything
        if getattr(user, "is_superuser", False):
            return True
        user_company_id = getattr(user, "company_id", None)
        if not user_company_id:
            return False
        # Object may be directly company-owned or owned through a parent
        obj_company_id = _resolve_company_id(obj)
        return obj_company_id == user_company_id


class IsOwnerOrAdmin(permissions.BasePermission):
    """Billing / company admin operations."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        u = request.user
        return getattr(u, "role", None) == "owner" or bool(
            getattr(u, "is_superuser", False)
        )

    def has_object_permission(self, request, view, obj):
        user = request.user
        if getattr(user, "is_superuser", False):
            return True
        user_company_id = getattr(user, "company_id", None)
        if not user_company_id:
            return False
        return _resolve_company_id(obj) == user_company_id


class IsStaffOrSuperuser(permissions.BasePermission):
    """Django staff or superuser — internal provisioning / cross-tenant tools."""

    message = "Staff or superuser access required."

    def has_permission(self, request, view):
        u = request.user
        return bool(
            u
            and u.is_authenticated
            and (getattr(u, "is_superuser", False) or getattr(u, "is_staff", False))
        )


# ---------------------------------------------------------------------------
# Helper: resolve company_id from arbitrary model instance
# ---------------------------------------------------------------------------

def _resolve_company_id(obj) -> int | None:
    """
    Walk common FK paths to find the company_id for an object.
    Returns None if it cannot be determined (access will be denied).
    """
    # Direct company FK
    if hasattr(obj, "company_id") and obj.company_id is not None:
        return obj.company_id
    # Through project → company
    if hasattr(obj, "project_id") and obj.project_id is not None:
        try:
            return obj.project.company_id
        except Exception:
            pass
    # Through device → project → company
    if hasattr(obj, "device_id") and obj.device_id is not None:
        try:
            return obj.device.project.company_id
        except Exception:
            pass
    # Through asset → project → company
    if hasattr(obj, "asset_id") and obj.asset_id is not None:
        try:
            return obj.asset.project.company_id
        except Exception:
            pass
    # Through user → company
    if hasattr(obj, "user_id") and obj.user_id is not None:
        try:
            return obj.user.company_id
        except Exception:
            pass
    return None
