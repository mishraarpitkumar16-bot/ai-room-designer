STYLE_PROMPTS = {
    "modern_minimalist": (
        "ultra-realistic fully furnished interior redesign, modern minimalist masterpiece, "
        "complete furniture layout including a large curved boucle sofa, marble coffee table, "
        "premium wool rug, designer lounge chair, minimalist functional decor, "
        "8k resolution, architectural photography, interior design magazine quality"
    ),
    "luxury": (
        "ultra-realistic premium fully furnished interior redesign, high-end luxury lifestyle, "
        "luxurious furniture layout with B&B Italia sofa and Minotti chairs, velvet and marble textures, "
        "modern gallery wall art, designer coffee table, premium silk rug, "
        "warm ambient architectural lighting, high-end 8k photography, "
        "architectural digest masterpiece, photorealistic 4k, hyper-detailed"
    ),
    "ivory_luxury": (
        "ultra-realistic premium fully furnished ivory luxury interior, serene cream and off-white color palette, "
        "luxurious furniture layout with a large white plush sofa, designer marble coffee table, "
        "thick ivory wool rug, curved lounge chairs, soft natural sunlight, minimal gold trim, "
        "exquisite architectural details, 8k resolution, high-end interior photography, cinematic lighting"
    ),
    "premium_boucle": (
        "ultra-realistic premium fully furnished interior, ivory and cream color palette, "
        "complete furniture layout including curved boucle sofa and armchairs, "
        "white geometric wool rug, organic marble coffee table, modern minimalist art, "
        "luxury floor lamp, bright airy atmosphere, luxury modern style, 8k resolution"
    ),

    "scandinavian": (
        "ultra-realistic fully furnished scandinavian interior redesign, nordic style, "
        "complete furniture layout including light wood sofa and coffee table, "
        "bright airy atmosphere, cozy hygge elements, minimalist functional decor, "
        "white walls, soft natural daylight, potted plants, 8k resolution, photorealistic"
    ),
    "bohemian": (
        "ultra-realistic fully furnished bohemian interior redesign, boho chic style, "
        "rich furniture layout with floor cushions and rattan sofa, "
        "vibrant textiles, macrame wall hangings, abundant indoor plants, "
        "warm string lights, artistic mismatched decor, cozy lived-in feel, 8k resolution"
    )
}

DEFAULT_NEGATIVE_PROMPT = (
    "empty room, no furniture, bare floor, empty space, distorted walls, changed room layout, "
    "extra windows, extra doors, warped furniture, duplicate objects, bad perspective, "
    "unrealistic geometry, blurry, low quality, oversaturated"
)

def build_prompt(style_name: str, custom_prompt: str | None = None, is_full_redesign: bool = False) -> str:
    base = STYLE_PROMPTS.get(style_name, STYLE_PROMPTS["modern_minimalist"])
    
    if is_full_redesign:
        # Heavily emphasize furniture addition for full redesigns
        base = f"A complete professional interior redesign, {base}, fully furnished luxuriously"

    if custom_prompt:
        return f"{base}, {custom_prompt}"
    return base

