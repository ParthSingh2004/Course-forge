from PIL import Image
import pptx
from pptx import Presentation
from pptx.enum.dml import MSO_COLOR_TYPE
from pptx.enum.shapes import MSO_SHAPE_TYPE, MSO_SHAPE
from pptx.util import Pt
from pptx.oxml.ns import qn
import io
import base64
import uuid
import hashlib
import re

# ── Helpers ─────────────────────────────────────────────────────────────────

_THEME_BUNDLE_CACHE = {}

def _uid(prefix="el"):
    return f"pptx_{prefix}_{uuid.uuid4().hex[:8]}"


def _compress_image(image_blob: bytes):
    """Compress image, preserving transparency (PNG) or using JPEG for opaque images."""
    try:
        with Image.open(io.BytesIO(image_blob)) as img:
            has_alpha = False
            if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
                has_alpha = True
                
            img.thumbnail((1280, 720), Image.Resampling.LANCZOS)
            out = io.BytesIO()
            if has_alpha:
                # Save as PNG to preserve transparency
                img.save(out, format="PNG")
                return out.getvalue(), "image/png"
            else:
                # Save as JPEG for opaque images
                img.save(out, format="JPEG", quality=75)
                return out.getvalue(), "image/jpeg"
    except Exception:
        return image_blob, "image/png"


def _blob_to_data_uri(blob: bytes, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(blob).decode()}"


def _rgb_to_hex(rgb) -> str:
    """Convert pptx RGBColor (or tuple) to CSS hex string."""
    try:
        return f"#{rgb.red:02x}{rgb.green:02x}{rgb.blue:02x}"
    except Exception:
        pass
    try:
        r, g, b = rgb
        return f"#{r:02x}{g:02x}{b:02x}"
    except Exception:
        return ""


def _theme_cache_key(theme_part) -> str:
    try:
        return str(theme_part.partname)
    except Exception:
        return str(id(theme_part))


def _get_theme_part(part):
    if part is None:
        return None
    for rel in part.rels.values():
        if "relationships/theme" in rel.reltype:
            return rel.target_part
    return None


def _extract_theme_bundle(theme_part) -> dict:
    """
    Extract theme colors plus theme background fill styles.

    `p:bgRef` values point into the theme's background fill style list, so we
    cache both the scheme colors and the raw bg fill definitions.
    """
    bundle = {"colors": {}, "bg_fill_styles": {}}
    if theme_part is None:
        return bundle

    try:
        if hasattr(theme_part, "element"):
            root = theme_part.element
        else:
            from pptx.oxml import parse_xml
            root = parse_xml(theme_part.blob)

        theme_elements = root.find(qn("a:themeElements"))
        if theme_elements is None:
            theme_elements = root.find(f".//{qn('a:themeElements')}")
        if theme_elements is None:
            return bundle

        clr_scheme = theme_elements.find(qn("a:clrScheme"))
        if clr_scheme is None:
            clr_scheme = theme_elements.find(f".//{qn('a:clrScheme')}")

        if clr_scheme is not None:
            for child in clr_scheme:
                tag_name = child.tag.split("}")[-1]

                srgb_clr = child.find(qn("a:srgbClr"))
                if srgb_clr is not None:
                    val = (srgb_clr.get("val") or "").strip()
                    if re.fullmatch(r"[0-9A-Fa-f]{6}", val):
                        bundle["colors"][tag_name] = f"#{val.lower()}"
                    continue

                sys_clr = child.find(qn("a:sysClr"))
                if sys_clr is not None:
                    val = (sys_clr.get("lastClr") or "").strip()
                    if re.fullmatch(r"[0-9A-Fa-f]{6}", val):
                        bundle["colors"][tag_name] = f"#{val.lower()}"
                    else:
                        sys_val = (sys_clr.get("val") or "").strip().lower()
                        if sys_val == "windowtext":
                            bundle["colors"][tag_name] = "#000000"
                        elif sys_val == "window":
                            bundle["colors"][tag_name] = "#ffffff"

        fmt_scheme = theme_elements.find(qn("a:fmtScheme"))
        if fmt_scheme is None:
            fmt_scheme = theme_elements.find(f".//{qn('a:fmtScheme')}")

        if fmt_scheme is not None:
            bg_fill_style_lst = fmt_scheme.find(qn("a:bgFillStyleLst"))
            if bg_fill_style_lst is not None:
                for idx, fill_el in enumerate(list(bg_fill_style_lst), start=1001):
                    bundle["bg_fill_styles"][idx] = fill_el

    except Exception as e:
        print(f"[pptx_parser] Could not extract theme bundle: {e}")

    return bundle


def _get_cached_theme_bundle(theme_part) -> dict:
    if theme_part is None:
        return {"colors": {}, "bg_fill_styles": {}}
    cache_key = _theme_cache_key(theme_part)
    if cache_key not in _THEME_BUNDLE_CACHE:
        _THEME_BUNDLE_CACHE[cache_key] = _extract_theme_bundle(theme_part)
    return _THEME_BUNDLE_CACHE[cache_key]


def _get_theme_part_for_slide(slide):
    try:
        master = getattr(getattr(slide, "slide_layout", None), "slide_master", None)
        if master is not None:
            return _get_theme_part(master.part)
    except Exception:
        pass
    return None


def _build_theme_color_map(prs) -> dict:
    """
    Extract actual hex colors from the presentation's theme XML.
    Tries every slide master so multi-master presentations are covered.
    Returns a map of scheme name → CSS hex, e.g. {"accent1": "#c0392b", ...}
    """
    theme_colors = {}
    try:
        masters = list(prs.slide_masters)
        if not masters:
            return theme_colors

        for master in masters:
            try:
                theme_part = _get_theme_part(master.part)
            except Exception:
                continue

            bundle = _get_cached_theme_bundle(theme_part)
            for tag_name, hex_color in bundle.get("colors", {}).items():
                if tag_name not in theme_colors:
                    theme_colors[tag_name] = hex_color

    except Exception as e:
        print(f"[pptx_parser] Could not extract theme colors: {e}")

    return theme_colors


def _extract_color_map_attrs(color_map_el) -> dict:
    """Return a PresentationML clrMap/overrideClrMapping element as a dict."""
    if color_map_el is None:
        return {}
    keys = (
        "bg1", "tx1", "bg2", "tx2",
        "accent1", "accent2", "accent3", "accent4", "accent5", "accent6",
        "hlink", "folHlink",
    )
    return {
        key: value
        for key in keys
        if (value := (color_map_el.get(key) or "").strip())
    }


def _get_effective_color_map(slide) -> dict:
    """
    Resolve the effective scheme-color mapping for a slide.

    OOXML scheme colors like `tx1` and `bg1` are indirections; the actual
    theme slot comes from the slide/master clrMap chain.
    """
    try:
        color_map = {}

        master_el = _xml_element(slide.slide_layout.slide_master)
        if master_el is not None:
            color_map.update(_extract_color_map_attrs(master_el.find(qn("p:clrMap"))))

        for owner in (getattr(slide, "slide_layout", None), slide):
            if owner is None:
                continue
            owner_el = _xml_element(owner)
            if owner_el is None:
                continue
            clr_map_ovr = owner_el.find(qn("p:clrMapOvr"))
            if clr_map_ovr is None:
                continue
            override = clr_map_ovr.find(qn("p:overrideClrMapping")) or clr_map_ovr.find(qn("a:overrideClrMapping"))
            if override is not None:
                color_map.update(_extract_color_map_attrs(override))
            elif (
                clr_map_ovr.find(qn("p:masterClrMapping")) is not None
                or clr_map_ovr.find(qn("a:masterClrMapping")) is not None
            ):
                # Explicitly keep the master mapping as-is.
                pass

        return color_map
    except Exception:
        return {}


def _resolve_scheme_key(scheme_key: str, color_map=None) -> str:
    """Map a scheme key like `tx1` through the effective clrMap if needed."""
    if not scheme_key:
        return ""
    resolved = scheme_key
    if color_map:
        resolved = color_map.get(scheme_key, scheme_key)

    # Fallback to standard OOXML mapping if not overridden or maps to self
    if resolved in ("bg1", "tx1", "bg2", "tx2"):
        return {
            "bg1": "lt1",
            "tx1": "dk1",
            "bg2": "lt2",
            "tx2": "dk2",
        }[resolved]

    return resolved


def _xml_element(obj):
    """Return the underlying lxml element for a python-pptx proxy object."""
    return getattr(obj, "element", None) or getattr(obj, "_element", None)


def _apply_color_transforms(hex_color: str, scheme_el) -> str:
    """
    Apply lum/shade/tint/alpha modifiers from a <a:schemeClr> element to the
    resolved hex color.  Returns the transformed hex string or rgba string.
    """
    if not hex_color or len(hex_color) != 7:
        return hex_color
    try:
        r = int(hex_color[1:3], 16) / 255.0
        g = int(hex_color[3:5], 16) / 255.0
        b = int(hex_color[5:7], 16) / 255.0
        alpha_val = 1.0

        for child in scheme_el:
            local = child.tag.split('}')[-1]
            val_str = child.get("val", "0")
            try:
                val = int(val_str) / 100000.0  # OOXML uses 1/1000ths of a percent
            except ValueError:
                continue

            if local == "lumMod":
                r, g, b = r * val, g * val, b * val
            elif local == "lumOff":
                r, g, b = r + val, g + val, b + val
            elif local == "shade":
                r, g, b = r * val, g * val, b * val
            elif local == "tint":
                r = r + (1.0 - r) * val
                g = g + (1.0 - g) * val
                b = b + (1.0 - b) * val
            elif local == "alpha":
                alpha_val = val

        r = max(0, min(1, r))
        g = max(0, min(1, g))
        b = max(0, min(1, b))
        
        if alpha_val < 1.0:
            return f"rgba({int(r*255)}, {int(g*255)}, {int(b*255)}, {round(alpha_val, 4)})"
        return f"#{int(r*255):02x}{int(g*255):02x}{int(b*255):02x}"
    except Exception:
        return hex_color


def _extract_hex_from_color_element(color_el, theme_map=None, color_map=None, placeholder_hex="") -> str:
    """Resolve a single OOXML color node such as schemeClr or srgbClr."""
    if color_el is None:
        return ""

    local = color_el.tag.split("}")[-1] if "}" in color_el.tag else color_el.tag

    if local == "srgbClr":
        val = (color_el.get("val") or "").strip()
        if re.fullmatch(r"[0-9A-Fa-f]{6}", val):
            return _apply_color_transforms(f"#{val.lower()}", color_el)
        return ""

    if local == "scrgbClr":
        try:
            r = max(0, min(255, round(int(color_el.get("r", "0")) * 255 / 100000)))
            g = max(0, min(255, round(int(color_el.get("g", "0")) * 255 / 100000)))
            b = max(0, min(255, round(int(color_el.get("b", "0")) * 255 / 100000)))
            return _apply_color_transforms(f"#{r:02x}{g:02x}{b:02x}", color_el)
        except Exception:
            return ""

    if local == "schemeClr":
        val = (color_el.get("val") or "").strip()
        if val == "phClr" and placeholder_hex:
            resolved = placeholder_hex
        else:
            val = _resolve_scheme_key(val, color_map)
            resolved = theme_map.get(val, "") if theme_map else ""
        if resolved:
            resolved = _apply_color_transforms(resolved, color_el)
        return resolved

    if local == "sysClr":
        val = (color_el.get("lastClr") or "").strip()
        if re.fullmatch(r"[0-9A-Fa-f]{6}", val):
            return f"#{val.lower()}"
        sys_val = (color_el.get("val") or "").strip().lower()
        if sys_val == "windowtext":
            return "#000000"
        elif sys_val == "window":
            return "#ffffff"
        return ""

    if local == "prstClr":
        preset_colors = {
            "black": "#000000", "white": "#ffffff", "red": "#ff0000",
            "green": "#008000", "blue": "#0000ff", "yellow": "#ffff00",
            "cyan": "#00ffff", "magenta": "#ff00ff", "orange": "#ffa500",
            "purple": "#800080", "brown": "#a52a2a", "gray": "#808080",
            "grey": "#808080", "pink": "#ffc0cb", "navy": "#000080",
            "teal": "#008080", "lime": "#00ff00", "maroon": "#800000",
            "olive": "#808000", "silver": "#c0c0c0", "aqua": "#00ffff",
            "fuchsia": "#ff00ff",
        }
        val = (color_el.get("val") or "").strip().lower()
        return preset_colors.get(val, "")

    return ""


def _extract_hex_from_color_choice(color_parent, theme_map=None, color_map=None, placeholder_hex="") -> str:
    """
    Extract a CSS hex color from a pptx color XML element.

    Resolution order:
      1. <a:srgbClr> — explicit RGB, used directly.
      2. <a:schemeClr> — look up in the *dynamic* theme_map extracted from
         the actual presentation theme.  The hardcoded fallback map has been
         removed because it caused brown→green and red→green color corruption
         when a presentation's accent colors differed from the old defaults.
         If the scheme key is not found in theme_map we return "" so the
         caller can fall through gracefully (background → "none").
      3. <a:sysClr> — system color, use lastClr attribute.
      4. <a:prstClr> — preset color name, converted to hex.
    """
    if color_parent is None:
        return ""

    for tag in ("srgbClr", "scrgbClr", "schemeClr", "sysClr", "prstClr"):
        try:
            color_el = color_parent.find(qn(f"a:{tag}"))
            if color_el is not None:
                return _extract_hex_from_color_element(
                    color_el,
                    theme_map=theme_map,
                    color_map=color_map,
                    placeholder_hex=placeholder_hex,
                )
        except Exception:
            pass

    return ""


def _emu_to_pct(val, total) -> float:
    """Convert EMU position/size to a percentage of the slide dimension."""
    try:
        return round(val / total * 100, 2)
    except Exception:
        return 0.0


def _shape_metric(shape, metric: str):
    """Return group-adjusted shape geometry when a flattened group supplied it."""
    override = getattr(shape, f"_cf_abs_{metric}", None)
    if override is not None:
        return override
    return getattr(shape, metric)


def _shape_left(shape):
    return _shape_metric(shape, "left")


def _shape_top(shape):
    return _shape_metric(shape, "top")


def _shape_width(shape):
    return _shape_metric(shape, "width")


def _shape_height(shape):
    return _shape_metric(shape, "height")


def _read_xfrm_box(xfrm):
    if xfrm is None:
        return None
    off = xfrm.find(qn("a:off"))
    ext = xfrm.find(qn("a:ext"))
    if off is None or ext is None:
        return None
    try:
        return {
            "x": int(off.get("x", "0")),
            "y": int(off.get("y", "0")),
            "cx": int(ext.get("cx", "0")),
            "cy": int(ext.get("cy", "0")),
        }
    except Exception:
        return None


def _read_group_transform(group_shape):
    try:
        grp_sp_pr = group_shape._element.find(qn("p:grpSpPr"))
        xfrm = grp_sp_pr.find(qn("a:xfrm")) if grp_sp_pr is not None else None
        if xfrm is None:
            return None

        outer = _read_xfrm_box(xfrm)
        ch_off = xfrm.find(qn("a:chOff"))
        ch_ext = xfrm.find(qn("a:chExt"))
        if outer is None or ch_off is None or ch_ext is None:
            return None

        return {
            **outer,
            "ch_x": int(ch_off.get("x", "0")),
            "ch_y": int(ch_off.get("y", "0")),
            "ch_cx": int(ch_ext.get("cx", "0")) or outer["cx"],
            "ch_cy": int(ch_ext.get("cy", "0")) or outer["cy"],
        }
    except Exception:
        return None


def _apply_group_transform_box(box, group_transform):
    if not group_transform:
        return box
    scale_x = group_transform["cx"] / group_transform["ch_cx"] if group_transform["ch_cx"] else 1
    scale_y = group_transform["cy"] / group_transform["ch_cy"] if group_transform["ch_cy"] else 1
    return {
        "left": group_transform["x"] + (box["left"] - group_transform["ch_x"]) * scale_x,
        "top": group_transform["y"] + (box["top"] - group_transform["ch_y"]) * scale_y,
        "width": box["width"] * scale_x,
        "height": box["height"] * scale_y,
    }


import math

def _extract_shape_rotation(shape) -> float:
    try:
        if hasattr(shape, "rotation") and shape.rotation is not None:
            rot = float(shape.rotation)
            return round((rot % 360 + 360) % 360, 2)
    except Exception:
        pass
    return 0.0


def _extract_paragraph_alignment(paragraph) -> str:
    try:
        align = paragraph.alignment
        if align is not None:
            align_val = int(align)
            if align_val == 2:  # CENTER
                return "center"
            elif align_val == 3:  # RIGHT
                return "right"
            elif align_val == 4:  # JUSTIFY
                return "justify"
    except Exception:
        pass
    return "left"


def _extract_paragraph_line_spacing(paragraph, font_size_px=16) -> float:
    try:
        ls = paragraph.line_spacing
        if ls is not None:
            if isinstance(ls, float):
                return round(ls, 2)
            if hasattr(ls, "pt"):
                pt = ls.pt
                if pt > 0 and font_size_px > 0:
                    font_size_pt = font_size_px / 1.333
                    return round(pt / font_size_pt, 2)
    except Exception:
        pass
    return 1.5


def _extract_run_font_family(run, paragraph=None) -> str:
    try:
        if run.font.name:
            return run.font.name
    except Exception:
        pass
    return "inherit"


def _extract_run_char_spacing(run) -> float:
    try:
        rPr = run._r.find(qn("a:rPr"))
        if rPr is not None:
            spc = rPr.find(qn("a:spc"))
            if spc is not None:
                val = spc.get("val")
                if val is not None:
                    return round(float(val) / 100.0, 2)
    except Exception:
        pass
    return 0.0


def _extract_run_baseline(run) -> str | None:
    try:
        rPr = run._r.find(qn("a:rPr"))
        if rPr is not None:
            baseline = rPr.get("baseline")
            if baseline is not None:
                val = int(baseline)
                if val > 0:
                    return "super"
                elif val < 0:
                    return "sub"
    except Exception:
        pass
    return None


def _extract_shape_border(shape, theme_map=None, color_map=None) -> dict:
    border = {
        "strokeColor": "#111827",
        "strokeWidth": 0,
        "borderStyle": "solid"
    }
    try:
        if hasattr(shape, "line") and shape.line is not None:
            line = shape.line
            if line.width:
                border["strokeWidth"] = round(float(line.width) / 12700 * 1.333, 1)
            else:
                border["strokeWidth"] = 0
            
            if border["strokeWidth"] > 0:
                if line.color and hasattr(line.color, "type") and line.color.type is not None:
                    try:
                        border["strokeColor"] = _rgb_to_hex(line.color.rgb)
                    except Exception:
                        pass
                
                if not border["strokeColor"] or border["strokeColor"] == "":
                    try:
                        spPr = shape._element.spPr
                        ln = spPr.find(qn("a:ln"))
                        if ln is not None:
                            solidFill = ln.find(qn("a:solidFill"))
                            if solidFill is not None:
                                hex_col = _extract_hex_from_color_choice(solidFill, theme_map, color_map)
                                if hex_col:
                                    border["strokeColor"] = hex_col
                    except Exception:
                        pass
            
            try:
                spPr = shape._element.spPr
                ln = spPr.find(qn("a:ln"))
                if ln is not None:
                    prstDash = ln.find(qn("a:prstDash"))
                    if prstDash is not None:
                        val = prstDash.get("val")
                        if val in ("dot", "sysDot"):
                            border["borderStyle"] = "dotted"
                        elif val in ("dash", "lgDash", "dashDot", "lgDashDot", "sysDash", "sysDashDot"):
                            border["borderStyle"] = "dashed"
            except Exception:
                pass
    except Exception:
        pass
    return border


def _extract_line_arrow_flags(shape) -> dict:
    arrows = {"arrowStart": False, "arrowEnd": False}
    try:
        sp_pr = shape._element.find(qn("p:spPr"))
        ln = sp_pr.find(qn("a:ln")) if sp_pr is not None else None
        if ln is None:
            return arrows
        head = ln.find(qn("a:headEnd"))
        tail = ln.find(qn("a:tailEnd"))
        if head is not None and (head.get("type") or "none") != "none":
            arrows["arrowEnd"] = True
        if tail is not None and (tail.get("type") or "none") != "none":
            arrows["arrowStart"] = True
    except Exception:
        pass
    return arrows


def _extract_line_points(shape) -> dict:
    try:
        width = abs(float(_shape_width(shape)))
        height = abs(float(_shape_height(shape)))
        if width <= 1 or height <= 1:
            return {"x1": 0, "y1": 50, "x2": 100, "y2": 50}

        xfrm = shape._element.find(f".//{qn('a:xfrm')}")
        flip_h = xfrm is not None and (xfrm.get("flipH") or "").lower() in ("1", "true")
        flip_v = xfrm is not None and (xfrm.get("flipV") or "").lower() in ("1", "true")
        return {
            "x1": 100 if flip_h else 0,
            "y1": 100 if flip_v else 0,
            "x2": 0 if flip_h else 100,
            "y2": 0 if flip_v else 100,
        }
    except Exception:
        return {"x1": 0, "y1": 50, "x2": 100, "y2": 50}


def _is_line_shape(shape) -> bool:
    try:
        if shape.shape_type == MSO_SHAPE_TYPE.LINE:
            return True
    except Exception:
        pass
    try:
        prst_geom = shape._element.find(f".//{qn('a:prstGeom')}")
        if prst_geom is not None and (prst_geom.get("prst") or "").lower() in ("line", "straightconnector1"):
            return True
    except Exception:
        pass
    return False


def _extract_shape_shadow(shape, theme_map=None, color_map=None) -> dict:
    shadow = {
        "shadowOffsetX": 0.0,
        "shadowOffsetY": 0.0,
        "shadowBlur": 0.0,
        "shadowColor": "transparent"
    }
    try:
        spPr = shape._element.find(qn("p:spPr"))
        if spPr is None:
            spPr = shape._element.spPr
        if spPr is not None:
            effectLst = spPr.find(qn("a:effectLst"))
            if effectLst is not None:
                outerShdw = effectLst.find(qn("a:outerShdw"))
                if outerShdw is not None:
                    blur = 0.0
                    if outerShdw.get("blurRad") is not None:
                        blur = float(outerShdw.get("blurRad")) / 12700 * 1.333
                    
                    dist = 0.0
                    if outerShdw.get("dist") is not None:
                        dist = float(outerShdw.get("dist")) / 12700 * 1.333
                        
                    direction_val = 0.0
                    if outerShdw.get("dir") is not None:
                        direction_val = float(outerShdw.get("dir")) / 60000.0
                        
                    rad = math.radians(direction_val)
                    x_off = round(dist * math.cos(rad), 1)
                    y_off = round(dist * math.sin(rad), 1)
                    
                    color = "#111827"
                    resolved_color = _extract_hex_from_color_choice(outerShdw, theme_map, color_map)
                    if resolved_color:
                        color = resolved_color
                        
                    alpha = 1.0
                    try:
                        for child in outerShdw:
                            alpha_elem = child.find(qn("a:alpha"))
                            if alpha_elem is not None:
                                val = alpha_elem.get("val")
                                if val:
                                    alpha = float(val) / 100000.0
                                    break
                    except Exception:
                        pass
                        
                    if alpha < 1.0 and color.startswith("#"):
                        hex_val = color.replace("#", "")
                        r = int(hex_val[0:2], 16)
                        g = int(hex_val[2:4], 16)
                        b = int(hex_val[4:6], 16)
                        color = f"rgba({r},{g},{b},{alpha:.2f})"
                        
                    shadow = {
                        "shadowOffsetX": x_off,
                        "shadowOffsetY": y_off,
                        "shadowBlur": round(blur, 1),
                        "shadowColor": color
                    }
    except Exception:
        pass
    return shadow


def _extract_shape_opacity(shape) -> int:
    try:
        spPr = shape._element.find(qn("p:spPr"))
        if spPr is None:
            spPr = shape._element.spPr
        if spPr is not None:
            solidFill = spPr.find(qn("a:solidFill"))
            if solidFill is not None:
                for child in solidFill:
                    alpha = child.find(qn("a:alpha"))
                    if alpha is not None:
                        val = alpha.get("val")
                        if val is not None:
                            return int(round(float(val) / 1000.0))
                alpha = solidFill.find(qn("a:alpha"))
                if alpha is not None:
                    val = alpha.get("val")
                    if val is not None:
                        return int(round(float(val) / 1000.0))
    except Exception:
        pass
    return 100


def _extract_shape_border_radius(shape) -> int:
    try:
        if hasattr(shape, "auto_shape_type") and shape.auto_shape_type == MSO_SHAPE.ROUNDED_RECTANGLE:
            spPr = shape._element.spPr
            prstGeom = spPr.find(qn("a:prstGeom"))
            if prstGeom is not None:
                avLst = prstGeom.find(qn("a:avLst"))
                if avLst is not None:
                    gd = avLst.find(qn("a:gd"))
                    if gd is not None and gd.get("name") == "adj":
                        val = gd.get("fmla")
                        if val and val.startswith("val "):
                            adj_val = int(val.split(" ")[-1])
                            pct = round(adj_val / 1000.0)
                            return pct
            return 12
    except Exception:
        pass
    return 0



# ── Rich text extraction ─────────────────────────────────────────────────────

def _extract_color_from_rpr(r_pr, theme_map=None, color_map=None) -> str:
    """Resolve a color from a run-properties-like element when present."""
    if r_pr is None:
        return ""
    try:
        solid_fill = r_pr.find(qn("a:solidFill"))
        if solid_fill is not None:
            return _extract_hex_from_color_choice(solid_fill, theme_map, color_map)
    except Exception:
        pass
    return ""


def _placeholder_style_tag(shape) -> str:
    """Best-effort txStyles bucket for a shape."""
    try:
        if getattr(shape, "is_placeholder", False):
            ph_type = getattr(shape.placeholder_format.type, "name", "")
            if ph_type in {"TITLE", "CENTER_TITLE"}:
                return "titleStyle"
            if ph_type in {"BODY", "SUBTITLE", "OBJECT"}:
                return "bodyStyle"
    except Exception:
        pass
    return "bodyStyle"


def _extract_inherited_text_hex_color(run, para, shape, slide, theme_map=None, color_map=None) -> str:
    """
    Resolve inherited text color from paragraph/list/master text styles.

    PowerPoint often stores visible text color above the run itself, especially
    for placeholders and master-driven themes.
    """
    try:
        p_pr = para._p.find(qn("a:pPr"))
        if p_pr is not None:
            hex_color = _extract_color_from_rpr(p_pr.find(qn("a:defRPr")), theme_map, color_map)
            if hex_color:
                return hex_color
    except Exception:
        pass

    try:
        tx_body = shape.text_frame._txBody
        lst_style = tx_body.find(qn("a:lstStyle"))
        if lst_style is not None:
            lvl = 0
            try:
                lvl = para.level
            except Exception:
                pass
            lvl_tag = qn(f"a:lvl{max(1, min(9, lvl + 1))}pPr")
            lvl_ppr = lst_style.find(lvl_tag)
            if lvl_ppr is not None:
                hex_color = _extract_color_from_rpr(lvl_ppr.find(qn("a:defRPr")), theme_map, color_map)
                if hex_color:
                    return hex_color
            def_ppr = lst_style.find(qn("a:defPPr"))
            if def_ppr is not None:
                hex_color = _extract_color_from_rpr(def_ppr.find(qn("a:defRPr")), theme_map, color_map)
                if hex_color:
                    return hex_color
    except Exception:
        pass

    try:
        if getattr(shape, "is_placeholder", False):
            placeholder_idx = getattr(shape.placeholder_format, "idx", None)
            for layout_shape in slide.slide_layout.shapes:
                if not getattr(layout_shape, "is_placeholder", False):
                    continue
                if getattr(layout_shape.placeholder_format, "idx", None) != placeholder_idx:
                    continue
                if not hasattr(layout_shape, "text_frame"):
                    continue

                tx_body = layout_shape.text_frame._txBody
                lst_style = tx_body.find(qn("a:lstStyle"))
                if lst_style is not None:
                    lvl = 0
                    try:
                        lvl = para.level
                    except Exception:
                        pass
                    lvl_tag = qn(f"a:lvl{max(1, min(9, lvl + 1))}pPr")
                    lvl_ppr = lst_style.find(lvl_tag)
                    if lvl_ppr is not None:
                        hex_color = _extract_color_from_rpr(lvl_ppr.find(qn("a:defRPr")), theme_map, color_map)
                        if hex_color:
                            return hex_color
                    def_ppr = lst_style.find(qn("a:defPPr"))
                    if def_ppr is not None:
                        hex_color = _extract_color_from_rpr(def_ppr.find(qn("a:defRPr")), theme_map, color_map)
                        if hex_color:
                            return hex_color
                break
    except Exception:
        pass

    try:
        master_el = _xml_element(slide.slide_layout.slide_master)
        tx_styles = master_el.find(qn("p:txStyles")) if master_el is not None else None
        if tx_styles is not None:
            style_tag = qn(f"p:{_placeholder_style_tag(shape)}")
            style_el = tx_styles.find(style_tag)
            if style_el is not None:
                lvl = 0
                try:
                    lvl = para.level
                except Exception:
                    pass
                lvl_tag = qn(f"a:lvl{max(1, min(9, lvl + 1))}pPr")
                lvl_ppr = style_el.find(lvl_tag)
                if lvl_ppr is not None:
                    hex_color = _extract_color_from_rpr(lvl_ppr.find(qn("a:defRPr")), theme_map, color_map)
                    if hex_color:
                        return hex_color
                def_ppr = style_el.find(qn("a:defPPr"))
                if def_ppr is not None:
                    hex_color = _extract_color_from_rpr(def_ppr.find(qn("a:defRPr")), theme_map, color_map)
                    if hex_color:
                        return hex_color
    except Exception:
        pass

    return ""


def _extract_run_hex_color(run, para, shape, slide, theme_map=None, color_map=None) -> str:
    """
    Resolve a run's font color from OOXML first so theme colors use the
    presentation's actual palette rather than python-pptx's lossy `.rgb` path.
    """
    try:
        r_pr = run._r.find(qn("a:rPr"))
        hex_color = _extract_color_from_rpr(r_pr, theme_map, color_map)
        if hex_color:
            return hex_color
    except Exception:
        pass

    try:
        color_format = run.font.color
        if color_format is not None and getattr(color_format, "type", None) == MSO_COLOR_TYPE.SCHEME:
            theme_color = getattr(color_format, "theme_color", None)
            theme_name = getattr(theme_color, "name", "")
            if theme_name and theme_map:
                theme_key = {
                    "TEXT_1": "tx1",
                    "TEXT_2": "tx2",
                    "BACKGROUND_1": "bg1",
                    "BACKGROUND_2": "bg2",
                    "DARK_1": "dk1",
                    "DARK_2": "dk2",
                    "LIGHT_1": "lt1",
                    "LIGHT_2": "lt2",
                    "FOLLOWED_HYPERLINK": "folHlink",
                    "HYPERLINK": "hlink",
                }.get(theme_name, theme_name.lower().replace("_", ""))
                theme_key = _resolve_scheme_key(theme_key, color_map)
                hex_color = theme_map.get(theme_key, "")
                if hex_color:
                    return hex_color
    except Exception:
        pass

    try:
        color = run.font.color.rgb
        if color:
            return _rgb_to_hex(color)
    except Exception:
        pass

    hex_color = _extract_inherited_text_hex_color(run, para, shape, slide, theme_map, color_map)
    if hex_color:
        return hex_color

    return ""


def _para_to_html(para, shape, slide, theme_map=None, color_map=None) -> str:
    """Convert a pptx paragraph to inline HTML, preserving rich formatting."""
    parts = []
    for run in para.runs:
        text = run.text
        if not text:
            continue
        style_parts = []
        try:
            if run.font.bold:
                style_parts.append("font-weight:bold")
        except Exception:
            pass
        try:
            if run.font.italic:
                style_parts.append("font-style:italic")
        except Exception:
            pass
            
        decorations = []
        try:
            if run.font.underline:
                decorations.append("underline")
        except Exception:
            pass
        try:
            if run.font.strikethrough:
                decorations.append("line-through")
        except Exception:
            pass
        if decorations:
            style_parts.append(f"text-decoration:{' '.join(decorations)}")

        try:
            size = run.font.size
            if size:
                style_parts.append(f"font-size:calc(var(--canvas-scale, 1) * {round(size / 12700 * 1.333, 1)}px)")
        except Exception:
            pass
            
        font_family = _extract_run_font_family(run, para)
        if font_family != "inherit":
            style_parts.append(f"font-family:{font_family}")

        char_spacing = _extract_run_char_spacing(run)
        if char_spacing > 0:
            style_parts.append(f"letter-spacing:{char_spacing}pt")

        hex_color = _extract_run_hex_color(run, para, shape, slide, theme_map, color_map)
        if hex_color:
            style_parts.append(f"color:{hex_color}")

        escaped = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        
        if style_parts:
            run_html = f'<span style="{"; ".join(style_parts)}">{escaped}</span>'
        else:
            run_html = escaped
            
        baseline = _extract_run_baseline(run)
        if baseline == "super":
            run_html = f"<sup>{run_html}</sup>"
        elif baseline == "sub":
            run_html = f"<sub>{run_html}</sub>"
            
        href = None
        try:
            if run.hyperlink and run.hyperlink.address:
                href = run.hyperlink.address
        except Exception:
            pass
            
        if href:
            run_html = f'<a href="{href}" target="_blank" style="color: #3b82f6; text-decoration: underline;">{run_html}</a>'
            
        parts.append(run_html)

    if not parts:
        try:
            raw_text = "".join(t_el.text or "" for t_el in para._p.findall(f".//{qn('a:t')}"))
            if raw_text:
                return raw_text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        except Exception:
            pass

    return "".join(parts)


def _paragraph_html_style(para, font_size=16) -> str:
    align = _extract_paragraph_alignment(para)
    line_spacing = _extract_paragraph_line_spacing(para, font_size)
    styles = ["margin:0"]
    if align != "left":
        styles.append(f"text-align:{align}")
    if line_spacing != 1.5:
        styles.append(f"line-height:{line_spacing}")
    return f' style="{";".join(styles)}"' if styles else ""


def _paragraph_font_size_px(para) -> int:
    for run in para.runs:
        try:
            if run.font.size:
                return int(run.font.size / 12700 * 1.333)
        except Exception:
            pass
    return 16


def _text_frame_to_html(tf, shape, slide, theme_map=None, color_map=None) -> str:
    """Convert an entire TextFrame to HTML, preserving rich text and PPTX list semantics."""
    paragraphs_html = []
    open_list = None

    def close_list():
        nonlocal open_list
        if open_list:
            paragraphs_html.append(f"</{open_list}>")
            open_list = None

    for p in tf.paragraphs:
        if not p.text.strip():
            close_list()
            paragraphs_html.append('<p style="margin:0">&nbsp;</p>')
            continue

        is_numbered = _is_numbered_list(p)
        is_bullet = _is_bullet_list(p)
        para_html = _para_to_html(p, shape, slide, theme_map, color_map)

        if is_numbered or is_bullet:
            tag = "ol" if is_numbered else "ul"
            if open_list != tag:
                close_list()
                level = _get_indent_level(p)
                margin_left = max(18, 18 + level * 18)
                paragraphs_html.append(
                    f'<{tag} style="margin:0 0 6px {margin_left}px;padding-left:18px;list-style-position:outside;">'
                )
                open_list = tag
            style_attr = _paragraph_html_style(p, _paragraph_font_size_px(p))
            paragraphs_html.append(f"<li{style_attr}>{para_html}</li>")
        else:
            close_list()
            style_attr = _paragraph_html_style(p, _paragraph_font_size_px(p))
            paragraphs_html.append(f"<p{style_attr}>{para_html}</p>")

    close_list()
    return "\n".join(paragraphs_html)



def _is_numbered_list(para) -> bool:
    """Detect if a paragraph is in a numbered list via pptx XML."""
    try:
        pPr = para._p.find(qn("a:pPr"))
        if pPr is not None:
            buAutoNum = pPr.find(qn("a:buAutoNum"))
            if buAutoNum is not None:
                return True
    except Exception:
        pass
    return False


def _is_bullet_list(para) -> bool:
    """Detect if a paragraph has a bullet character (non-auto-num)."""
    try:
        pPr = para._p.find(qn("a:pPr"))
        if pPr is not None:
            buNone = pPr.find(qn("a:buNone"))
            if buNone is not None:
                return False
            buChar = pPr.find(qn("a:buChar"))
            buFont = pPr.find(qn("a:buFont"))
            if buChar is not None or buFont is not None:
                return True
    except Exception:
        pass
    return False


def _get_indent_level(para) -> int:
    try:
        pPr = para._p.find(qn("a:pPr"))
        if pPr is not None:
            lvl = pPr.get("lvl")
            if lvl:
                return int(lvl)
    except Exception:
        pass
    return 0


# ── Background extraction ────────────────────────────────────────────────────

def _hex_to_rgb_tuple(hex_color: str) -> tuple[int, int, int] | None:
    if not hex_color or len(hex_color) != 7 or not hex_color.startswith("#"):
        return None
    try:
        return (
            int(hex_color[1:3], 16),
            int(hex_color[3:5], 16),
            int(hex_color[5:7], 16),
        )
    except Exception:
        return None


def _interpolate_hex_colors(start_hex: str, end_hex: str, ratio: float) -> str:
    start_rgb = _hex_to_rgb_tuple(start_hex)
    end_rgb = _hex_to_rgb_tuple(end_hex)
    if start_rgb is None:
        return end_hex
    if end_rgb is None:
        return start_hex
    ratio = max(0.0, min(1.0, ratio))
    r = round(start_rgb[0] + (end_rgb[0] - start_rgb[0]) * ratio)
    g = round(start_rgb[1] + (end_rgb[1] - start_rgb[1]) * ratio)
    b = round(start_rgb[2] + (end_rgb[2] - start_rgb[2]) * ratio)
    return f"#{r:02x}{g:02x}{b:02x}"


def _extract_gradient_midpoint_color(grad_fill, theme_map=None, color_map=None, placeholder_hex="") -> str:
    """
    Collapse a gradient into a representative midpoint color.

    CourseForge currently stores one slide background color, so midpoint
    sampling is the closest single-color approximation we can preserve.
    """
    if grad_fill is None:
        return ""

    try:
        gs_lst = grad_fill.find(qn("a:gsLst"))
        if gs_lst is None:
            return ""

        stops = []
        for gs in gs_lst.findall(qn("a:gs")):
            hex_color = _extract_hex_from_color_choice(
                gs,
                theme_map=theme_map,
                color_map=color_map,
                placeholder_hex=placeholder_hex,
            )
            if not hex_color:
                continue
            try:
                pos = int(gs.get("pos", "0"))
            except Exception:
                pos = 0
            stops.append((max(0, min(100000, pos)), hex_color))

        if not stops:
            return ""
        if len(stops) == 1:
            return stops[0][1]

        stops.sort(key=lambda item: item[0])
        target = 50000
        if target <= stops[0][0]:
            return stops[0][1]

        for (start_pos, start_hex), (end_pos, end_hex) in zip(stops, stops[1:]):
            if start_pos <= target <= end_pos:
                if end_pos == start_pos:
                    return end_hex
                ratio = (target - start_pos) / (end_pos - start_pos)
                return _interpolate_hex_colors(start_hex, end_hex, ratio)

        return stops[-1][1]
    except Exception:
        return ""


def _extract_gradient_css(grad_fill, theme_map=None, color_map=None, placeholder_hex="") -> str:
    """Convert OOXML gradient to a CSS linear-gradient or radial-gradient string."""
    if grad_fill is None:
        return ""
    try:
        gs_lst = grad_fill.find(qn("a:gsLst"))
        if gs_lst is None:
            return ""
            
        stops = []
        for gs in gs_lst.findall(qn("a:gs")):
            hex_color = _extract_hex_from_color_choice(
                gs,
                theme_map=theme_map,
                color_map=color_map,
                placeholder_hex=placeholder_hex,
            )
            if not hex_color:
                continue
            try:
                pos = int(gs.get("pos", "0")) / 1000.0
            except Exception:
                pos = 0.0
            stops.append(f"{hex_color} {round(pos, 1)}%")
            
        if not stops:
            return ""
            
        stops_with_pos = []
        for stop in stops:
            try:
                parts = stop.split()
                pos_val = float(parts[1].replace("%", ""))
                stops_with_pos.append((pos_val, stop))
            except Exception:
                stops_with_pos.append((0.0, stop))
        stops_with_pos.sort(key=lambda x: x[0])
        sorted_stops = [x[1] for x in stops_with_pos]
        
        lin = grad_fill.find(qn("a:lin"))
        if lin is not None:
            try:
                ang_val = int(lin.get("ang", "0")) / 60000.0
                css_angle = round((ang_val + 90) % 360)
            except Exception:
                css_angle = 180
            return f"linear-gradient({css_angle}deg, {', '.join(sorted_stops)})"
        else:
            return f"radial-gradient(circle, {', '.join(sorted_stops)})"
    except Exception as err:
        print(f"[pptx_parser] failed to extract CSS gradient: {err}")
    return ""


def _extract_image_fill(blip_fill, owner) -> dict:
    if blip_fill is None or owner is None:
        return {"type": "none", "value": None}
    try:
        blip = blip_fill.find(qn("a:blip"))
        if blip is None:
            return {"type": "none", "value": None}
        r_id = blip.get(qn("r:embed"))
        if not r_id:
            return {"type": "none", "value": None}
        part = owner.part.related_parts.get(r_id)
        if not part:
            return {"type": "none", "value": None}
        blob, mime = _compress_image(part.blob)
        return {"type": "image", "value": _blob_to_data_uri(blob, mime)}
    except Exception:
        return {"type": "none", "value": None}


def _extract_background_from_fill(fill_el, owner=None, theme_map=None, color_map=None, placeholder_hex="") -> dict:
    if fill_el is None:
        return {"type": "none", "value": None}

    local = fill_el.tag.split("}")[-1] if "}" in fill_el.tag else fill_el.tag

    if local == "solidFill":
        hex_color = _extract_hex_from_color_choice(
            fill_el,
            theme_map=theme_map,
            color_map=color_map,
            placeholder_hex=placeholder_hex,
        )
        if hex_color:
            return {"type": "color", "value": hex_color}

    elif local == "gradFill":
        grad_css = _extract_gradient_css(
            fill_el,
            theme_map=theme_map,
            color_map=color_map,
            placeholder_hex=placeholder_hex,
        )
        if grad_css:
            return {"type": "color", "value": grad_css}

    elif local == "blipFill":
        return _extract_image_fill(fill_el, owner)

    return {"type": "none", "value": None}


def _extract_background_from_owner(owner, theme_map=None, color_map=None, theme_bundle=None) -> dict:
    owner_el = _xml_element(owner)
    if owner_el is None:
        return {"type": "none", "value": None}

    try:
        c_sld = owner_el.find(qn("p:cSld"))
        bg_el = (c_sld.find(qn("p:bg")) if c_sld is not None else None) or owner_el.find(qn("p:bg"))
        if bg_el is None:
            return {"type": "none", "value": None}

        bg_pr = bg_el.find(qn("p:bgPr"))
        if bg_pr is not None:
            for fill_tag in ("solidFill", "gradFill", "blipFill"):
                fill_el = bg_pr.find(qn(f"a:{fill_tag}"))
                resolved = _extract_background_from_fill(
                    fill_el,
                    owner=owner,
                    theme_map=theme_map,
                    color_map=color_map,
                )
                if resolved["type"] != "none" and resolved["value"]:
                    return resolved

        bg_ref = bg_el.find(qn("p:bgRef"))
        if bg_ref is not None:
            placeholder_hex = _extract_hex_from_color_choice(
                bg_ref,
                theme_map=theme_map,
                color_map=color_map,
            )
            try:
                idx = int(bg_ref.get("idx", ""))
            except Exception:
                idx = None

            if idx is not None and theme_bundle:
                fill_el = theme_bundle.get("bg_fill_styles", {}).get(idx)
                resolved = _extract_background_from_fill(
                    fill_el,
                    owner=owner,
                    theme_map=theme_map,
                    color_map=color_map,
                    placeholder_hex=placeholder_hex,
                )
                if resolved["type"] != "none" and resolved["value"]:
                    return resolved

            if placeholder_hex:
                return {"type": "color", "value": placeholder_hex}
    except Exception:
        pass

    return {"type": "none", "value": None}


def _extract_slide_background(slide, theme_map=None, color_map=None, theme_bundle=None) -> dict:
    """
    Return background info:  { "type": "color"|"image"|"none", "value": ... }
    """
    owners = [
        slide,
        getattr(slide, "slide_layout", None),
        getattr(getattr(slide, "slide_layout", None), "slide_master", None),
    ]

    for owner in owners:
        if owner is None:
            continue
        resolved = _extract_background_from_owner(
            owner,
            theme_map=theme_map,
            color_map=color_map,
            theme_bundle=theme_bundle,
        )
        if resolved["type"] != "none" and resolved["value"]:
            return resolved

    return {"type": "none", "value": None}


# ── Transition extraction ────────────────────────────────────────────────────

_TRANSITION_NAMES = {
    "blinds": "Blinds", "checker": "Checker", "circle": "Circle",
    "comb": "Comb", "cover": "Cover", "cut": "Cut", "diamond": "Diamond",
    "dissolve": "Dissolve", "fade": "Fade", "newsflash": "Newsflash",
    "plus": "Plus", "pull": "Pull", "push": "Push", "random": "Random",
    "randomBar": "Random Bar", "split": "Split", "strips": "Strips",
    "wedge": "Wedge", "wheel": "Wheel", "wipe": "Wipe", "zoom": "Zoom",
    "fly": "Fly Through", "glitter": "Glitter", "honeycomb": "Honeycomb",
    "morph": "Morph", "origami": "Origami", "pan": "Pan", "peel": "Peel",
    "prestige": "Prestige", "reveal": "Reveal", "ripple": "Ripple",
    "rotate": "Rotate", "shred": "Shred", "switch": "Switch",
    "vortex": "Vortex", "wind": "Wind",
}

def _extract_transition(slide) -> str | None:
    """Return human-readable transition name or None."""
    try:
        spTree = slide._element
        transition_el = spTree.find(f".//{qn('p:transition')}")
        if transition_el is None:
            transition_el = slide._element.find(qn("p:transition"))
        if transition_el is not None:
            for child in transition_el:
                local = child.tag.split("}")[-1] if "}" in child.tag else child.tag
                name = _TRANSITION_NAMES.get(local, local if local else None)
                if name:
                    return name
            return "Transition"
    except Exception:
        pass
    return None


# ── Audio extraction ─────────────────────────────────────────────────────────

_AUDIO_MIMES = {
    "mp3": "audio/mpeg", "wav": "audio/wav", "ogg": "audio/ogg",
    "m4a": "audio/mp4", "aac": "audio/aac", "flac": "audio/flac",
    "wma": "audio/x-ms-wma",
}

_AUDIO_XML_TAGS = {"audioFile", "wavAudioFile", "audioCd"}


def _find_audio_rid(element) -> str | None:
    for el in element.iter():
        local = el.tag.split("}")[-1] if "}" in el.tag else el.tag
        if local in _AUDIO_XML_TAGS:
            rid = el.get(qn("r:link")) or el.get(qn("r:embed"))
            if rid:
                return rid
    return None


def _try_extract_audio_from_shape(shape, slide, slide_w, slide_h,
                                   audio_blocks: list, seen_rids: set) -> None:
    try:
        rid = _find_audio_rid(shape._element)
        if not rid or rid in seen_rids:
            return
        seen_rids.add(rid)

        rel = slide.part.rels.get(rid)

        if rel is None or getattr(rel, "is_external", False):
            print(
                f"[pptx_parser] audio '{getattr(shape, 'name', '?')}' on slide "
                f"uses a linked (external) file (rId={rid}). "
                f"Only embedded audio is supported — re-save the PPTX with "
                f"'Embed media in file' enabled to include this track."
            )
            return

        part = rel.target_part

        ext = part.partname.rsplit(".", 1)[-1].lower()
        mime = _AUDIO_MIMES.get(ext, "audio/mpeg")
        blob = part.blob

        _MAX_INLINE_BYTES = 2 * 1024 * 1024  # 2 MB
        if len(blob) > _MAX_INLINE_BYTES:
            print(
                f"[pptx_parser] audio '{getattr(shape, 'name', '?')}' is "
                f"{len(blob) // 1024} KB. Embedding as a data URI will inflate "
                f"the SCORM JSON payload. Consider using file-based export "
                f"(pass scorm_output_dir to extract_slides) for audio files "
                f"larger than {_MAX_INLINE_BYTES // 1024} KB."
            )

        media_id = hashlib.md5(blob).hexdigest()[:12]

        position = {}
        try:
            position = {
                "x":      _emu_to_pct(_shape_left(shape),   slide_w),
                "y":      _emu_to_pct(_shape_top(shape),    slide_h),
                "width":  _emu_to_pct(_shape_width(shape),  slide_w),
                "height": _emu_to_pct(_shape_height(shape), slide_h),
            }
        except Exception as pos_err:
            print(f"[pptx_parser] could not read position for audio shape "
                  f"'{getattr(shape, 'name', '?')}': {pos_err}")

        audio_blocks.append({
            "id":        _uid("audio"),
            "type":      "audio",
            "label":     getattr(shape, "name", None) or "Audio Track",
            "audioUrl":  _blob_to_data_uri(blob, mime),
            "mediaId":   media_id,
            "autoPlay":  True,
            "loop":      False,
            "controls":  True,
            "mandatory":  False,
            "position":   position,
        })

    except Exception as err:
        print(f"[pptx_parser] failed to extract audio from shape "
              f"'{getattr(shape, 'name', '?')}': {err}")


def _extract_embedded_audio(slide, slide_w: int, slide_h: int) -> list:
    audio_blocks: list = []
    seen_rids: set = set()

    try:
        for shape in slide.shapes:
            _try_extract_audio_from_shape(
                shape, slide, slide_w, slide_h, audio_blocks, seen_rids
            )
    except Exception as err:
        print(f"[pptx_parser] slide-level audio scan failed: {err}")

    return audio_blocks


def _flatten_group_shapes(shape, parent_box=None) -> list:
    """Recursively flatten groups while preserving slide-coordinate geometry."""
    flat_list = []
    if not hasattr(shape, "shape_type"):
        return flat_list

    current_box = {
        "left": _shape_left(shape),
        "top": _shape_top(shape),
        "width": _shape_width(shape),
        "height": _shape_height(shape),
    }
    if parent_box is not None:
        current_box = _apply_group_transform_box(current_box, parent_box)

    if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
        try:
            group_transform = _read_group_transform(shape)
            group_box = None
            if group_transform:
                transformed_group = _apply_group_transform_box(
                    {
                        "left": group_transform["x"],
                        "top": group_transform["y"],
                        "width": group_transform["cx"],
                        "height": group_transform["cy"],
                    },
                    parent_box,
                )
                group_box = {
                    "x": transformed_group["left"],
                    "y": transformed_group["top"],
                    "cx": transformed_group["width"],
                    "cy": transformed_group["height"],
                    "ch_x": group_transform["ch_x"],
                    "ch_y": group_transform["ch_y"],
                    "ch_cx": group_transform["ch_cx"],
                    "ch_cy": group_transform["ch_cy"],
                }
            for sub_shape in shape.shapes:
                flat_list.extend(_flatten_group_shapes(sub_shape, group_box))
        except Exception:
            pass
    else:
        if parent_box is not None:
            try:
                shape._cf_abs_left = current_box["left"]
                shape._cf_abs_top = current_box["top"]
                shape._cf_abs_width = current_box["width"]
                shape._cf_abs_height = current_box["height"]
            except Exception:
                pass
        flat_list.append(shape)
    return flat_list


# ── Table extraction ─────────────────────────────────────────────────────────

def _extract_table(shape) -> dict | None:
    """Convert a pptx table shape to a CourseForge table block."""
    try:
        table = shape.table
        headers = []
        rows = []
        for row_idx, row in enumerate(table.rows):
            cells = [cell.text_frame.text.strip() if cell.text_frame else "" for cell in row.cells]
            if row_idx == 0:
                headers = cells
            else:
                rows.append(cells)
        if not headers:
            return None
        return {
            "id": _uid("table"),
            "type": "table",
            "headers": headers,
            "rows": rows,
        }
    except Exception:
        return None


def _table_to_html(shape, theme_map=None, color_map=None) -> str:
    """Convert a pptx table to a clean, styled HTML table string."""
    try:
        if not hasattr(shape, "has_table") or not shape.has_table:
            return ""
        table = shape.table
        html_parts = ["<table style='width:100%; border-collapse:collapse; table-layout:fixed; font-family:inherit; font-size:calc(var(--canvas-scale, 1) * 13px);'>"]
        for row_idx, row in enumerate(table.rows):
            html_parts.append("<tr>")
            for col_idx, cell in enumerate(row.cells):
                align = "left"
                if cell.text_frame and cell.text_frame.paragraphs:
                    align = _extract_paragraph_alignment(cell.text_frame.paragraphs[0])
                cell_html = ""
                if cell.text_frame:
                    cell_html = _text_frame_to_html(cell.text_frame, shape, None, theme_map, color_map)
                cell_bg = ""
                if hasattr(cell, "fill") and cell.fill:
                    bg_color = _extract_shape_fill_color(cell, theme_map, color_map)
                    if bg_color:
                        cell_bg = f"background-color: {bg_color};"
                style = f"padding: 6px 8px; border: 1px solid #d1d5db; {cell_bg} text-align: {align}; overflow: hidden; word-break: break-word;"
                if row_idx == 0:
                    html_parts.append(f"<th style='{style} font-weight: bold; background-color: #f3f4f6;'>{cell_html}</th>")
                else:
                    html_parts.append(f"<td style='{style}'>{cell_html}</td>")
            html_parts.append("</tr>")
        html_parts.append("</table>")
        return "".join(html_parts)
    except Exception as err:
        print(f"[pptx_parser] failed to convert table to html: {err}")
        return ""


def _chart_to_html(shape) -> str:
    """Attempt to parse chart data and return a styled HTML/SVG chart representation."""
    try:
        if not hasattr(shape, "has_chart") or not shape.has_chart:
            return ""
        chart = shape.chart
        title = "Chart"
        if chart.has_title and chart.chart_title and chart.chart_title.text_frame:
            title = chart.chart_title.text_frame.text or "Chart"
        
        categories = list(chart.plots[0].categories)
        series_list = chart.series
        
        html = [f"<div style='font-family:inherit; padding:12px; background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; height:100%; box-sizing:border-box; display:flex; flex-direction:column;'>"]
        html.append(f"<div style='font-weight:bold; margin-bottom:8px; text-align:center;'>{title}</div>")
        html.append("<div style='flex:1; display:flex; flex-direction:column; justify-content:center; gap:8px;'>")
        
        max_val = 0.0001
        for s in series_list:
            for v in s.values:
                if v is not None:
                    max_val = max(max_val, float(v))
                    
        for idx, cat in enumerate(categories):
            cat_name = str(cat.label) if hasattr(cat, 'label') else str(cat)
            val = 0.0
            if len(series_list) > 0 and idx < len(series_list[0].values):
                val_raw = series_list[0].values[idx]
                if val_raw is not None:
                    val = float(val_raw)
            
            pct = min(100, max(5, int((val / max_val) * 100)))
            
            html.append("<div style='display:flex; align-items:center; gap:8px;'>")
            html.append(f"<div style='width:30%; font-size:10px; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;'>{cat_name}</div>")
            html.append(f"<div style='flex:1; background:#e5e7eb; height:10px; border-radius:3px; overflow:hidden;'>")
            html.append(f"<div style='background:#3b82f6; width:{pct}%; height:100%; border-radius:3px;'></div>")
            html.append("</div>")
            html.append(f"<div style='width:15%; font-size:10px; font-weight:bold;'>{round(val, 1)}</div>")
            html.append("</div>")
            
        html.append("</div></div>")
        return "".join(html)
    except Exception as err:
        print(f"[pptx_parser] chart parsing failed: {err}")
        return "<div style='padding:10px; background:#f3f4f6; text-align:center; font-size:12px;'>[Chart Element]</div>"


def _smartart_to_html(shape) -> str:
    """Extract text from SmartArt shape and render it in a clean card layout."""
    try:
        xml_el = shape._element
        texts = []
        for t_el in xml_el.findall(".//a:t", namespaces=xml_el.nsmap):
            t_text = t_el.text.strip() if t_el.text else ""
            if t_text and t_text not in texts:
                texts.append(t_text)
                
        if not texts:
            return "<div style='padding:15px; background:#f3f4f6; text-align:center; font-size:12px; border-radius:6px;'>[SmartArt Element]</div>"
            
        html = ["<div style='font-family:inherit; padding:12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; height:100%; box-sizing:border-box; display:flex; flex-wrap:wrap; gap:8px; justify-content:center; align-items:center;'>"]
        for txt in texts[:6]:
            html.append(f"<div style='flex:1; min-width:80px; max-width:150px; padding:10px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; box-shadow:0 1px 3px rgba(0,0,0,0.05); text-align:center; font-size:11px; font-weight:500;'>{txt}</div>")
        html.append("</div>")
        return "".join(html)
    except Exception as err:
        print(f"[pptx_parser] SmartArt parsing failed: {err}")
        return "<div style='padding:15px; background:#f3f4f6; text-align:center; font-size:12px; border-radius:6px;'>[SmartArt Element]</div>"


def _extract_video_blob(shape, slide) -> tuple[bytes, str, str] | None:
    """Extract video media blob, file extension, and mime-type from a media shape."""
    try:
        xml_el = shape._element
        rId = None
        
        for video_tag in ("a:videoFile", "a:quickTimeFile", "p:videoFile"):
            el = xml_el.find(f".//{qn(video_tag)}")
            if el is not None:
                rId = el.get(qn("r:link")) or el.get(qn("r:embed"))
                if rId:
                    break
                    
        if not rId:
            for attr in ("link", "embed"):
                for el in xml_el.findall(f".//*[@{qn('r:' + attr)}]"):
                    local_tag = el.tag.split("}")[-1] if "}" in el.tag else el.tag
                    if "video" in local_tag.lower() or "media" in local_tag.lower():
                        rId = el.get(qn("r:" + attr))
                        break
                if rId:
                    break
                    
        if rId and rId in slide.part.rels:
            target_part = slide.part.rels[rId].target_part
            blob = target_part.blob
            ext = target_part.partname.ext.lower().replace(".", "") or "mp4"
            mime = f"video/{ext}" if ext != "mov" else "video/quicktime"
            return blob, ext, mime
    except Exception as err:
        print(f"[pptx_parser] failed to extract video blob: {err}")
    return None


# ── Shape-level text parsing (rich text, lists) ──────────────────────────────

def _extract_text_shapes(shape, slide, theme_map=None, color_map=None) -> list:
    if not hasattr(shape, "text_frame"):
        return []

    tf = shape.text_frame
    paragraphs = [p for p in tf.paragraphs if p.text.strip()]
    if not paragraphs:
        return []

    is_title = (
        getattr(shape, "is_placeholder", False)
        and shape.placeholder_format is not None
        and shape.placeholder_format.idx == 0
    )
    if is_title:
        return []

    is_all_bullets = all(_is_bullet_list(p) or _is_numbered_list(p) for p in paragraphs)

    if is_all_bullets and len(paragraphs) > 1:
        items = [p.text.strip() for p in paragraphs if p.text.strip()]
        return [{
            "id": _uid("list"),
            "type": "list",
            "items": items,
        }]

    html_parts = []
    for para in paragraphs:
        para_html = _para_to_html(para, shape, slide, theme_map, color_map)
        if not para_html.strip():
            continue
        try:
            sz = para.runs[0].font.size if para.runs else None
            if sz and sz / 12700 >= 28:
                html_parts.append(f"<h2 style='margin:0 0 8px'>{para_html}</h2>")
                continue
        except Exception:
            pass
        html_parts.append(f"<p style='margin:0 0 6px'>{para_html}</p>")

    if not html_parts:
        return []

    return [{
        "id": _uid("text"),
        "type": "text",
        "content": "".join(html_parts),
    }]


# ── Speaker notes ────────────────────────────────────────────────────────────

def _extract_notes(slide) -> str | None:
    try:
        notes_slide = slide.notes_slide
        tf = notes_slide.notes_text_frame
        text = tf.text.strip()
        if text:
            return text
    except Exception:
        pass
    return None


def _extract_shape_fill_color(shape, theme_map=None, color_map=None, allow_gradient=False) -> str:
    """Extract standard shape fill color, mapping theme/scheme colors as needed."""
    try:
        if not hasattr(shape, "fill") or shape.fill is None:
            return ""
        fill = shape.fill
        fill_type = fill.type
        if fill_type is not None and str(fill_type) in ("SOLID", "1"):
            try:
                color = fill.fore_color.rgb
                hex_color = _rgb_to_hex(color)
                if hex_color:
                    return hex_color
            except Exception:
                pass
        try:
            spPr = shape._element.find(qn("p:spPr"))
            if spPr is not None:
                solidFill = spPr.find(qn("a:solidFill"))
                if solidFill is not None:
                    hex_color = _extract_hex_from_color_choice(solidFill, theme_map, color_map)
                    if hex_color:
                        return hex_color
                gradFill = spPr.find(qn("a:gradFill"))
                if gradFill is not None:
                    if allow_gradient:
                        grad_css = _extract_gradient_css(gradFill, theme_map, color_map)
                        if grad_css:
                            return grad_css
                    hex_color = _extract_gradient_midpoint_color(gradFill, theme_map, color_map)
                    if hex_color:
                        return hex_color
        except Exception:
            pass
    except Exception:
        pass
    return ""


def _extract_canvas_text_item_data(shape, slide, slide_w, slide_h, z_index, theme_map=None, color_map=None) -> dict | None:
    """Extract text from shape as a canvas text element with resolved font sizes, colors, and contentHtml."""
    if not hasattr(shape, "text_frame") or shape.text_frame is None:
        return None
    tf = shape.text_frame
    paragraphs = [p for p in tf.paragraphs if p.text.strip()]
    if not paragraphs:
        return None

    text_content = "\n".join(p.text for p in paragraphs)

    # Resolve fallback typography attributes (from the first run of the first paragraph)
    font_size = 16
    color = "#111827"
    font_family = "inherit"
    font_weight = "normal"
    font_style = "normal"
    text_align = "left"
    line_spacing = 1.5
    letter_spacing = 0
    text_decoration = "none"

    p0 = paragraphs[0]
    text_align = _extract_paragraph_alignment(p0)
    line_spacing = _extract_paragraph_line_spacing(p0)
    
    if p0.runs:
        run0 = p0.runs[0]
        if run0.font.size:
            font_size = int(run0.font.size / 12700 * 1.333)
        hex_col = _extract_run_hex_color(run0, p0, shape, slide, theme_map, color_map)
        if hex_col:
            color = hex_col
        font_family = _extract_run_font_family(run0, p0)
        try:
            if run0.font.bold:
                font_weight = "bold"
        except Exception:
            pass
        try:
            if run0.font.italic:
                font_style = "italic"
        except Exception:
            pass
        try:
            if run0.font.underline:
                text_decoration = "underline"
        except Exception:
            pass
        letter_spacing = _extract_run_char_spacing(run0)

    x = _emu_to_pct(_shape_left(shape), slide_w)
    y = _emu_to_pct(_shape_top(shape), slide_h)
    w = _emu_to_pct(_shape_width(shape), slide_w)
    h = _emu_to_pct(_shape_height(shape), slide_h)

    # Extract outline border and shadow of the text box itself (if present)
    border_info = _extract_shape_border(shape, theme_map, color_map)
    shadow_info = _extract_shape_shadow(shape, theme_map, color_map)
    opacity = _extract_shape_opacity(shape)

    return {
        "id": _uid("canvasitem"),
        "type": "text",
        "zIndex": z_index,
        "x": x,
        "y": y,
        "w": w,
        "h": h,
        "rotation": _extract_shape_rotation(shape),
        "color": color,
        "text": text_content,
        "contentHtml": _text_frame_to_html(tf, shape, slide, theme_map, color_map),
        "fontSize": font_size,
        "fontFamily": font_family,
        "fontWeight": font_weight,
        "fontStyle": font_style,
        "textDecoration": text_decoration,
        "textAlign": text_align,
        "lineHeight": line_spacing,
        "letterSpacing": letter_spacing,
        # Borders and shadows on the text box:
        "strokeColor": border_info["strokeColor"],
        "strokeWidth": border_info["strokeWidth"],
        "borderStyle": border_info["borderStyle"],
        "opacity": opacity,
        "shadowOffsetX": shadow_info["shadowOffsetX"],
        "shadowOffsetY": shadow_info["shadowOffsetY"],
        "shadowBlur": shadow_info["shadowBlur"],
        "shadowColor": shadow_info["shadowColor"],
        "boxBg": "#ffffff",
        "boxBgOpacity": 0,
    }



def _extract_table_as_plain_text(shape) -> str | None:
    """Extract a PPTX table as a clean pipe-separated plain text string."""
    try:
        table = shape.table
        lines = []
        for row in table.rows:
            cells = [cell.text_frame.text.strip() if cell.text_frame else "" for cell in row.cells]
            lines.append(" | ".join(cells))
        return "\n".join(lines)
    except Exception:
        return None


# ── Main entry point ─────────────────────────────────────────────────────────

async def extract_slides(file_bytes: bytes):
    prs = Presentation(io.BytesIO(file_bytes))

    # 1. Build the dynamic theme color map for this specific presentation
    default_theme_map = _build_theme_color_map(prs)

    # Slide dimensions in EMU — needed to convert shape positions to percentages.
    slide_w = prs.slide_width
    slide_h = prs.slide_height

    blocks = []

    for i, slide in enumerate(prs.slides):
        slide_title = f"Slide {i + 1}"
        items = []
        z_index = 100
        color_map = _get_effective_color_map(slide)
        slide_theme_bundle = _get_cached_theme_bundle(_get_theme_part_for_slide(slide))
        theme_map = slide_theme_bundle.get("colors") or default_theme_map

        # ── Determine slide title from title placeholder ──────────────────────
        for shape in slide.shapes:
            if (
                getattr(shape, "is_placeholder", False)
                and shape.placeholder_format is not None
                and shape.placeholder_format.idx == 0
                and hasattr(shape, "text")
                and shape.text.strip()
            ):
                slide_title = shape.text.strip()
                break

        # ── Background ────────────────────────────────────────────────────────
        # Use the slide's own master theme bundle so multi-master decks keep
        # their real accent/background colors instead of borrowing another theme.
        bg = _extract_slide_background(slide, theme_map, color_map, slide_theme_bundle)

        # ── Transition ────────────────────────────────────────────────────────
        transition = _extract_transition(slide)

        # ── Slide transition canvas item ──────────────────────────────────────
        if transition:
            items.append({
                "id": _uid("canvasitem"),
                "type": "text",
                "zIndex": 9999,
                "x": 2.0,
                "y": 2.0,
                "w": 30.0,
                "h": 6.0,
                "rotation": 0,
                "color": "#8b1a1a",
                "text": f"▶ TRANSITION: {transition}",
                "fontSize": 10,
                "fontFamily": "inherit",
                "fontWeight": "bold",
                "fontStyle": "normal",
                "textDecoration": "none",
                "textAlign": "left",
                "lineHeight": 1.5,
                "letterSpacing": 0,
                "boxBg": "#fff5f5",
                "boxBgOpacity": 100,
            })

        # ── Embedded audio ────────────────────────────────────────────────────
        audio_blocks = _extract_embedded_audio(slide, slide_w, slide_h)
        bg_audio = None
        if audio_blocks:
            first_audio = audio_blocks[0]
            bg_audio = {
                "url": first_audio["audioUrl"],
                "name": first_audio.get("label") or "Audio Track",
                "mediaId": first_audio.get("mediaId")
            }

        # ── Flatten slide shapes to support groups recursively ────────────────
        all_shapes = []
        
        # 1. Master shapes (lowest z-index: 0 to 49)
        master_z = 0
        try:
            for shape in slide.slide_layout.slide_master.shapes:
                if getattr(shape, "is_placeholder", False):
                    continue
                flat_shapes = _flatten_group_shapes(shape)
                for s in flat_shapes:
                    s._master_z_index = master_z
                    all_shapes.append(s)
                    master_z = min(49, master_z + 1)
        except Exception:
            pass

        # 2. Layout shapes (middle z-index: 50 to 99)
        layout_z = 50
        try:
            for shape in slide.slide_layout.shapes:
                if getattr(shape, "is_placeholder", False):
                    continue
                flat_shapes = _flatten_group_shapes(shape)
                for s in flat_shapes:
                    s._layout_z_index = layout_z
                    all_shapes.append(s)
                    layout_z = min(99, layout_z + 1)
        except Exception:
            pass

        # 3. Slide shapes (highest z-index: z_index starts at 100)
        for shape in slide.shapes:
            all_shapes.extend(_flatten_group_shapes(shape))

        # ── Per-shape extraction ──────────────────────────────────────────────
        for shape in all_shapes:
            # Resolve Z-Index
            shape_z = z_index
            is_slide_shape = True
            if hasattr(shape, "_master_z_index"):
                shape_z = getattr(shape, "_master_z_index")
                is_slide_shape = False
            elif hasattr(shape, "_layout_z_index"):
                shape_z = getattr(shape, "_layout_z_index")
                is_slide_shape = False

            # --- Lines / connector arrows ---
            if _is_line_shape(shape):
                border_info = _extract_shape_border(shape, theme_map, color_map)
                arrow_flags = _extract_line_arrow_flags(shape)
                line_points = _extract_line_points(shape)
                stroke_width = border_info.get("strokeWidth", 0) or 1.5
                items.append({
                    "id": _uid("canvasitem"),
                    "type": "line",
                    "zIndex": shape_z,
                    "x": _emu_to_pct(_shape_left(shape), slide_w),
                    "y": _emu_to_pct(_shape_top(shape), slide_h),
                    "w": max(_emu_to_pct(_shape_width(shape), slide_w), 0.1),
                    "h": max(_emu_to_pct(_shape_height(shape), slide_h), 0.1),
                    "rotation": _extract_shape_rotation(shape),
                    "color": "transparent",
                    "strokeColor": border_info.get("strokeColor") or "#111827",
                    "strokeWidth": stroke_width,
                    "borderStyle": border_info.get("borderStyle") or "solid",
                    "opacity": _extract_shape_opacity(shape),
                    **line_points,
                    **arrow_flags,
                })
                if is_slide_shape:
                    z_index += 1
                continue

            # --- Table ---
            if shape.shape_type == MSO_SHAPE_TYPE.TABLE:
                table_html = _table_to_html(shape, theme_map, color_map)
                if table_html:
                    items.append({
                        "id": _uid("canvasitem"),
                        "type": "text",
                        "zIndex": shape_z,
                        "x": _emu_to_pct(_shape_left(shape), slide_w),
                        "y": _emu_to_pct(_shape_top(shape), slide_h),
                        "w": _emu_to_pct(_shape_width(shape), slide_w),
                        "h": _emu_to_pct(_shape_height(shape), slide_h),
                        "rotation": _extract_shape_rotation(shape),
                        "color": "#111827",
                        "text": "",
                        "contentHtml": table_html,
                        "fontSize": 14,
                        "fontFamily": "inherit",
                        "fontWeight": "normal",
                        "fontStyle": "normal",
                        "textDecoration": "none",
                        "textAlign": "left",
                        "lineHeight": 1.5,
                        "letterSpacing": 0,
                        "boxBg": "#ffffff",
                        "boxBgOpacity": 0,
                    })
                    if is_slide_shape:
                        z_index += 1
                continue

            # --- Image / Picture ---
            image_blob = None
            if shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
                if _find_audio_rid(shape._element):
                    continue
                image_blob = shape.image.blob
            elif (
                getattr(shape, "is_placeholder", False)
                and hasattr(shape, "image")
            ):
                try:
                    image_blob = shape.image.blob
                except (AttributeError, Exception):
                    pass

            if image_blob:
                compressed, content_type = _compress_image(image_blob)
                data_uri = _blob_to_data_uri(compressed, content_type)
                alt_text = ""
                try:
                    alt_text = shape.name or ""
                except Exception:
                    pass
                items.append({
                    "id": _uid("canvasitem"),
                    "type": "image",
                    "zIndex": shape_z,
                    "x": _emu_to_pct(_shape_left(shape), slide_w),
                    "y": _emu_to_pct(_shape_top(shape), slide_h),
                    "w": _emu_to_pct(_shape_width(shape), slide_w),
                    "h": _emu_to_pct(_shape_height(shape), slide_h),
                    "rotation": _extract_shape_rotation(shape),
                    "src": data_uri,
                })
                if is_slide_shape:
                    z_index += 1
                continue

            # --- Chart ---
            if hasattr(shape, "has_chart") and shape.has_chart:
                chart_html = _chart_to_html(shape)
                if chart_html:
                    items.append({
                        "id": _uid("canvasitem"),
                        "type": "text",
                        "zIndex": shape_z,
                        "x": _emu_to_pct(_shape_left(shape), slide_w),
                        "y": _emu_to_pct(_shape_top(shape), slide_h),
                        "w": _emu_to_pct(_shape_width(shape), slide_w),
                        "h": _emu_to_pct(_shape_height(shape), slide_h),
                        "rotation": _extract_shape_rotation(shape),
                        "color": "#111827",
                        "text": "",
                        "contentHtml": chart_html,
                        "fontSize": 14,
                        "fontFamily": "inherit",
                        "fontWeight": "normal",
                        "fontStyle": "normal",
                        "textDecoration": "none",
                        "textAlign": "left",
                        "lineHeight": 1.5,
                        "letterSpacing": 0,
                        "boxBg": "#ffffff",
                        "boxBgOpacity": 0,
                    })
                    if is_slide_shape:
                        z_index += 1
                continue

            # --- SmartArt ---
            if shape.shape_type == MSO_SHAPE_TYPE.IGX_GRAPHIC:
                smartart_html = _smartart_to_html(shape)
                if smartart_html:
                    items.append({
                        "id": _uid("canvasitem"),
                        "type": "text",
                        "zIndex": shape_z,
                        "x": _emu_to_pct(_shape_left(shape), slide_w),
                        "y": _emu_to_pct(_shape_top(shape), slide_h),
                        "w": _emu_to_pct(_shape_width(shape), slide_w),
                        "h": _emu_to_pct(_shape_height(shape), slide_h),
                        "rotation": _extract_shape_rotation(shape),
                        "color": "#111827",
                        "text": "",
                        "contentHtml": smartart_html,
                        "fontSize": 14,
                        "fontFamily": "inherit",
                        "fontWeight": "normal",
                        "fontStyle": "normal",
                        "textDecoration": "none",
                        "textAlign": "left",
                        "lineHeight": 1.5,
                        "letterSpacing": 0,
                        "boxBg": "#ffffff",
                        "boxBgOpacity": 0,
                    })
                    if is_slide_shape:
                        z_index += 1
                continue

            # --- Skip MEDIA shapes ---
            if shape.shape_type == MSO_SHAPE_TYPE.MEDIA:
                continue

            # --- Shape / Text box ---
            is_geom_shape = False
            geom_shape_type = None
            try:
                if shape.shape_type == MSO_SHAPE_TYPE.AUTO_SHAPE:
                    ast = shape.auto_shape_type
                    SHAPE_MAPPING = {
                        MSO_SHAPE.RECTANGLE: 'rect',
                        MSO_SHAPE.ROUNDED_RECTANGLE: 'rect',
                        MSO_SHAPE.OVAL: 'circle',
                        MSO_SHAPE.ISOSCELES_TRIANGLE: 'triangle',
                        MSO_SHAPE.RIGHT_TRIANGLE: 'triangle',
                        MSO_SHAPE.RIGHT_ARROW: 'arrow-right',
                        MSO_SHAPE.UP_ARROW: 'arrow-up',
                        MSO_SHAPE.STAR_5_POINT: 'star',
                        MSO_SHAPE.HEXAGON: 'hexagon',
                        MSO_SHAPE.DIAMOND: 'diamond',
                        MSO_SHAPE.PENTAGON: 'pentagon',
                        MSO_SHAPE.RECTANGULAR_CALLOUT: 'speech-bubble',
                        MSO_SHAPE.ROUNDED_RECTANGULAR_CALLOUT: 'speech-bubble',
                        MSO_SHAPE.WAVE: 'banner',
                        MSO_SHAPE.DOUBLE_WAVE: 'banner',
                    }
                    if ast in SHAPE_MAPPING:
                        geom_shape_type = SHAPE_MAPPING[ast]
                        is_geom_shape = True
                    else:
                        geom_shape_type = 'rect'
                        is_geom_shape = True
            except Exception:
                pass

            has_text = False
            if hasattr(shape, "text_frame"):
                tf = shape.text_frame
                paragraphs = [p for p in tf.paragraphs if p.text.strip()]
                if paragraphs:
                    has_text = True

            if is_geom_shape:
                fill_color = _extract_shape_fill_color(shape, theme_map, color_map, allow_gradient=(geom_shape_type in ('rect', 'circle')))
                border_info = _extract_shape_border(shape, theme_map, color_map)
                
                has_visible_fill = bool(fill_color)
                has_visible_border = border_info and border_info.get("strokeWidth", 0) > 0 and border_info.get("strokeColor") != "none"
                
                if has_visible_fill or has_visible_border:
                    if not fill_color:
                        fill_color = "transparent"
                        
                    shadow_info = _extract_shape_shadow(shape, theme_map, color_map)
                    opacity = _extract_shape_opacity(shape)
                    border_radius = _extract_shape_border_radius(shape)

                    items.append({
                        "id": _uid("canvasitem"),
                        "type": geom_shape_type,
                        "zIndex": shape_z,
                        "x": _emu_to_pct(_shape_left(shape), slide_w),
                        "y": _emu_to_pct(_shape_top(shape), slide_h),
                        "w": _emu_to_pct(_shape_width(shape), slide_w),
                        "h": _emu_to_pct(_shape_height(shape), slide_h),
                        "rotation": _extract_shape_rotation(shape),
                        "color": fill_color,
                        # Styling borders, opacity, radius, shadow:
                        "strokeColor": border_info["strokeColor"],
                        "strokeWidth": border_info["strokeWidth"],
                        "borderStyle": border_info["borderStyle"],
                        "opacity": opacity,
                        "borderRadius": border_radius,
                        "shadowOffsetX": shadow_info["shadowOffsetX"],
                        "shadowOffsetY": shadow_info["shadowOffsetY"],
                        "shadowBlur": shadow_info["shadowBlur"],
                        "shadowColor": shadow_info["shadowColor"],
                    })

                    if has_text:
                        text_item = _extract_canvas_text_item_data(shape, slide, slide_w, slide_h, shape_z + 1, theme_map, color_map)
                        if text_item:
                            items.append(text_item)
                            if is_slide_shape:
                                z_index += 2
                        else:
                            if is_slide_shape:
                                z_index += 1
                    else:
                        if is_slide_shape:
                            z_index += 1
                else:
                    if has_text:
                        text_item = _extract_canvas_text_item_data(shape, slide, slide_w, slide_h, shape_z, theme_map, color_map)
                        if text_item:
                            items.append(text_item)
                            if is_slide_shape:
                                z_index += 1

            elif has_text:
                text_item = _extract_canvas_text_item_data(shape, slide, slide_w, slide_h, shape_z, theme_map, color_map)
                if text_item:
                    items.append(text_item)
                    if is_slide_shape:
                        z_index += 1

        # ── Slide-level video extraction ──────────────────────────────────────
        slide_video_uri = None
        for shape in all_shapes:
            if shape.shape_type == MSO_SHAPE_TYPE.MEDIA or (hasattr(shape, "media_format") and shape.media_format):
                video_info = _extract_video_blob(shape, slide)
                if video_info:
                    blob, ext, mime = video_info
                    slide_video_uri = _blob_to_data_uri(blob, mime)
                    break

        # ── Speaker notes → appended as a styled text box canvas item ────────
        notes_text = _extract_notes(slide)
        if notes_text:
            items.append({
                "id": _uid("canvasitem"),
                "type": "text",
                "zIndex": z_index,
                "x": 5.0,
                "y": 82.0,
                "w": 90.0,
                "h": 15.0,
                "rotation": 0,
                "color": "#555555",
                "text": f"SPEAKER NOTES:\n{notes_text}",
                "fontSize": 12,
                "fontFamily": "inherit",
                "fontWeight": "normal",
                "fontStyle": "normal",
                "textDecoration": "none",
                "textAlign": "left",
                "lineHeight": 1.5,
                "letterSpacing": 0,
                "boxBg": "#fff5f5",
                "boxBgOpacity": 100,
            })
            z_index += 1

        # ── Build slide block ─────────────────────────────────────────────────
        canvas_bg = "#ffffff"
        background = {"type": "color", "value": "#ffffff"}
        if bg["type"] in ("color", "image") and bg["value"]:
            background = bg
            if bg["type"] == "color":
                canvas_bg = bg["value"]
            elif bg["type"] == "image":
                canvas_bg = f"url('{bg['value']}')"

        slide_block = {
            "id": _uid("slide"),
            "type": "canvas",
            "title": slide_title,
            "slideNumber": i + 1,
            "canvasBg": canvas_bg,
            "background": background,
            "items": items,
            "aspectRatio": f"{slide_w} / {slide_h}" if slide_h else "16 / 10",
        }

        if bg_audio:
            slide_block["bgAudio"] = bg_audio

        blocks.append(slide_block)

        if slide_video_uri:
            blocks.append({
                "id": _uid("video"),
                "type": "video",
                "title": "Slide Video Content",
                "videoUrl": slide_video_uri,
                "autoPlay": False,
                "controls": True,
            })

    return blocks
