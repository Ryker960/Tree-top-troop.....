extends Node3D
## Procedural Egg Runers avatar. Arms follow the tracked Quest controllers.

var shell_material: StandardMaterial3D
var eye_white: StandardMaterial3D
var black_material: StandardMaterial3D
var tongue_material: StandardMaterial3D
var arm_segments: Array[MeshInstance3D] = []
var palms: Array[MeshInstance3D] = []
var fingers: Array[Array] = []

func _ready() -> void:
	shell_material = _mat(Color(0.96, 0.91, 0.83))
	eye_white = _mat(Color.WHITE)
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
	_sphere(self, "EggBody", Vector3(0, 1.02, 0), Vector3(0.69, 0.98, 0.56), shell_material)
	for side in [-1.0, 1.0]:
		_sphere(self, "EyeWhite", Vector3(side * 0.245, 1.34, -0.485), Vector3(0.19, 0.27, 0.075), eye_white)
		_sphere(self, "Pupil", Vector3(side * 0.235, 1.34, -0.552), Vector3(0.105, 0.18, 0.045), black_material)
		var brow := _sphere(self, "Eyebrow", Vector3(side * 0.245, 1.66, -0.49), Vector3(0.22, 0.055, 0.055), black_material)
		brow.rotation.z = side * -0.18
	_sphere(self, "Smile", Vector3(0, 0.91, -0.515), Vector3(0.235, 0.16, 0.055), black_material)
	_sphere(self, "Tongue", Vector3(0, 0.855, -0.568), Vector3(0.135, 0.065, 0.025), tongue_material)

	for i in range(2):
		var side := -1.0 if i == 0 else 1.0
		var segment := MeshInstance3D.new()
		segment.name = "LeftArm" if i == 0 else "RightArm"
		var capsule := CapsuleMesh.new()
		capsule.radius = 0.105
		capsule.height = 1.0
		segment.mesh = capsule
		segment.material_override = shell_material
		add_child(segment)
		arm_segments.append(segment)
		var palm := _sphere(self, "Palm", Vector3.ZERO, Vector3(0.22, 0.16, 0.18), shell_material)
		palms.append(palm)
		var hand_fingers: Array[MeshInstance3D] = []
		for finger in range(3):
			var digit := _sphere(self, "Finger", Vector3.ZERO, Vector3(0.19, 0.065, 0.065), shell_material)
			hand_fingers.append(digit)
		fingers.append(hand_fingers)
		_update_one_hand(i, Vector3(side * 1.55, 1.1, 0.0))

func set_hand_targets(left_target: Vector3, right_target: Vector3) -> void:
	_update_one_hand(0, left_target)
	_update_one_hand(1, right_target)

func _update_one_hand(index: int, target: Vector3) -> void:
	var side := -1.0 if index == 0 else 1.0
	var shoulder := Vector3(side * 0.48, 1.15, 0.0)
	var direction := target - shoulder
	var length := clampf(direction.length(), 0.28, 2.2)
	var unit := direction.normalized()
	var segment := arm_segments[index]
	segment.position = shoulder + unit * (length * 0.5)
	segment.scale = Vector3(1.0, length, 1.0)
	segment.quaternion = Quaternion(Vector3.UP, unit)
	var palm := palms[index]
	palm.position = target
	palm.quaternion = Quaternion(Vector3.FORWARD, Vector3.FORWARD)
	for j in range(3):
		var offset := Vector3(side * 0.12, (1 - j) * 0.09, -0.02 + (j - 1) * 0.07)
		fingers[index][j].position = target + offset
