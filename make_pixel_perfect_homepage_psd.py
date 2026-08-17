from __future__ import annotations

import struct
from dataclasses import dataclass
from pathlib import Path

from PIL import Image


ROOT = Path(r"C:\Users\ASUS\Documents\医院")
SOURCE = ROOT / "平台首页-一比一参考图.png"
OUT = ROOT / "综合缴费及凭证数字化管理平台-首页-一比一分层.psd"
PREVIEW = ROOT / "综合缴费及凭证数字化管理平台-首页-一比一分层-preview.png"


@dataclass(frozen=True)
class Segment:
    name: str
    left: int
    top: int
    right: int
    bottom: int


def u16(value: int) -> bytes:
    return struct.pack(">H", value)


def i16(value: int) -> bytes:
    return struct.pack(">h", value)


def u32(value: int) -> bytes:
    return struct.pack(">I", value)


def i32(value: int) -> bytes:
    return struct.pack(">i", value)


def pascal_name(name: str) -> bytes:
    raw = name.encode("macroman", errors="replace")[:255]
    data = bytes([len(raw)]) + raw
    while len(data) % 4:
        data += b"\0"
    return data


def raw_channel(channel_bytes: bytes) -> bytes:
    return u16(0) + channel_bytes


def layer_record(segment: Segment, image: Image.Image) -> bytes:
    width = segment.right - segment.left
    height = segment.bottom - segment.top
    channel_length = 2 + width * height
    extra = u32(0) + u32(0) + pascal_name(segment.name)

    data = b""
    data += i32(segment.top) + i32(segment.left) + i32(segment.bottom) + i32(segment.right)
    data += u16(4)
    data += i16(0) + u32(channel_length)
    data += i16(1) + u32(channel_length)
    data += i16(2) + u32(channel_length)
    data += i16(-1) + u32(channel_length)
    data += b"8BIM" + b"norm"
    data += bytes([255, 0, 8, 0])
    data += u32(len(extra)) + extra
    return data


def layer_pixels(segment: Segment, image: Image.Image) -> bytes:
    crop = image.crop((segment.left, segment.top, segment.right, segment.bottom)).convert("RGBA")
    r, g, b, a = crop.split()
    return b"".join(
        [
            raw_channel(r.tobytes()),
            raw_channel(g.tobytes()),
            raw_channel(b.tobytes()),
            raw_channel(a.tobytes()),
        ]
    )


def merged_pixels(image: Image.Image) -> bytes:
    rgb = image.convert("RGB")
    r, g, b = rgb.split()
    return u16(0) + r.tobytes() + g.tobytes() + b.tobytes()


def build_psd(source: Path, output: Path) -> None:
    image = Image.open(source).convert("RGBA")
    width, height = image.size
    if (width, height) != (1536, 1024):
        image = image.resize((1536, 1024), Image.Resampling.LANCZOS)
        width, height = image.size

    segments = [
        Segment("01_left_sidebar", 0, 0, 258, 1024),
        Segment("02_top_header", 258, 0, 1536, 92),
        Segment("03_kpi_cards", 258, 92, 1536, 298),
        Segment("04_center_task_board", 258, 298, 1268, 870),
        Segment("05_right_smart_detail", 1268, 298, 1536, 870),
        Segment("06_bottom_timeline", 258, 870, 1536, 1024),
    ]

    header = b""
    header += b"8BPS"
    header += u16(1)
    header += b"\0" * 6
    header += u16(3)
    header += u32(height)
    header += u32(width)
    header += u16(8)
    header += u16(3)

    layer_records = b"".join(layer_record(segment, image) for segment in segments)
    layer_image_data = b"".join(layer_pixels(segment, image) for segment in segments)
    layer_info = i16(len(segments)) + layer_records + layer_image_data
    layer_info_block = u32(len(layer_info)) + layer_info
    global_layer_mask = u32(0)
    layer_and_mask = layer_info_block + global_layer_mask

    psd = b""
    psd += header
    psd += u32(0)
    psd += u32(0)
    psd += u32(len(layer_and_mask)) + layer_and_mask
    psd += merged_pixels(image)

    output.write_bytes(psd)
    image.convert("RGB").save(PREVIEW)


if __name__ == "__main__":
    build_psd(SOURCE, OUT)
    print(f"wrote={OUT}")
    print(f"preview={PREVIEW}")
