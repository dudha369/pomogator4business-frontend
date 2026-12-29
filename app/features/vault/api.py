"""Ключи приватного режима и выдача запечатанных записей владельцу."""

import base64
import time

from fastapi import APIRouter, Depends, Query, Response
from pydantic import BaseModel, Field

from app.features.archive.models import ArchiveLog
from app.features.archive.scope import ArchiveScope, archive_scope
from app.features.vault import private
from app.features.vault.models import UserKey
from app.platform.api.deps import require_user
from app.platform.api.errors import ApiErrorCode, api_error

router = APIRouter(prefix="/privacy")


class PrivacyKeyIn(BaseModel):
    public_key: str = Field(max_length=64)
    wrapped_private: str = Field(min_length=1, max_length=4000)
    wrapped_recovery: str = Field(min_length=1, max_length=4000)
    enabled: bool = True
    reset: bool = False  # новая пара: прежние запечатанные записи не прочитать


class PrivacyKeyOut(BaseModel):
    key_id: int
    public_key: str
    wrapped_private: str
    wrapped_recovery: str
    enabled: bool


class PrivacyOut(BaseModel):
    key: PrivacyKeyOut | None


class SealedEntryOut(BaseModel):
    log_id: int
    key_id: int
    data: str  # base64


async def _state(owner_id: int) -> PrivacyOut:
    row = await UserKey.filter(owner_id=owner_id).first()
    if row is None:
        return PrivacyOut(key=None)
    return PrivacyOut(
        key=PrivacyKeyOut(**{f: getattr(row, f) for f in PrivacyKeyOut.model_fields})
    )


@router.get("", response_model=PrivacyOut)
async def get_privacy(user: dict = Depends(require_user)):
    return await _state(user["id"])


@router.put("", response_model=PrivacyOut)
async def put_privacy(payload: PrivacyKeyIn, user: dict = Depends(require_user)):
    # веб-сеанс не должен подменять ключ или пароль
    if user.get("web"):
        raise api_error(403, ApiErrorCode.not_allowed)
    try:
        private.public_key(payload.public_key)
    except ValueError:
        raise api_error(422, ApiErrorCode.validation_error) from None
    row = await UserKey.filter(owner_id=user["id"]).first()
    values = payload.model_dump(exclude={"reset"})
    if row is None:
        await UserKey.create(
            owner_id=user["id"], key_id=1, created_at=int(time.time()), **values
        )
    else:
        changed = row.public_key != payload.public_key
        if changed and not payload.reset:
            raise api_error(409, ApiErrorCode.validation_error)
        await UserKey.filter(owner_id=user["id"]).update(
            key_id=row.key_id + changed, **values
        )
    return await _state(user["id"])


@router.get("/entries", response_model=list[SealedEntryOut])
async def sealed_entries(
    ids: list[int] = Query(max_length=100),
    scope: ArchiveScope = Depends(archive_scope),
):
    rows = await ArchiveLog.filter(
        connection_id__in=scope.ids, log_id__in=ids, sealed__isnull=False
    ).values("log_id", "seal_key_id", "sealed")
    return [
        SealedEntryOut(
            log_id=row["log_id"],
            key_id=row["seal_key_id"],
            data=base64.b64encode(bytes(row["sealed"])).decode(),
        )
        for row in rows
    ]


@router.get(
    "/media/{log_id}",
    response_class=Response,
    responses={200: {"content": {"application/octet-stream": {}}}},
)
async def sealed_media(log_id: int, scope: ArchiveScope = Depends(archive_scope)):
    row = await ArchiveLog.filter(
        connection_id__in=scope.ids, log_id=log_id, sealed__isnull=False
    ).first()
    if row is None or row.media_data is None:
        raise api_error(404, ApiErrorCode.not_found)
    # запечатанные байты лежат ещё и под обычным шифрованием владельца
    from app.features.archive.queries import get_log_media

    media = await get_log_media(scope.ids, log_id, sealed=True)
    return Response(bytes(media["media_data"]), media_type="application/octet-stream")
