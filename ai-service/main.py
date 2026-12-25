"""
KalaSangam AI Image Studio Microservice
--------------------------------------
Real subject segmentation (BiRefNet) + OpenCV lighting correction & silhouette shadow.

Requires installing dependencies from requirements.txt in a Python 3.10+ environment
(GPU recommended for low-latency BiRefNet inference).

Run:
    uvicorn main:app --host 0.0.0.0 --port 8001
"""

from __future__ import annotations

import base64
import io
import importlib
import logging
import os
import threading
from contextlib import asynccontextmanager
from functools import lru_cache
from typing import Tuple

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from PIL import Image

logger = logging.getLogger(__name__)

MODEL_ID = os.getenv("BIREFNET_MODEL_ID", "ZhengPeng7/BiRefNet")
MAX_UPLOAD_BYTES = 20 * 1024 * 1024

_model_lock = threading.Lock()
_model_state = {
    "status": "idle",  # idle | loading | ready | error
    "error": None,
}


def _check_dependencies() -> list[str]:
    missing = []
    required_imports = {
        "torch": "torch",
        "torchvision": "torchvision.transforms",
        "transformers": "transformers",
        "cv2": "cv2",
        "PIL": "PIL",
    }
    for package, import_name in required_imports.items():
        try:
            imported = importlib.import_module(import_name)
            if package == "transformers" and not hasattr(
                imported, "AutoModelForImageSegmentation"
            ):
                missing.append("transformers.AutoModelForImageSegmentation")
        except Exception:
            missing.append(package)
    return missing


def _warmup_birefnet() -> None:
    missing = _check_dependencies()
    if missing:
        _model_state["status"] = "error"
        _model_state["error"] = (
            f"Missing Python dependencies: {', '.join(missing)}. "
            "Install packages from ai-service/requirements.txt."
        )
        return
    try:
        load_birefnet()
    except Exception as exc:
        logger.exception("Startup BiRefNet warmup failed")
        _model_state["status"] = "error"
        _model_state["error"] = (
            f"BiRefNet model {MODEL_ID} failed to load: {exc}"
        )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    thread = threading.Thread(target=_warmup_birefnet, name="birefnet-warmup", daemon=True)
    thread.start()
    yield


app = FastAPI(
    title="KalaSangam AI Image Studio (BiRefNet + OpenCV)",
    version="1.1.0",
    lifespan=lifespan,
)

allowed_origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5000").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-AI-Provider", "X-Model-Id", "X-Coverage-Ratio"],
)

PRESET_BACKGROUNDS: dict[str, Tuple[int, int, int] | None] = {
    "clean-white": (250, 249, 247),
    "warm-neutral": (243, 236, 224),
    "premium-artisan": (232, 221, 205),
    "soft-earth": (228, 220, 204),
    "transparent": None,
}


class ProcessRequest(BaseModel):
    image_base64: str = Field(..., description="Base64-encoded image or data URL")
    preset_id: str = Field(default="warm-neutral")
    brightness: float = Field(default=100.0, ge=50.0, le=150.0)
    contrast: float = Field(default=100.0, ge=50.0, le=150.0)
    shadow_strength: float = Field(default=0.28, ge=0.0, le=0.8)


@lru_cache(maxsize=1)
def _load_birefnet_cached():
    import torch
    from torchvision import transforms
    from transformers import AutoModelForImageSegmentation

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = AutoModelForImageSegmentation.from_pretrained(MODEL_ID, trust_remote_code=True)
    # Weights on HuggingFace may load as float16; match model & input dtype explicitly
    # (CPU PyTorch kernels require float32 for conv2d).
    model_dtype = torch.float16 if device == "cuda" else torch.float32
    model.to(device=device, dtype=model_dtype)
    model.eval()
    transform = transforms.Compose(
        [
            transforms.Resize((1024, 1024)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ]
    )
    return torch, device, model_dtype, model, transform


def load_birefnet():
    if _load_birefnet_cached.cache_info().currsize > 0:
        return _load_birefnet_cached()
    with _model_lock:
        if _load_birefnet_cached.cache_info().currsize > 0:
            return _load_birefnet_cached()
        _model_state["status"] = "loading"
        _model_state["error"] = None
        try:
            import torch  # noqa: F401
            from torchvision import transforms  # noqa: F401
            from transformers import AutoModelForImageSegmentation  # noqa: F401
        except ImportError as exc:
            msg = (
                "BiRefNet dependencies are missing. Install torch, torchvision, "
                "and transformers from ai-service/requirements.txt."
            )
            _model_state["status"] = "error"
            _model_state["error"] = msg
            raise RuntimeError(msg) from exc

        try:
            bundle = _load_birefnet_cached()
        except Exception as exc:
            _model_state["status"] = "error"
            _model_state["error"] = f"BiRefNet model {MODEL_ID} failed to load: {exc}"
            raise
        _model_state["status"] = "ready"
        _model_state["error"] = None
        return bundle


def decode_image(raw: str) -> Image.Image:
    payload = raw.split(",", 1)[1] if "," in raw and raw.startswith("data:") else raw
    try:
        data = base64.b64decode(payload, validate=False)
        return Image.open(io.BytesIO(data)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image payload.") from exc


def decode_image_bytes(data: bytes) -> Image.Image:
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large (max 20 MB).")
    try:
        with Image.open(io.BytesIO(data)) as parsed:
            return parsed.convert("RGB")
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file. Upload a valid JPG, PNG, or WEBP image.",
        ) from exc


def _run_segmentation(img: Image.Image) -> Tuple[np.ndarray, float]:
    try:
        alpha_mask = extract_alpha_mask(img)
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise
        logger.exception("BiRefNet model loading or segmentation failed")
        detail = (
            "BiRefNet dependencies are missing. Install the packages from ai-service/requirements.txt."
            if isinstance(exc, RuntimeError) and "dependencies are missing" in str(exc)
            else (
                f"BiRefNet model {MODEL_ID} could not be loaded. Check model access, "
                "the model cache, and available memory, then retry."
            )
        )
        raise HTTPException(status_code=503, detail=detail) from exc

    coverage = float((alpha_mask > 127).mean())
    if coverage < 0.01 or coverage > 0.96:
        raise HTTPException(
            status_code=422,
            detail="Could not isolate the product cleanly. Please retry or use another image.",
        )
    return alpha_mask, coverage


def extract_alpha_mask(image: Image.Image) -> np.ndarray:
    torch, device, model_dtype, model, transform = load_birefnet()
    input_tensor = transform(image).unsqueeze(0).to(device=device, dtype=model_dtype)
    with torch.no_grad():
        preds = model(input_tensor)[-1].sigmoid().float().cpu()
    mask = preds[0].squeeze().numpy()
    mask_u8 = np.clip(mask * 255.0, 0, 255).astype(np.uint8)
    mask_resized = cv2.resize(mask_u8, image.size, interpolation=cv2.INTER_LINEAR)
    # Remove isolated speckles and close tiny edge gaps while preserving the subject silhouette.
    _, mask_binary = cv2.threshold(mask_resized, 128, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    mask_clean = cv2.morphologyEx(mask_binary, cv2.MORPH_CLOSE, kernel)
    mask_clean = cv2.medianBlur(mask_clean, 5)
    mask_soft = cv2.GaussianBlur(mask_clean, (3, 3), 0)
    return mask_soft


def correct_lighting_opencv(rgb: np.ndarray, brightness_pct: float, contrast_pct: float) -> np.ndarray:
    # Mild LAB CLAHE luminance balancing preserving original dye colors & texture
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=1.4, tileGridSize=(8, 8))
    l_balanced = cv2.addWeighted(l_ch, 0.65, clahe.apply(l_ch), 0.35, 0)
    merged = cv2.cvtColor(cv2.merge([l_balanced, a_ch, b_ch]), cv2.COLOR_LAB2RGB)
    alpha = contrast_pct / 100.0
    beta = (brightness_pct - 100.0) * 1.1
    adjusted = cv2.convertScaleAbs(merged, alpha=alpha, beta=beta)
    return adjusted


def composite_with_silhouette_shadow(
    rgb: np.ndarray,
    alpha_mask: np.ndarray,
    preset_id: str,
    shadow_strength: float,
) -> Image.Image:
    h, w = alpha_mask.shape
    bg_color = PRESET_BACKGROUNDS.get(preset_id, PRESET_BACKGROUNDS["warm-neutral"])

    if bg_color is None:
        rgba = np.dstack([rgb, alpha_mask])
        return Image.fromarray(rgba, mode="RGBA")

    # Background canvas
    canvas = np.zeros((h, w, 3), dtype=np.float32)
    canvas[:, :, 0] = bg_color[0]
    canvas[:, :, 1] = bg_color[1]
    canvas[:, :, 2] = bg_color[2]

    # Natural silhouette shadow derived strictly from actual subject alpha mask (no box shadow!)
    if shadow_strength > 0:
        shift_x = int(max(4, w * 0.012))
        shift_y = int(max(10, h * 0.025))
        matrix = np.float32([[1, 0, shift_x], [0, 1, shift_y]])
        shifted = cv2.warpAffine(alpha_mask, matrix, (w, h), borderValue=0)
        blur_k = max(15, int(min(w, h) * 0.05) | 1)
        shadow_alpha = cv2.GaussianBlur(shifted, (blur_k, blur_k), 0).astype(np.float32) / 255.0
        shadow_alpha = np.clip(shadow_alpha * shadow_strength, 0.0, 0.65)[:, :, None]
        shadow_tint = np.array([38.0, 31.0, 24.0], dtype=np.float32)
        canvas = canvas * (1.0 - shadow_alpha) + shadow_tint * shadow_alpha

    fg_alpha = (alpha_mask.astype(np.float32) / 255.0)[:, :, None]
    composited = rgb.astype(np.float32) * fg_alpha + canvas * (1.0 - fg_alpha)
    return Image.fromarray(np.clip(composited, 0, 255).astype(np.uint8), mode="RGB")


def pil_to_data_url(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


@app.get("/health")
def health():
    missing = _check_dependencies()
    deps_ok = not missing
    model_loaded = _load_birefnet_cached.cache_info().currsize > 0
    status = "ready" if deps_ok and model_loaded else _model_state["status"]
    error = _model_state["error"]
    if not deps_ok:
        status = "error"
        error = f"Missing Python dependencies: {', '.join(missing)}."
    elif status == "idle":
        status = "loading"

    payload = {
        "ok": deps_ok and model_loaded,
        "status": status,
        "service": "kalasangam-ai-image-studio",
        "model": MODEL_ID,
        "dependencies_installed": deps_ok,
        "missing_dependencies": missing,
        "model_loaded": model_loaded,
        "error": error,
    }
    if not payload["ok"]:
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=503, content=payload)
    return payload


@app.post("/remove-background")
async def remove_background(image: UploadFile = File(...)):
    content_type = (image.content_type or "").lower()
    if content_type and not content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Image upload failed. Please upload a JPG, PNG, or WEBP image.",
        )
    raw_bytes = await image.read()
    img = decode_image_bytes(raw_bytes)
    alpha_mask, coverage = _run_segmentation(img)

    # Return original product RGB pixels paired with the real BiRefNet alpha channel.
    rgba = np.dstack([np.array(img), alpha_mask])
    cutout_rgba = Image.fromarray(rgba, mode="RGBA")
    buf = io.BytesIO()
    cutout_rgba.save(buf, format="PNG")

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={
            "X-AI-Provider": "birefnet-opencv",
            "X-Model-Id": MODEL_ID,
            "X-Coverage-Ratio": f"{coverage:.4f}",
            "Cache-Control": "no-store",
        },
    )


@app.post("/process")
def process_image(req: ProcessRequest):
    img = decode_image(req.image_base64)
    alpha_mask, coverage = _run_segmentation(img)

    rgb = np.array(img)
    corrected = correct_lighting_opencv(rgb, req.brightness, req.contrast)
    cutout_rgba = Image.fromarray(np.dstack([corrected, alpha_mask]), mode="RGBA")
    mask_rgba = Image.fromarray(
        np.dstack([
            np.full(alpha_mask.shape, 28, dtype=np.uint8),
            np.full(alpha_mask.shape, 22, dtype=np.uint8),
            np.full(alpha_mask.shape, 16, dtype=np.uint8),
            alpha_mask,
        ]),
        mode="RGBA",
    )
    final_img = composite_with_silhouette_shadow(corrected, alpha_mask, req.preset_id, req.shadow_strength)

    return {
        "provider": "birefnet-opencv",
        "model": MODEL_ID,
        "width": img.width,
        "height": img.height,
        "coverage_ratio": round(coverage, 4),
        "cutout_data_url": pil_to_data_url(cutout_rgba),
        "mask_data_url": pil_to_data_url(mask_rgba),
        "studio_data_url": pil_to_data_url(final_img),
    }
