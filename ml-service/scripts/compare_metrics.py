import argparse
import json
from pathlib import Path

def load_json(path: str):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def pct_change(old, new):
    if old in (None, 0) or new is None:
        return None
    return ((new - old) / old) * 100.0

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--baseline", required=True)
    parser.add_argument("--current", required=True)
    args = parser.parse_args()

    baseline = load_json(args.baseline)
    current = load_json(args.current)

    lines = []
    lines.append("Nightly Regression Report")
    lines.append("=" * 30)

    checks = [
        ("total_seconds", "timings"),
        ("generation_seconds", "timings"),
        ("mask_coverage_ratio", "mask_metrics"),
        ("semantic_region_count", "mask_metrics"),
        ("matched_product_count", "product_metrics"),
        ("matched_regions", "product_metrics"),
    ]

    fail = False

    for metric_name, section in checks:
        old = baseline.get(section, {}).get(metric_name)
        new = current.get(section, {}).get(metric_name)
        delta = pct_change(old, new)

        lines.append(f"{section}.{metric_name}: baseline={old}, current={new}, delta_pct={round(delta, 2) if delta is not None else 'n/a'}")

        if metric_name == "total_seconds" and delta is not None and delta > 35:
            fail = True
        if metric_name == "semantic_region_count" and old is not None and new is not None and new < max(1, old - 2):
            fail = True
        if metric_name == "matched_product_count" and old is not None and new is not None and new < max(1, old - 3):
            fail = True

    report_path = Path("benchmarks/latest_report.txt")
    report_path.write_text("\n".join(lines), encoding="utf-8")
    print("\n".join(lines))

    if fail:
        raise SystemExit("Regression thresholds exceeded")

if __name__ == "__main__":
    main()
