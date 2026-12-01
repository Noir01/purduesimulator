#!/usr/bin/env python3
"""Build a deterministic, placement-cleaned tree list from Arboretum and OSM data."""
import argparse
import json
import math
import random
import urllib.parse
import urllib.request
from pathlib import Path


LAT0, LON0 = 40.42728, -86.91407
KX = math.cos(math.radians(LAT0)) * 111320.0
KZ = 110574.0
CELL = 50.0
TREE_CELL = 5.0
PAGE_SIZE = 2000
LAYER_URL = "https://services.arcgis.com/Mh1AYiEF22sva4s8/arcgis/rest/services/Public_Purdue_Arboretum_Plants/FeatureServer/0/query"
CONIFERS = (
    "Pinus", "Picea", "Abies", "Thuja", "Juniperus", "Tsuga", "Pseudotsuga",
    "Chamaecyparis", "Cedrus", "Larix", "Taxodium", "Metasequoia",
)


def clamp(value, low, high):
    return max(low, min(high, value))


def number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def stable_hash(index):
    value = math.sin(index * 127.1 + 311.7) * 43758.5453
    return value - math.floor(value)


def fetch_features():
    features = []
    offset = 0
    while True:
        query = urllib.parse.urlencode({
            "where": "campus='PWL'",
            "outFields": "OBJECTID,genus,habit,spread,diameter",
            "outSR": 4326,
            "f": "json",
            "resultOffset": offset,
            "resultRecordCount": PAGE_SIZE,
            "orderByFields": "OBJECTID",
        })
        request = urllib.request.Request(
            f"{LAYER_URL}?{query}",
            headers={"User-Agent": "PurdueSimulator tree-data builder"},
        )
        with urllib.request.urlopen(request, timeout=60) as response:
            page = json.load(response)
        if "error" in page:
            raise RuntimeError(f"Arboretum service error: {page['error']}")
        batch = page.get("features", [])
        features.extend(batch)
        offset += len(batch)
        if not page.get("exceededTransferLimit") or not batch:
            break
    return {"features": features}


def load_features(cache_path, force_fetch):
    if force_fetch or not cache_path.exists():
        raw = fetch_features()
        cache_path.write_text(json.dumps(raw, separators=(",", ":")), encoding="utf-8")
    else:
        raw = json.loads(cache_path.read_text(encoding="utf-8"))
    if isinstance(raw, list):
        return raw
    features = raw.get("features", [])
    if not features:
        raise RuntimeError("No Arboretum features found in tools/arboretum.json")
    return features


def feature_data(feature):
    if "attributes" in feature:
        return feature["attributes"], feature.get("geometry") or {}
    return feature, {"x": feature.get("lon"), "y": feature.get("lat")}


def polygon_contains(flat, x, z):
    px, pz = x * 10.0, z * 10.0
    inside = False
    count = len(flat) // 2
    if count < 3:
        return False
    j = count - 1
    for i in range(count):
        xi, zi = flat[2 * i], flat[2 * i + 1]
        xj, zj = flat[2 * j], flat[2 * j + 1]
        if (zi > pz) != (zj > pz) and px < (xj - xi) * (pz - zi) / (zj - zi) + xi:
            inside = not inside
        j = i
    return inside


def grid_cells(x0, z0, x1, z1, pad=0.0, cell=CELL):
    for gx in range(math.floor((x0 - pad) / cell), math.floor((x1 + pad) / cell) + 1):
        for gz in range(math.floor((z0 - pad) / cell), math.floor((z1 + pad) / cell) + 1):
            yield gx, gz


def grid_key(x, z, cell=CELL):
    return math.floor(x / cell), math.floor(z / cell)


def tree_radius(habit, genus, spread, diameter):
    genus_lower = genus.lower()
    shrub = habit == "Shrub" or genus_lower == "taxus"
    conifer = not shrub and genus_lower.startswith(tuple(name.lower() for name in CONIFERS))
    if spread > 0:
        radius = spread * 0.3048 / 2
    elif diameter > 0:
        radius = (1.5 * diameter + 5) * 0.3048 / 2
    else:
        radius = 0.8 if shrub else 2.0 if conifer else 3.5
    if shrub:
        radius = clamp(radius, 0.4, 2.5)
        height = clamp(1.2 * radius + 0.4, 0.8, 3.0)
        return radius, height, 2
    if conifer:
        radius = clamp(radius, 0.8, 5.0)
        height = clamp(3.2 * radius + 1, 3.0, 25.0)
        return radius, height, 1
    radius = clamp(radius, 0.8, 9.0)
    height = clamp(2.4 * radius + 2, 4.0, 24.0)
    return radius, height, 0


def random_tree_size(index):
    return 2.4 + stable_hash(index * 3 + 2) * 2.4, 5 + stable_hash(index * 3 + 1) * 6


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fetch", action="store_true", help="refetch the Arboretum layer instead of using its cache")
    args = parser.parse_args()

    tools_dir = Path(__file__).resolve().parent
    root = tools_dir.parent
    world = json.loads((root / "public/data/world.json").read_text(encoding="utf-8"))
    features = load_features(tools_dir / "arboretum.json", args.fetch)

    buildings = []
    building_grid = {}
    for building in world["buildings"]:
        polygon = building.get("p", [])
        if len(polygon) < 6:
            continue
        xs, zs = polygon[::2], polygon[1::2]
        buildings.append((polygon, building.get("i", [])))
        index = len(buildings) - 1
        bounds = (min(xs) / 10, min(zs) / 10, max(xs) / 10, max(zs) / 10)
        for cell in grid_cells(*bounds):
            building_grid.setdefault(cell, []).append(index)

    road_grid = {}
    for road in world["roads"]:
        if road.get("k") not in (0, 1, 2, 3):
            continue
        points = road.get("p", [])
        width = number(road.get("w"))
        for i in range(0, len(points) - 3, 2):
            ax, az = points[i] / 10, points[i + 1] / 10
            bx, bz = points[i + 2] / 10, points[i + 3] / 10
            dx, dz = bx - ax, bz - az
            length2 = dx * dx + dz * dz
            segment = (ax, az, bx, bz, width, dx, dz, length2)
            pad = width / 2 + 0.4
            for cell in grid_cells(min(ax, bx), min(az, bz), max(ax, bx), max(az, bz), pad):
                road_grid.setdefault(cell, []).append(segment)

    def in_building(x, z):
        for index in building_grid.get(grid_key(x, z), ()):
            polygon, holes = buildings[index]
            if polygon_contains(polygon, x, z) and not any(polygon_contains(hole, x, z) for hole in holes):
                return True
        return False

    def nearest_road_conflict(x, z):
        best = None
        best_gap = math.inf
        for segment in road_grid.get(grid_key(x, z), ()):
            ax, az, bx, bz, width, dx, dz, length2 = segment
            t = 0.0 if not length2 else clamp(((x - ax) * dx + (z - az) * dz) / length2, 0.0, 1.0)
            qx, qz = ax + t * dx, az + t * dz
            distance = math.hypot(x - qx, z - qz)
            if distance < width / 2 + 0.4:
                gap = abs(distance - width / 2)
                if gap < best_gap:
                    best_gap = gap
                    best = (segment, qx, qz, distance, t)
        return best

    def clean_position(x, z, key):
        if in_building(x, z):
            return None, "building", False
        conflict = nearest_road_conflict(x, z)
        if not conflict:
            return (x, z), None, False
        segment, qx, qz, _, _ = conflict
        ax, az, bx, bz, width, dx, dz, length2 = segment
        length = math.sqrt(length2)
        if length:
            nx, nz = -dz / length, dx / length
            side = dx * (z - az) - dz * (x - ax)
            if side < 0 or (side == 0 and stable_hash(int(key)) < 0.5):
                nx, nz = -nx, -nz
        else:
            nx, nz = (1.0, 0.0) if stable_hash(int(key)) >= 0.5 else (-1.0, 0.0)
        offset = width / 2 + 0.6
        moved_x, moved_z = qx + nx * offset, qz + nz * offset
        if math.hypot(moved_x - x, moved_z - z) > 3:
            return None, "road", False
        if in_building(moved_x, moved_z):
            return None, "building", False
        if nearest_road_conflict(moved_x, moved_z):
            return None, "road", False
        return (moved_x, moved_z), None, True

    arboretum = []
    arboretum_grid = {}
    for index, feature in enumerate(features):
        attributes, geometry = feature_data(feature)
        habit = str(attributes.get("habit") or "")
        if habit in ("Liana", "Herbaceous"):
            continue
        lat, lon = number(geometry.get("y")), number(geometry.get("x"))
        if not lat or not lon:
            continue
        genus = str(attributes.get("genus") or "")
        radius, height, kind = tree_radius(
            habit, genus, number(attributes.get("spread")), number(attributes.get("diameter"))
        )
        x, z = (lon - LON0) * KX, -(lat - LAT0) * KZ
        object_id = int(number(attributes.get("OBJECTID")) or index)
        arboretum.append((object_id, x, z, radius, height, kind))

    def near_arboretum(x, z):
        min_x, min_z = grid_key(x - 4, z - 4, TREE_CELL)
        max_x, max_z = grid_key(x + 4, z + 4, TREE_CELL)
        for gx in range(min_x, max_x + 1):
            for gz in range(min_z, max_z + 1):
                if any(math.hypot(x - ax, z - az) < 4 for ax, az in arboretum_grid.get((gx, gz), ())):
                    return True
        return False

    rows = []

    def add_tree(x, z, radius, height, kind):
        rows.extend((round(x * 10), round(z * 10), round(radius * 10), round(height * 10), kind))

    arb_kept = arb_moved = arb_building = arb_road = 0
    for object_id, x, z, radius, height, kind in arboretum:
        position, reason, moved = clean_position(x, z, object_id)
        if position is None:
            if reason == "building":
                arb_building += 1
            else:
                arb_road += 1
            continue
        clean_x, clean_z = round(position[0] * 10) / 10, round(position[1] * 10) / 10
        arboretum_grid.setdefault(grid_key(clean_x, clean_z, TREE_CELL), []).append((clean_x, clean_z))
        add_tree(*position, radius, height, kind)
        arb_kept += 1
        arb_moved += int(moved)

    osm_kept = osm_moved = osm_building = osm_road = osm_duplicate = 0
    osm_points = world.get("trees", [])
    for index in range(0, len(osm_points) - 1, 2):
        x, z = osm_points[index] / 10, osm_points[index + 1] / 10
        if near_arboretum(x, z):
            osm_duplicate += 1
            continue
        position, reason, moved = clean_position(x, z, index // 2 + 100000)
        if position is None:
            if reason == "building":
                osm_building += 1
            else:
                osm_road += 1
            continue
        clean_x, clean_z = round(position[0] * 10) / 10, round(position[1] * 10) / 10
        if near_arboretum(clean_x, clean_z):
            osm_duplicate += 1
            continue
        radius, height = random_tree_size(index // 2)
        add_tree(*position, radius, height, 0)
        osm_kept += 1
        osm_moved += int(moved)

    rng = random.Random(1)
    woods_added = woods_moved = woods_building = woods_road = 0
    wood_index = 0
    osm_count = len(osm_points) // 2
    for area in world["areas"]:
        if area.get("k") not in ("wood", "scrub"):
            continue
        polygon = area["p"]
        if len(polygon) < 6:
            continue
        x0, x1 = min(polygon[::2]) / 10, max(polygon[::2]) / 10
        z0, z1 = min(polygon[1::2]) / 10, max(polygon[1::2]) / 10
        density = 110 if area["k"] == "wood" else 260
        count = min(400, math.floor((x1 - x0) * (z1 - z0) / density))
        for _ in range(count):
            if len(rows) // 5 >= 18000:
                break
            x, z = rng.uniform(x0, x1), rng.uniform(z0, z1)
            key = 200000 + wood_index
            wood_index += 1
            if not polygon_contains(polygon, x, z):
                continue
            position, reason, moved = clean_position(x, z, key)
            if position is None:
                if reason == "building":
                    woods_building += 1
                else:
                    woods_road += 1
                continue
            radius, height = random_tree_size(osm_count + woods_added)
            add_tree(*position, radius, height, 0)
            woods_added += 1
            woods_moved += int(moved)

    out_path = root / "public/data/trees.json"
    out_path.write_text(
        json.dumps({"src": "Purdue Arboretum (purduepf) + OpenStreetMap", "t": rows}, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"arboretum kept: {arb_kept}; moved: {arb_moved}; dropped (building/road): {arb_building + arb_road} ({arb_building}/{arb_road})")
    print(f"OSM kept: {osm_kept}; moved: {osm_moved}; duplicates within 4 m: {osm_duplicate}; dropped (building/road): {osm_building + osm_road} ({osm_building}/{osm_road})")
    print(f"woods added: {woods_added}; moved: {woods_moved}; dropped (building/road): {woods_building + woods_road} ({woods_building}/{woods_road})")
    print(f"total trees: {len(rows) // 5}; file size: {out_path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
