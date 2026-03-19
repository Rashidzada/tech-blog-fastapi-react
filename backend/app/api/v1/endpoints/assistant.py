import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from openai import OpenAI
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import db_session
from app.schemas.assistant import AssistantChatRequest, AssistantConfigResponse
from app.services.assistant import build_project_context, build_system_prompt

router = APIRouter()


def _format_sse(payload: dict) -> str:
    return f"data: {json.dumps(payload)}\n\n"


@router.get("/config", response_model=AssistantConfigResponse)
def assistant_config() -> AssistantConfigResponse:
    return AssistantConfigResponse(
        enabled=bool(settings.deepseek_api_key),
        assistant_name=settings.assistant_name,
        whatsapp_number=settings.whatsapp_number,
    )


@router.post("/stream")
def stream_assistant_chat(
    payload: AssistantChatRequest,
    db: Session = Depends(db_session),
):
    if not settings.deepseek_api_key:
        raise HTTPException(
            status_code=503,
            detail="Snail Bot is not configured yet. Add the DeepSeek API key on the backend.",
        )

    project_context = build_project_context(db)
    client = OpenAI(
        api_key=settings.deepseek_api_key,
        base_url=settings.deepseek_base_url,
    )
    messages = [
        {"role": "system", "content": build_system_prompt(project_context)},
        *[message.model_dump() for message in payload.messages],
    ]

    def event_stream():
        chunks: list[str] = []

        try:
            stream = client.chat.completions.create(
                model=settings.deepseek_model,
                messages=messages,
                temperature=0.7,
                max_tokens=180,
                stream=True,
            )

            yield _format_sse(
                {
                    "type": "meta",
                    "assistant_name": settings.assistant_name,
                }
            )

            for part in stream:
                delta = ""
                if part.choices:
                    delta = part.choices[0].delta.content or ""
                if not delta:
                    continue
                chunks.append(delta)
                yield _format_sse({"type": "delta", "content": delta})

            yield _format_sse({"type": "done", "content": "".join(chunks).strip()})
        except Exception as exc:
            yield _format_sse({"type": "error", "message": str(exc)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
