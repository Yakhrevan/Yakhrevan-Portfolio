#!/usr/bin/env python3
"""Convert owner-exported STEP/STL parts to an offline GLB with named nodes.
Run with FreeCAD Python for STEP imports, or normal Python for STL-only input.
Requires trimesh and numpy. Does not access the network or publish files.
Manifest translations and rotations are owner-measured, in mm and degrees.
"""
import argparse
import json
from pathlib import Path
import numpy as np
import trimesh
from trimesh.transformations import euler_matrix

def load_part(path):
    if path.suffix.lower() == ".stl":
        mesh = trimesh.load(path, force="mesh", process=False)
    elif path.suffix.lower() in {".step", ".stp"}:
        import Part
        shape = Part.read(str(path))
        vertices, faces = shape.tessellate(0.15)
        mesh = trimesh.Trimesh(vertices=[(v.x, v.y, v.z) for v in vertices],
                              faces=faces, process=False)
    else:
        raise ValueError("Export native SolidWorks files to STEP or STL first: " + str(path))
    if not len(mesh.vertices) or not len(mesh.faces):
        raise ValueError("Empty mesh: " + str(path))
    return mesh

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    source = json.loads(args.manifest.read_text())
    scene = trimesh.Scene()
    parents = {"world"}
    for part in source["parts"]:
        name = part["name"]
        parent = part.get("parent", "world")
        if name in parents or parent not in parents:
            raise ValueError("Duplicate node or missing earlier parent: " + name)
        mesh = load_part(args.manifest.parent / part["file"])
        mesh.apply_scale(.001)
        pivot = np.asarray(part.get("pivot_mm", [0, 0, 0]), dtype=float) * .001
        mesh.apply_translation(-pivot)
        transform = euler_matrix(*np.radians(part.get("rpy_deg", [0, 0, 0])))
        transform[:3, 3] = np.asarray(part.get("translation_mm", [0, 0, 0]), dtype=float) * .001
        if not np.isfinite(transform).all():
            raise ValueError("Non-finite transform: " + name)
        scene.add_geometry(mesh, node_name=name, geom_name=name, parent_node_name=parent, transform=transform)
        parents.add(name)
    if len(parents) == 1:
        raise ValueError("No parts in manifest")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(scene.export(file_type="glb"))
    print(f"Exported {len(parents)-1} named parts to {args.output}")
if __name__ == "__main__":
    main()
