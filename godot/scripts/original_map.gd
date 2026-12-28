extends Node3D
## Procedural Godot conversion of the original Tree-top Troop map.
## Coordinates and major dimensions are ported from the original Three.js map builder.

func _ready() -> void:
	_build_original_map()

func _color(hex: int) -> Color:
	return Color(float((hex >> 16) & 255) / 255.0, float((hex >> 8) & 255) / 255.0, float(hex & 255) / 255.0, 1.0)

func _material(hex: int) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = _color(hex)
	return m

func _box(x: float, y: float, z: float, w: float, h: float, d: float, color: int, rot: float = 0.0, solid: bool = true) -> void:
	var mesh := BoxMesh.new()
	mesh.size = Vector3(w, h, d)
	var visual := MeshInstance3D.new()
	visual.mesh = mesh
	visual.material_override = _material(color)
	visual.position = Vector3(x, y, z)
	visual.rotation.y = rot
	add_child(visual)
	if solid:
		var body := StaticBody3D.new()
		body.position = Vector3(x, y, z)
		body.rotation.y = rot
		var shape_node := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = Vector3(w, h, d)
		shape_node.shape = shape
		body.add_child(shape_node)
		add_child(body)

func _cylinder(x: float, z: float, radius: float, y0: float, y1: float, color: int, solid: bool = true) -> void:
	var mesh := CylinderMesh.new()
	mesh.top_radius = radius
	mesh.bottom_radius = radius
	mesh.height = y1 - y0
	mesh.radial_segments = 16
	var visual := MeshInstance3D.new()
	visual.mesh = mesh
	visual.material_override = _material(color)
	visual.position = Vector3(x, (y0 + y1) * 0.5, z)
	add_child(visual)
	if solid:
		var body := StaticBody3D.new()
		body.position = visual.position
		var shape_node := CollisionShape3D.new()
		var shape := CylinderShape3D.new()
		shape.radius = radius
		shape.height = y1 - y0
		shape_node.shape = shape
		body.add_child(shape_node)
		add_child(body)

func _cone(x: float, y: float, z: float, radius: float, height: float, color: int) -> void:
	var mesh := CylinderMesh.new()
	mesh.top_radius = 0.0
	mesh.bottom_radius = radius
	mesh.height = height
	mesh.radial_segments = 12
	var visual := MeshInstance3D.new()
	visual.mesh = mesh
	visual.material_override = _material(color)
	visual.position = Vector3(x, y, z)
	add_child(visual)

func _tree(x: float, z: float, height: float, crown_radius: float, trunk_color: int = 0x6b4a2b, leaf_color: int = 0x2f8f3a) -> void:
	_cylinder(x, z, 0.7, 0.0, height, trunk_color)
	_cylinder(x, z, crown_radius, height, height + 0.5, leaf_color)
	_cone(x, height + 2.0, z, crown_radius * 0.8, 3.0, leaf_color)

func _build_original_map() -> void:
	# Main ground, pond, and stepping stones.
	_box(0, -1, 0, 170, 2, 170, 0x4c9a3c)
	var pond_mesh := CylinderMesh.new()
	pond_mesh.top_radius = 9.0
	pond_mesh.bottom_radius = 9.0
	pond_mesh.height = 0.06
	var pond := MeshInstance3D.new()
	pond.mesh = pond_mesh
	pond.material_override = _material(0x3aa0e0)
	pond.position = Vector3(-18, 0.03, 14)
	add_child(pond)
	for i in range(5):
		_cylinder(-24.0 + i * 3.0, 14.0 + sin(i * 1.7) * 2.0, 1.1, 0.0, 0.5 + i * 0.25, 0x8b8b8b)

	# Great Tree: trunk, crown, and eight spiral branches.
	_cylinder(0, 0, 2.4, 0, 22, 0x7a5230)
	_cylinder(0, 0, 8, 22, 22.8, 0x2f8f3a)
	for i in range(8):
		var angle := i * PI / 4.0
		var rr := 5.0
		_box(cos(angle) * rr, 3.5 + i * 2.4, sin(angle) * rr, 6, 0.5, 1.8, 0x8a6238, -angle)

	# Eight canopy trees and their connecting bridges.
	var ring_points: Array[Vector2] = []
	for i in range(8):
		var angle := i * PI / 4.0 + 0.2
		var px := cos(angle) * 30.0
		var pz := sin(angle) * 30.0
		ring_points.append(Vector2(px, pz))
		_tree(px, pz, 10, 4.2)
	for i in range(8):
		var p1: Vector2 = ring_points[i]
		var p2: Vector2 = ring_points[(i + 1) % 8]
		var delta := p2 - p1
		var length := delta.length() - 7.0
		_box((p1.x + p2.x) * 0.5, 9.85, (p1.y + p2.y) * 0.5, length, 0.3, 1.8, 0xa07a45, atan2(-delta.y, delta.x))

	# Outer tree ring.
	for i in range(14):
		var angle := i * PI * 2.0 / 14.0 + 0.1
		_tree(cos(angle) * 52.0, sin(angle) * 52.0, 6.0 + (i % 3) * 2.0, 3.0)

	# East rock stair climb and south cliff ledges.
	for i in range(6):
		_box(40.0 + i * 2.2, (i + 1) * 1.1 / 2.0, -18.0 + sin(i) * 3.0, 9.0 - i * 1.1, (i + 1) * 1.1, 8.0 - i * 0.8, 0x888a8f)
	for i in range(5):
		_box(18.0 + i * 0.3, 1.6 + i * 3.2, -46, 16.0 - i * 2.4, 0.6, 3.2, 0x7a7468)
	_box(20, 6, -52, 22, 12, 3, 0x6f6a60)

	# West cave enclosure.
	_box(-40, 2, -12, 12, 4, 1, 0x5b5b66)
	_box(-40, 2, -24, 12, 4, 1, 0x5b5b66)
	_box(-40, 4.5, -18, 13, 1, 13, 0x5b5b66)
	_box(-45.5, 2, -18, 1, 4, 12, 0x5b5b66)

	# Floating northern parkour.
	for i in range(10):
		var angle := i * 0.55
		_box(-10.0 + i * 4.5, 4.0 + i * 1.3 + sin(i * 2.0) * 1.2, -34.0 + cos(angle) * 6.0, 3.2, 0.5, 3.2, 0xe2b04a)

	# Scattered boulders.
	for i in range(22):
		var angle := i * 2.399
		var radius := 14.0 + float((i * 7) % 38)
		var size := 1.2 + (i % 4) * 0.6
		var bx := cos(angle) * radius
		var bz := sin(angle) * radius
		if Vector2(bx, bz).length() < 9.0:
			continue
		_box(bx, size * 0.5, bz, size * 1.4, size, size * 1.2, 0x8d8d92, angle)

	# Arena boundary: 48 visual wall segments, matching the original 78m radius ring.
	for i in range(48):
		var angle := i * TAU / 48.0
		var px := cos(angle) * 78.0
		var pz := sin(angle) * 78.0
		_box(px, 10.0, pz, 10.3, 22.0, 0.8, 0x2c6b34, -angle, false)

	_build_secret_room()

func _build_secret_room() -> void:
	const ROCK := 0x6f6a60
	_box(12.5, 2.5, -60.25, 1, 5, 13.5, ROCK)
	_box(27.5, 2.5, -55, 1, 5, 3, ROCK)
	_box(27.5, 2.5, -63.25, 1, 5, 7.5, ROCK)
	_box(20, 2.5, -66.5, 16, 5, 1, ROCK)
	_box(20, 5.25, -60.25, 16, 0.5, 13.5, ROCK)
	_box(20, 0.03, -60.25, 13, 0.06, 12.5, 0x7a1f3d, 0.0, false)
	_cylinder(20, -61, 0.8, 0, 1.1, 0xcaa54a)
	_box(27.5, 2.5, -58, 1, 5, 3, ROCK)
	# Four colored glow orbs and a gold-colored marker at the banana location.
	_sphere(13.8, 4.4, -54.6, 0.28, 0x44e0ff)
	_sphere(26.2, 4.4, -54.6, 0.28, 0xff55c8)
	_sphere(13.8, 4.4, -65.2, 0.28, 0xff55c8)
	_sphere(26.2, 4.4, -65.2, 0.28, 0x44e0ff)
	_sphere(20, 2.1, -61, 0.35, 0xffe03a)
	var lamp := OmniLight3D.new()
	lamp.light_color = _color(0xffd27a)
	lamp.light_energy = 1.3
	lamp.omni_range = 16
	lamp.position = Vector3(20, 4, -60)
	add_child(lamp)
	# Hidden wall button is kept visible as a subtle stone-colored stud.
	_cylinder(11.94, -60, 0.22, 1.44, 1.56, ROCK, false)

func _sphere(x: float, y: float, z: float, radius: float, color: int) -> void:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2.0
	var visual := MeshInstance3D.new()
	visual.mesh = mesh
	visual.material_override = _material(color)
	visual.position = Vector3(x, y, z)
	add_child(visual)
