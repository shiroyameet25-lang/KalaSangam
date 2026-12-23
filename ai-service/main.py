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
import os
from functools import lru_cache
from typing import Tuple

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image

app = FastAPI(title="KalaSangam AI Image Studio (BiRefNet + OpenCV)", version="1.0.0")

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
)

MODEL_ID = os.getenv("BIREFNET_MODEL_ID", "ZhengPeng7/BiRefNet")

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
def load_birefnet():
    try:
        import torch
        from torchvision import transforms
        from transformers import AutoModelForImageSegmentation
    except ImportError as exc:
        raise RuntimeError(
            "BiRefNet dependencies are missing. Install torch, torchvision, and transformers from ai-service/requirements.txt."
        ) from exc

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = AutoModelForImageSegmentation.from_pretrained(MODEL_ID, trust_remote_code=True)
    model.to(device)
    model.eval()
    transform = transforms.Compose(
        [
            transforms.Resize((1024, 1024)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ]
    )
    return torch, device, model, transform


def decode_image(raw: str) -> Image.Image:
    payload = raw.split(",", 1)[1] if "," in raw and raw.startswith("data:") else raw
    try:
        data = base64.b64decode(payload, validate=False)
        return Image.open(io.BytesIO(data)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image payload.") from exc


def extract_alpha_mask(image: Image.Image) -> np.ndarray:
    torch, device, model, transform = load_birefnet()
    input_tensor = transform(image).unsqueeze(0).to(device)
    with torch.no_grad():
        preds = model(input_tensor)[-1].sigmoid().cpu()
    mask = preds[0].squeeze().numpy()
    mask_u8 = np.clip(mask * 255.0, 0, 255).astype(np.uint8)
    mask_resized = cv2.resize(mask_u8, image.size, interpolation=cv2.INTER_LINEAR)
    # Feather edges gently without altering subject silhouette
    mask_soft = cv2.GaussianBlur(mask_resized, (3, 3), 0)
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
    deps_ok = True
    missing = []
    for pkg in ("torch", "torchvision", "transformers", "cv2", "PIL"):
        try:
            __import__(pkg)
        except ImportError:
            deps_ok = False
            missing.append(pkg)
    return {
        "ok": deps_ok,
        "service": "kalasangam-ai-image-studio",
        "model": MODEL_ID,
        "dependencies_installed": deps_ok,
        "missing_dependencies": missing,
    }


@app.post("/process")
def process_image(req: ProcessRequest):
    img = decode_image(req.image_base64)
    try:
        alpha_mask = extract_alpha_mask(img)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    rgb = np.array(img)
    corrected = correct_lighting_opencv(rgb, req.brightness, req.contrast)
    cutout_rgba = Image.fromarray(np.dstack([corrected, alpha_mask]), mode="RGBA")
    mask_img = Image.fromarray(alpha_mask, mode="L")
    final_img = composite_with_silhouette_shadow(corrected, alpha_mask, req.preset_id, req.shadow_strength)

    return {
        "provider": "birefnet-opencv",
        "model": MODEL_ID,
        "width": img.width,
        "height": img.height,
        "coverage_ratio": round(float((alpha_mask > 127).mean()), 4),
        "cutout_data_url": pil_to_data_url(cutout_rgba),
        "mask_data_url": pil_to_data_url(mask_img),
        "studio_data_url": pil_to_data_url(final_img),
    }
