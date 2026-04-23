PRESET_REGION_MAP = {
    "full_redesign": {
        "sofa", "chair", "table", "coffee_table",
        "bed", "lamp", "rug", "plant",
        "wall_art", "storage", "decor", "curtain",
        "floor", "wall"
    },

    "furniture_only": {
        "sofa", "chair", "table", "coffee_table", "bed", "storage"
    },
    "decor_only": {
        "lamp", "rug", "plant", "wall_art", "decor", "curtain"
    },
    "lighting_only": {
        "lamp"
    },
    "soft_furnishing_only": {
        "rug", "curtain", "decor"
    }
}


def resolve_editable_labels(edit_mode: str, editable_regions: list[str] | None) -> set[str]:
    # Normalize mode to lowercase
    mode = (edit_mode or "full_redesign").lower().replace(" ", "_")
    
    if mode == "custom":
        return set(editable_regions or [])

    return PRESET_REGION_MAP.get(mode, PRESET_REGION_MAP["full_redesign"])

