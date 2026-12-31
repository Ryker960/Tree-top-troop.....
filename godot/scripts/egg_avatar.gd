extends Node3D
## Lightweight procedural Egg Runers avatar. Built from primitive meshes for Quest-friendly rendering.

var shell_material: StandardMaterial3D
var eye_white: StandardMaterial3D
var black_material: StandardMaterial3D
var tongue_material: StandardMaterial3D

func _ready() -> void:
	shell_material = _mat(Color(0.96, 0.91, 0.83))
	eye_white = _mat(Color(1.0, 1.0, 1.0))
	black_material = _mat(Color(0.025, 0.018, 0.02))
	tongue_material = _mat(Color(0.9, 0.16, 0.2))
	_build_egg()

func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.82
	return material

func _sphere(parent: Node3D, node_name: String, pos: Vector3, size: Vector3, material: Material) -> MeshInstance3D:
	var part := MeshInstance3D.new()
	part.name = node_name
	var mesh := SphereMesh.new()
	mesh.radius = 0.5
	mesh.height = 1.0
	mesh.radial_segments = 16
	mesh.rings = 10
	part.mesh = mesh
	part.position = pos
	part.scale = size
	part.material_override = material
	parent.add_child(part)
	return part

func _build_egg() -> void:
	# One large oval shell; the face points toward local -Z.
	_sphere(self, "EggBody", Vector3(0, 1.02, 0), Vector3(0.69, 0.98, 0.56), shell_material)

	# Long rounded arms, palms, and three fingers on each side.
	for side in [-1.0, 1.0]:
		var arm := _sphere(self, "Arm", Vector3(side * 0.91, 1.12, 0.0), Vector3(0.78, 0.19, 0.20), shell_material)
		arm.rotation.z = side * -0.035
		_sphere(self, "Palm", Vector3(side * 1.48, 1.10, -0.015), Vector3(0.22, 0.16, 0.18), shell_material)
		for finger in range(3):
			var fy := 1.10 + (1 - finger) * 0.105
			var fz := -0.02 + (finger - 1) * 0.075
			var digit := _sphere(self, "Finger", Vector3(side * (1.66 + (0.04 if finger == 1 else 0.0)), fy, fz), Vector3(0.19, 0.065, 0.065), shell_material)
			digit.rotation.z = side * 0.08

	# Large cartoon eyes with dark pupils.
	for side in [-1.0, 1.0]:
		_sphere(self, "EyeWhite", Vector3(side * 0.245, 1.34, -0.485), Vector3(0.19, 0.27, 0.075), eye_white)
		_sphere(self, "Pupil", Vector3(side * 0.235, 1.34, -0.552), Vector3(0.105, 0.18, 0.045), black_material)
		var brow := _sphere(self, "Eyebrow", Vector3(side * 0.245, 1.66, -0.49), Vector3(0.22, 0.055, 0.055), black_material)
		brow.rotation.z = side * -0.18

	# Open smiling mouth and red tongue.
	_sphere(self, "Smile", Vector3(0, 0.91, -0.515), Vector3(0.235, 0.16, 0.055), black_material)
	_sphere(self, "Tongue", Vector3(0, 0.855, -0.568), Vector3(0.135, 0.065, 0.025), tongue_material)
