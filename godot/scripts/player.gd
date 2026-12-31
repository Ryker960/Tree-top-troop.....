extends CharacterBody3D
## Tree-top Troop arm-push locomotion port.
## Uses tracked XR controller positions and pushes the player opposite hand motion
## while a hand sphere overlaps solid map geometry.

@export var push_multiplier: float = 1.7
@export var gravity_strength: float = 9.8
@export var max_release_speed: float = 20.0
@export var hand_radius: float = 0.10
@export var desktop_speed: float = 9.0

var xr_origin: XROrigin3D
var xr_camera: XRCamera3D
var left_hand: XRController3D
var right_hand: XRController3D
var left_visual: MeshInstance3D
var right_visual: MeshInstance3D
var head_collision: CollisionShape3D
var xr_enabled := false
var velocity_history: Array[Vector3] = []
var yaw := 0.0
var pitch := 0.0
var mouse_look := false
var hand_previous := {"left": Vector3.ZERO, "right": Vector3.ZERO}
var hand_was_touching := {"left": false, "right": false}
var hand_was_tracking := {"left": false, "right": false}
var egg_avatar: Node3D

func _ready() -> void:
	_add_egg_avatar()
	_setup_head_collision()
	_setup_xr_rig()
	_try_enable_openxr()
	if not xr_enabled:
		_setup_desktop_camera()


func _add_egg_avatar() -> void:
	var egg_script = preload("res://scripts/egg_avatar.gd")
	egg_avatar = Node3D.new()
	egg_avatar.set_script(egg_script)
	egg_avatar.name = "EggRunersAvatar"
	add_child(egg_avatar)

func _setup_head_collision() -> void:
	# A small, invisible head collision sphere; no body capsule is used.
	head_collision = CollisionShape3D.new()
	var sphere := SphereShape3D.new()
	sphere.radius = 0.22
	head_collision.shape = sphere
	head_collision.position = Vector3(0, 1.5, 0)
	add_child(head_collision)

func _setup_xr_rig() -> void:
	xr_origin = XROrigin3D.new()
	xr_origin.name = "XROrigin3D"
	add_child(xr_origin)

	xr_camera = XRCamera3D.new()
	xr_camera.name = "XRCamera3D"
	xr_camera.position = Vector3(0, 1.65, 0)
	xr_origin.add_child(xr_camera)

	left_hand = _make_controller("LeftHand", "left_hand")
	right_hand = _make_controller("RightHand", "right_hand")
	xr_origin.add_child(left_hand)
	xr_origin.add_child(right_hand)
	left_visual = _make_hand_visual(left_hand)
	right_visual = _make_hand_visual(right_hand)

func _make_controller(node_name: String, tracker_name: String) -> XRController3D:
	var controller := XRController3D.new()
	controller.name = node_name
	controller.tracker = tracker_name
	return controller

func _make_hand_visual(parent: Node3D) -> MeshInstance3D:
	var visual := MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = 0.085
	mesh.height = 0.17
	visual.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = Color(0.22, 0.85, 0.42)
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	visual.material_override = material
	parent.add_child(visual)
	return visual

func _try_enable_openxr() -> void:
	var interface := XRServer.find_interface("OpenXR")
	if interface and interface.is_initialized():
		xr_enabled = true
		get_viewport().use_xr = true
	elif interface and interface.initialize():
		xr_enabled = true
		get_viewport().use_xr = true

func _setup_desktop_camera() -> void:
	# Desktop preview fallback when OpenXR is not active.
	var camera := Camera3D.new()
	camera.name = "DesktopCamera"
	camera.position = Vector3(0, 1.65, 0)
	camera.current = true
	xr_origin.add_child(camera)
	xr_camera = null
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func _unhandled_input(event: InputEvent) -> void:
	if xr_enabled:
		return
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		mouse_look = event.pressed
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if mouse_look else Input.MOUSE_MODE_VISIBLE
	elif event is InputEventMouseMotion and mouse_look:
		yaw -= event.relative.x * 0.003
		pitch = clampf(pitch - event.relative.y * 0.003, -1.35, 1.35)
		var camera := xr_origin.get_node_or_null("DesktopCamera") as Camera3D
		if camera:
			camera.rotation = Vector3(pitch, yaw, 0.0)

func _physics_process(delta: float) -> void:
	if xr_enabled:
		_step_original_arm_push(delta)
		if egg_avatar and left_hand and right_hand:
			egg_avatar.call("set_hand_targets", to_local(left_hand.global_position), to_local(right_hand.global_position))
	else:
		_step_desktop(delta)

func _step_original_arm_push(delta: float) -> void:
	var push_sum := Vector3.ZERO
	var touching_count := 0
	var controllers: Array[Dictionary] = [
		{"node": left_hand, "key": "left"},
		{"node": right_hand, "key": "right"}
	]

	for hand_data in controllers:
		var controller := hand_data["node"] as XRController3D
		var key: String = hand_data["key"]
		var tracking := controller.is_active and controller.has_tracking_data
		if not tracking:
			hand_was_touching[key] = false
			hand_was_tracking[key] = false
			continue

		var local_hand := controller.position
		var world_hand := controller.global_position
		var touching := _hand_overlaps_world(world_hand)
		if touching:
			touching_count += 1
			if hand_was_touching[key] and hand_was_tracking[key]:
				# Same direction as the original game: move opposite the hand's motion.
				push_sum += xr_origin.global_basis * (hand_previous[key] - local_hand)
			hand_was_touching[key] = true
		else:
			hand_was_touching[key] = false

		hand_previous[key] = local_hand
		hand_was_tracking[key] = true

	if touching_count > 0:
		var push_motion := push_sum * (push_multiplier / float(touching_count))
		if push_motion.length() > 0.00001:
			move_and_collide(push_motion)
			var measured_velocity := push_motion / maxf(delta, 0.001)
			velocity_history.append(measured_velocity)
			if velocity_history.size() > 6:
				velocity_history.pop_front()
			velocity = Vector3.ZERO
			for sample in velocity_history:
				velocity += sample
			velocity /= float(velocity_history.size())
	else:
		if not velocity_history.is_empty():
			velocity *= 1.3
			velocity_history.clear()
			if velocity.length() > max_release_speed:
				velocity = velocity.normalized() * max_release_speed
		velocity.y -= gravity_strength * delta
		move_and_collide(velocity * delta)

func _hand_overlaps_world(world_position: Vector3) -> bool:
	var sphere := SphereShape3D.new()
	sphere.radius = hand_radius
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = sphere
	query.transform = Transform3D(Basis.IDENTITY, world_position)
	query.collision_mask = collision_mask
	query.collide_with_areas = false
	query.collide_with_bodies = true
	query.exclude = [get_rid()]
	return not get_world_3d().direct_space_state.intersect_shape(query, 8).is_empty()

func _step_desktop(delta: float) -> void:
	var input_vector := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var forward := Vector3(-sin(yaw), 0.0, -cos(yaw))
	var right := Vector3(cos(yaw), 0.0, -sin(yaw))
	var move_direction := (right * input_vector.x + forward * -input_vector.y).normalized()
	velocity.x = move_direction.x * desktop_speed
	velocity.z = move_direction.z * desktop_speed
	velocity.y -= 18.0 * (gravity_strength / 9.8) * delta
	if Input.is_key_pressed(KEY_SPACE) and is_on_floor():
		velocity.y = 7.0
	move_and_slide()
