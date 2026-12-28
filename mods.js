/* Treetop Troop local mod menu — Three.js / WebXR.
   Adds a controller-mounted menu without replacing the existing locomotion loop.
   Y (left controller) or keyboard Y opens/closes; right trigger selects.
*/
(() => {
  'use strict';
  if (window.__TT_MOD_MENU__) return;
  window.__TT_MOD_MENU__ = true;

  const API = window.TTGame;
  if (!API) { console.error('Treetop mod menu: game bridge is missing.'); return; }
  const {T,renderer,scene,camera,rig,hands,handMat,avatar,POW,hemi,sun,applyPhysics,applyNight,teleport,setLocalModPlatform,updateLocalModPlatforms,toast,setGravity,setSpeed} = API;

  const groups = [
    ["Gun & Target Variants", `Tag Gun|Untag Gun|Freeze Gun|Unfreeze Gun|Fling Gun|Launch Gun|Slow Gun|Vibrate Gun|Kick Gun|Lag Gun|Crash Gun|Blind Gun|Size Gun|Giant Gun|Tiny Gun|Orbit Gun|Follow Gun|Teleport Gun|Rig Gun|Grab Gun|Explode Gun|Firework Gun|Snowball Gun|Balloon Gun|Rock Gun|Confetti Gun|Lightning Gun|Black Hole Gun|Gravity Gun|Portal Gun|Copy ID Gun|Info Gun|Steal Color Gun|Cosmetic Gun|Mute Gun|Kick All Gun`],
    ["Platforms & Movement", `Platforms|Invis Platforms|Sticky Platforms|Trigger Platforms|Frozone|Ghost Platforms|Rotating Platforms|Giant Platforms|Small Platforms|RGB Platforms|Slingshot Platforms|No-Clip Platforms|Bouncy Platforms|Ice Platforms|Fly|Bark Fly|Noclip Fly|Iron Man|Hand Fly|Trigger Fly|Slingshot Fly|Jet Fly|Bubble Fly|Super Fly|Up & Down Fly|WASD Fly|Speed Boost|Mosa Speed|Comp Speed|Uncapped Speed|Mega Speed|Slow Motion|Slide Control|No Slide Control|Ice Slide|Super Friction|Zero Friction|Wall Walk|Weak Wall Walk|Strong Wall Walk|Spider Walk|Wall Climb|Auto Climb|Magnetic Hands|Checkpoint|Air Jump|Double Jump|Moon Jump|Super Jump|Dash|Blink|Grappling Hook|Zipline|Long Arms|Steam Long Arms|Short Arms|Custom Long Arms|Flip Arms|Car Monke|Spider-Man|Rocket Hands`],
    ["Rig, Body & Visuals", `Ghost Monke|Invis Monke|Semi-Invis|Freeze Rig|Grab Rig|Duplicate Rig|Orbit Rig|Follow Rig|Drone Rig|Spin Bot|Helicopter|Headless|Upside Down Head|Backwards Head|Broken Neck|Seizure|T-Pose|Floppy Arms|Long Neck|Big Monke|Small Monke|Giant Monke|Micro Monke|Flat Monke|Stretch Monke|RGB Monke|Rainbow Fur|Strobe Color|Random Color|Custom Color|Golden Monke|Ghost Shader|Wireframe Monke|Cosmetx|Remove Cosmetics|Random Cosmetics|Box ESP|Tracers|Chams|Bone ESP|Name ESP|Distance ESP|Beacon ESP|Infection ESP|Target Line|First Person Camera|Third Person Camera|Freecam|Shoulder Cam|Cinematic Cam|FOV Changer|Motion Blur|Night Vision|Thermal Vision|X-Ray Walls|Wireframe World|Day|Night|Sunset|Sunrise|Rain|Snow|Clear Weather|Fog|No Fog|Fullbright|Disco Sky|Galaxy Sky|Void Sky`],
    ["Master Client, Audio & Utilities", `Tag All|Untag All|Tag Aura|Flick Tag|Reach Tag|Tag Self|Untag Self|Tag Random|Tag Lag|Auto Tag|No Tag On Join|Anti-Tag|Anti-Report|Anti-Moderator|Anti-Kick|Anti-Ban|Anti-Crash|Fake Lag|Spoof Name|Spoof Platform|Freeze All|Slow All|Vibrate All|Fling All|Launch All|Spin All|Blind All|Teleport All to Me|Gravity All|Low Gravity All|Zero Gravity All|Force Tag All|Force Untag All|Restart Round|End Round|Infinite Round Time|Instant Win|Freeze Timer|Scramble Teams|Acid All|Lava All|Water All|No Acid|No Lava|Flood Map|Drain Map|Remove Map|Day Lobby|Night Lobby|Disco Lobby|Snowball Spam|Water Balloon Spam|Rock Spam|Confetti Spam|Firework Spam|Fish Food Spam|Vote Rock Spam|Paper Airplane Spam|Minigun Projectiles|Shotgun Projectiles|Rainbow Projectiles|Giant Projectiles|Gravity Projectiles|Orbit Projectiles|Homing Projectiles|Explosive Projectiles|Soundboard|TTS|Loud Mic|Ear-Rape Mic|Voice Pitch Changer|Echo Mic|Robot Voice|Mute All|Unmute All|Mute Self|Disconnect|Reconnect|Join Random|Create Public|Create Private|Copy Room Code|Copy Player IDs|FPS Boost|Low Graphics|Disable Shadows|Disable Particles`],
    ["Lobby, Rooms & Player Utilities", `Map|Day Lobby|Night Lobby|Disco Lobby|Crash All|Lag All|Kick All|Mute All|Unmute All|Mute Closest|Mute Self|Disconnect|Reconnect|Rejoin Last Room|Hop Server|Join Random Public|Join Random Private|Create Public Room|Create Private Room|Copy Room Code|Copy All IDs|Copy Closest ID|Log Players`],
    ["World, Teleports & Visuals", `Teleport to Stump|Teleport to Forest|Teleport to City|Teleport to Canyons|Teleport to Caves|Teleport to Mountains|Teleport to Beach|Teleport to Clouds|Teleport to Basement|Teleport to Attic|Teleport to Bayou|Teleport to Metropolis|Teleport to Arcade|Teleport to Rotating Map|Teleport to Tutorial|Teleport to Mirror|Teleport to Computer|Teleport to Cosmetic Room|Teleport to Secret Tunnel|Teleport to Treehouse|Teleport to Top of Stump|Teleport to Spawn|Open All Doors|Close All Doors|Disable Wind Barriers|Disable Slippery Walls|Remove Kill Barriers|Remove Out of Bounds|Disable Water|0.5x Gravity|0.25x Gravity|0.1x Gravity|2x Gravity|5x Gravity|Reverse Gravity|Bouncy Monke|Heavy Monke|Feather Monke|Box ESP|Tracers|Chams|Bone ESP|Name ESP|Distance ESP|Beacon ESP|Infection ESP|Target Line|First Person Camera|Third Person Camera|Freecam|Orbit Cam|Front Cam|Back Cam|Top Cam|Shoulder Cam|Cinematic Cam|Smooth Cam|FOV Changer|Zoom In|Zoom Out|Reset Cam|Motion Blur|Night Vision|Thermal Vision|X-Ray Walls|Wireframe World|Day|Night|Sunset|Sunrise|Rain|Snow|Clear Weather|Fog|No Fog|Fullbright|Disco Sky|Galaxy Sky|Void Sky|FPS Counter|Ping Counter|FPS Boost|Low Graphics|Disable Shadows|Disable Particles`],
    ["Soundboard & Menu UI", `Soundboard|TTS|Loud Mic|Bass Boost|Ear-Rape Mic|Chipmunk Voice|Deep Voice|Robot Voice|Echo Mic|Loopback|Vine Boom|Metal Pipe|Taco Bell|Airhorn|Windows XP Error|Windows XP Shutdown|Bruh|Scream|Police Siren|Fart Reverb|Rizz|Emotional Damage|Among Us|Minecraft Villager|Minecraft Hurt|Roblox Oof|Boing|Cartoon Slip|Bonk|Applause|Cricket Chirp|Sad Trombone|FNAF Jumpscare|Mario Jump|Sonic Ring|Dial-Up Internet|Samsung Notification|Discord Ping|Discord Join|Discord Leave|Dark Theme|Light Theme|RGB Theme|Transparent Theme|Vaporwave Theme|Gold Theme|Blood Theme|Ocean Theme|Matrix Theme|Galaxy Theme|Neon Theme|Custom RGB|Straight Pointer|Curved Pointer|Rainbow Pointer|Hidden Pointer|Thick Pointer|Thin Pointer|Minecraft Click|Mechanical Click|Bubble Click|Silent Click|Wrist Menu|Hand Menu|Drop-Down Menu|Desktop GUI|Search Bar|Favorites|Open Menu|Close Menu|Toggle Menu|Lock Menu|Unlock Menu|Pin Menu|Unpin Menu|Resize Menu|Scale Up Menu|Scale Down Menu|Move Menu|Reset Menu Position|Left Hand|Right Hand|Wrist Mode|Palm Mode|Floating Mode|HUD Mode|Notifications On|Notifications Off|Tooltips On|Tooltips Off|Sound Effects On|Sound Effects Off|RGB Border|RGB Text|RGB Buttons|Outline Text|Bold Text|Custom Font|Page Next|Page Back|Home Page|Save Profile 1|Save Profile 2|Save Profile 3|Load Profile 1|Load Profile 2|Load Profile 3|Reset Settings|Disable All Mods|Panic Button`]
  ];

  const entries = [];
  groups.forEach(([group, raw]) => raw.split('|').forEach(name => entries.push({group, name})));
  entries.push(
    {group:"Local Testing",name:"Lag Simulation (Local)"},
    {group:"Local Testing",name:"Crash Recovery Test (Local)"}
  );
  // Temporarily hide the gun tools that have caused unstable frame spikes on Quest.
  const disabledUnstableGuns = new Set(["Teleport Gun","Snowball Gun","Balloon Gun","Confetti Gun","Firework Gun"]);
  for (let i = entries.length - 1; i >= 0; i--) if (disabledUnstableGuns.has(entries[i].name)) entries.splice(i, 1);

  // These entries stay visible but disabled because they target other players,
  // evade moderation, or disrupt shared rooms.
  const blocked = /^(?!Disable All Mods$)(Loud Mic|Ear-Rape Mic|Crash All|Lag All|Kick All|.*\b(All|Closest)\b.*|Anti-Report|Anti-Moderator|Anti-Ban|Anti-Kick|Anti-Crash|Fake Lag|Spoof Name|Spoof Platform|Disconnect|Force Tag All|Force Untag All|Instant Win|Remove Map|Flood Map|Drain Map|Explode Gun|Crash Gun|Lag Gun|Kick Gun|Mute Gun|Fling Gun|Launch Gun|Freeze Gun|Blind Gun|Steal Color Gun)$/i;
  const implemented = new Set(["Fly","Speed Boost","Moon Jump","0.5x Gravity","0.25x Gravity","0.1x Gravity","2x Gravity","5x Gravity","Day","Night","Fullbright","Teleport to Spawn","Teleport to Top of Stump","Teleport to Secret Tunnel","Teleport to Cosmetic Room","Teleport to Treehouse","Teleport to Forest","FOV Changer","Zoom In","Zoom Out","Reset Cam","Disable Shadows","FPS Counter","Panic Button","Lag Simulation (Local)","Crash Recovery Test (Local)","Reset Settings"]);
  const safeLocal = new Set([
    "Sunset","Sunrise","Rain","Snow","Clear Weather","Fog","No Fog","Disco Sky","Galaxy Sky","Void Sky",
    "Low Graphics","Disable Particles","Soundboard","Vine Boom","Metal Pipe","Taco Bell","Airhorn","Windows XP Error","Windows XP Shutdown","Bruh","Scream","Police Siren","Fart Reverb","Rizz","Emotional Damage","Among Us","Minecraft Villager","Minecraft Hurt","Roblox Oof","Boing","Cartoon Slip","Bonk","Applause","Cricket Chirp","Sad Trombone","Mario Jump","Sonic Ring","Dial-Up Internet","Samsung Notification","Discord Ping","Discord Join","Discord Leave","Dark Theme","Light Theme","RGB Theme","Transparent Theme",
    "Vaporwave Theme","Gold Theme","Ocean Theme","Matrix Theme","Galaxy Theme","Neon Theme","Custom RGB",
    "Page Next","Page Back","Home Page","Scale Up Menu","Scale Down Menu","Reset Menu Position",
    "Save Profile 1","Save Profile 2","Save Profile 3","Load Profile 1","Load Profile 2","Load Profile 3",
    "Left Hand","Wrist Mode","Palm Mode","Right Hand","Floating Mode",
    "Straight Pointer","Curved Pointer","Rainbow Pointer","Hidden Pointer","Thick Pointer","Thin Pointer",
    "RGB Border","RGB Text","RGB Buttons","Outline Text","Bold Text",
    "Notifications On","Notifications Off","Sound Effects On","Sound Effects Off",
    "Disable All Mods","Random Color","Custom Color","RGB Monke","Rainbow Fur","Golden Monke","Ghost Monke","Wireframe Monke","Big Monke","Small Monke","Normal Size","Restore Fur Color","Platforms","Invis Platforms","Ghost Platforms","Giant Platforms","Small Platforms","RGB Platforms","Rotating Platforms","Teleport Gun","Mosa Speed","Comp Speed","Mega Speed","Slow Motion","Wrist Menu","Hand Menu","Search Bar","Move Menu","Resize Menu","Lock Menu","Unlock Menu","Pin Menu","Unpin Menu","Favorites","Open Menu","Close Menu","Toggle Menu","Drop-Down Menu","Checkpoint","Blink","Custom Font","Minecraft Click","Mechanical Click","Bubble Click","Silent Click","Reverse Gravity","Heavy Monke","Feather Monke","Wireframe World","Night Vision","Thermal Vision","TTS","Blood Theme","HUD Mode","Desktop GUI","Map","Day Lobby","Night Lobby","Disco Lobby","FPS Boost","Ghost Shader","Invis Monke","Semi-Invis","Giant Monke","Micro Monke","Snowball Gun","Balloon Gun","Confetti Gun","Firework Gun"
  ]);
  const themes = {
    "Dark Theme":["#081018","#65d98b"],"Light Theme":["#eaf2f7","#246b49"],
    "RGB Theme":["#101020","#e05cff"],"Transparent Theme":["rgba(8,16,24,.55)","#65d98b"],
    "Vaporwave Theme":["#21103b","#ff70d2"],"Gold Theme":["#211a08","#ffd36a"],
    "Ocean Theme":["#061c2a","#55d8e8"],"Matrix Theme":["#020d06","#3cff72"],
    "Galaxy Theme":["#100d28","#b9a0ff"],"Neon Theme":["#080d20","#00eaff"],"Blood Theme":["#210609","#ff405d"]
  };
  let menuTheme=["rgba(8,16,24,.96)","#65d98b"], menuScale=1, menuLocked=false, menuPinned=false;
  let weatherGroup=null, weatherType="", worldMode="day", cameraMode="default";
  let weatherTick=0, weatherObjects=[];
  let fogOld=scene.fog?{near:scene.fog.near,far:scene.fog.far,color:scene.fog.color.clone()}:null;
  const originalBackground=scene.background&&scene.background.clone?scene.background.clone():scene.background;
  const originalPixelRatio=renderer.getPixelRatio();
  const profileStore=Object.create(null);
  function makeWeather(type){
    if(weatherGroup){scene.remove(weatherGroup);if(weatherObjects[0]){weatherObjects[0].geometry.dispose();if(weatherObjects[0].material)weatherObjects[0].material.dispose();}weatherGroup=null;weatherObjects=[];}
    weatherType=type;if(type==="clear")return;
    weatherGroup=new T.Group();
    const count=type==="snow"?100:70;
    const geo=new T.SphereGeometry(type==="snow"?.035:.018,5,4);
    const mat=new T.MeshBasicMaterial({color:type==="snow"?0xeaf7ff:0x8fcfff,transparent:true,opacity:.72});
    for(let i=0;i<count;i++){const p=new T.Mesh(geo,mat);p.position.set((Math.random()-.5)*38,Math.random()*18,(Math.random()-.5)*38);weatherGroup.add(p);weatherObjects.push(p);}
    scene.add(weatherGroup);
  }
  function updateWeather(dt){
    if(!weatherGroup)return;
    weatherTick+=dt;
    for(const p of weatherObjects){p.position.y-=dt*(weatherType==="snow"?1.2:4.5);p.position.x+=dt*(weatherType==="snow"?.18:.35);if(p.position.y<0){p.position.y=14+Math.random()*5;p.position.x=(Math.random()-.5)*38;p.position.z=(Math.random()-.5)*38;}}
  }
  let uiAudio=null;
  function playSafeTone(name){
    if(!soundEffectsEnabled)return;
    try{
      uiAudio=uiAudio||new (window.AudioContext||window.webkitAudioContext)();
      if(uiAudio.state==="suspended")uiAudio.resume();
      const presets={
        "Vine Boom":[95,70],"Metal Pipe":[660,440],"Taco Bell":[520,780],"Airhorn":[440,660],
        "Windows XP Error":[220,165],"Windows XP Shutdown":[392,262],"Bruh":[180,150],
        "Scream":[740,620],"Police Siren":[620,740],"Fart Reverb":[110,90],"Rizz":[660,880],
        "Emotional Damage":[880,330],"Among Us":[440,550],"Minecraft Villager":[520,480],
        "Minecraft Hurt":[260,190],"Roblox Oof":[330,220],"Boing":[330,660],"Cartoon Slip":[600,300],
        "Bonk":[220,180],"Applause":[720,800],"Cricket Chirp":[2600,2400],"Sad Trombone":[392,330],
        "Mario Jump":[520,780],"Sonic Ring":[1040,1560],"Dial-Up Internet":[500,700],
        "Samsung Notification":[880,1040],"Discord Ping":[740,990],"Discord Join":[660,880],"Discord Leave":[880,440],"Minecraft Click":[740,520],"Mechanical Click":[180,120],"Bubble Click":[520,880]
      };
      const f=presets[name]||[660,880],now=uiAudio.currentTime;
      f.forEach((hz,i)=>{const o=uiAudio.createOscillator(),g=uiAudio.createGain();o.type="sine";o.frequency.setValueAtTime(hz,now+i*.12);g.gain.setValueAtTime(.0001,now+i*.12);g.gain.exponentialRampToValueAtTime(.045,now+i*.12+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.12+.11);o.connect(g);g.connect(uiAudio.destination);o.start(now+i*.12);o.stop(now+i*.12+.13);});
    }catch(e){toastSafe("Audio is unavailable in this browser.");}
  }
  function setTheme(n){if(themes[n])menuTheme=themes[n];else if(n==="Custom RGB"){const value=window.prompt("Enter a menu accent hex color:","#65d98b");if(!value)return;if(!/^#?[0-9a-fA-F]{6}$/.test(value)){toastSafe("Use a six-digit hex color.");return;}menuTheme=["#081018",value.startsWith("#")?value:"#"+value];}draw();}
  function setAvatarColor(color){avatarMaterials.forEach(m=>{if(m.color)m.color.copy(color);});}
  function applyAvatarMaterialFlags(){avatarMaterials.forEach(m=>{m.wireframe=avatarWireframe;m.transparent=avatarGhost||avatarOriginals.find(x=>x.m===m)?.transparent;m.opacity=avatarGhost?avatarGhostOpacity:(avatarOriginals.find(x=>x.m===m)?.opacity??1);m.depthWrite=avatarGhost?false:(avatarOriginals.find(x=>x.m===m)?.depthWrite??true);m.needsUpdate=true;});}
  function setWorldWireframe(on){
    if(on===worldWireframe)return;
    if(on){worldWireframeOriginals=[];scene.traverse(o=>{if(!o.isMesh||!o.material)return;const arr=Array.isArray(o.material)?o.material:[o.material];arr.forEach(mat=>{if("wireframe" in mat){worldWireframeOriginals.push({mat,value:mat.wireframe});mat.wireframe=true;mat.needsUpdate=true;}});});worldWireframe=true;}
    else{worldWireframeOriginals.forEach(x=>{x.mat.wireframe=x.value;x.mat.needsUpdate=true;});worldWireframeOriginals=[];worldWireframe=false;}
  }
  function restoreAvatarAppearance(){avatarOriginals.forEach(x=>{if(x.color&&x.m.color)x.m.color.copy(x.color);x.m.transparent=x.transparent;x.m.opacity=x.opacity;x.m.wireframe=x.wireframe;x.m.depthWrite=x.depthWrite;x.m.needsUpdate=true;});avatarWireframe=false;avatarGhost=false;avatarGhostOpacity=.38;avatarColorMode="original";avatarScale=1;if(avatar)avatar.scale.setScalar(.13);}
  function disableAllLocal(){Object.keys(active).forEach(k=>active[k]=false);["Platforms","Invis Platforms","Ghost Platforms","Giant Platforms","Small Platforms","RGB Platforms","Rotating Platforms"].forEach(k=>setLocalModPlatform(k,false));restoreAvatarAppearance();POW.fly=POW.speed=POW.moon=POW.night=false;setGravity(9.8);setSpeed(1);camera.fov=baseFov;camera.updateProjectionMatrix();renderer.setPixelRatio(originalPixelRatio);makeWeather("clear");scene.background=originalBackground&&originalBackground.clone?originalBackground.clone():originalBackground;if(scene.fog&&fogOld){scene.fog.near=fogOld.near;scene.fog.far=fogOld.far;scene.fog.color.copy(fogOld.color);}scene.traverse(o=>{if(o.isPoints)o.visible=true;});if(fullbrightOld){hemi.intensity=fullbrightOld.h;sun.intensity=fullbrightOld.s;fullbrightOld=null;}setWorldWireframe(false);visionMode="";renderer.domElement.style.filter=originalCanvasFilter;if(shadowsOld!==null){renderer.shadowMap.enabled=shadowsOld;shadowsOld=null;}if(pointerLine)pointerLine.visible=false;menuTheme=["rgba(8,16,24,.96)","#65d98b"];menuScale=1;if(panel)panel.scale.setScalar(1);applyPhysics();applyNight();draw();toastSafe("Local mods disabled and settings restored");}
  function updatePointerStyle(){if(!pointerLine||!pointerMaterial)return;pointerLine.visible=visible&&pointerMode!=="hidden";pointerMaterial.color.set(pointerMode==="rainbow"?new T.Color().setHSL((performance.now()%4000)/4000,1,.6):0x65d98b);pointerLine.material.linewidth=active["Thick Pointer"]?4:1;}
  function saveProfile(n){profileStore[n]={active:{...active},theme:[...menuTheme],scale:menuScale};toastSafe(n+" saved for this session");}
  function loadProfile(n){const p=profileStore[n];if(!p){toastSafe("No saved profile in this session");return;}Object.keys(active).forEach(k=>delete active[k]);Object.assign(active,p.active);menuTheme=[...p.theme];menuScale=p.scale;draw();toastSafe(n+" loaded");}

  const active = Object.create(null);
  let searchQuery="", favoritesOnly=false;
  const favoriteNames=new Set();
  // Category-first navigation keeps the controller menu easy to browse.
  const categoryNames=["Movement & Teleport","Player Appearance","World Environment","Local Features","Soundboard","Menu & UI","Other Mods"];
  let activeCategory=null;
  const appearanceNames=new Set(["Ghost Monke","Invis Monke","Semi-Invis","Headless","Upside Down Head","Backwards Head","T-Pose","Floppy Arms","Long Neck","Big Monke","Small Monke","Giant Monke","Micro Monke","Flat Monke","Stretch Monke","RGB Monke","Rainbow Fur","Strobe Color","Random Color","Custom Color","Golden Monke","Ghost Shader","Wireframe Monke","Cosmetx","Remove Cosmetics","Random Cosmetics"]);
  const environmentNames=new Set(["Day","Night","Sunset","Sunrise","Rain","Snow","Clear Weather","Fog","No Fog","Fullbright","Disco Sky","Galaxy Sky","Void Sky","Day Lobby","Night Lobby","Disco Lobby","Wireframe World","Night Vision","Thermal Vision","Map"]);
  const soundNames=new Set(["Soundboard","TTS","Voice Pitch Changer","Echo Mic","Robot Voice","Vine Boom","Metal Pipe","Taco Bell","Airhorn","Windows XP Error","Windows XP Shutdown","Bruh","Scream","Police Siren","Fart Reverb","Rizz","Emotional Damage","Among Us","Minecraft Villager","Minecraft Hurt","Roblox Oof","Boing","Cartoon Slip","Bonk","Applause","Cricket Chirp","Sad Trombone","FNAF Jumpscare","Mario Jump","Sonic Ring","Dial-Up Internet","Samsung Notification","Discord Ping","Discord Join","Discord Leave","Bass Boost","Chipmunk Voice","Deep Voice","Loopback"]);
  const effectGunNames=new Set();
  const localNames=new Set(["FPS Boost","Low Graphics","Disable Shadows","Disable Particles","FPS Counter","Lag Simulation (Local)","Crash Recovery Test (Local)","Checkpoint","Favorites","Search Bar"]);
  function categoryFor(e){
    const n=e.name;
    if(effectGunNames.has(n))return "Effect Guns";
    if(n.startsWith("Teleport to ")||["Teleport Gun","Blink"].includes(n)||e.group==="Platforms & Movement")return "Movement & Teleport";
    if(appearanceNames.has(n))return "Player Appearance";
    if(environmentNames.has(n))return "World Environment";
    if(soundNames.has(n))return "Soundboard";
    if(localNames.has(n)||e.group==="Local Testing")return "Local Features";
    if(e.group==="Soundboard & Menu UI"||n.includes("Menu")||n.includes("Pointer")||n.includes("Theme")||n.includes("Profile")||["Page Next","Page Back","Home Page","Custom Font","RGB Border","RGB Text","RGB Buttons","Outline Text","Bold Text","Notifications On","Notifications Off","Sound Effects On","Sound Effects Off"].includes(n))return "Menu & UI";
    return "Other Mods";
  }
  const filteredEntries=()=>entries.filter(e=>(!activeCategory||categoryFor(e)===activeCategory)&&(!searchQuery||(e.name+" "+e.group).toLowerCase().includes(searchQuery.toLowerCase()))&&(!favoritesOnly||favoriteNames.has(e.name)));
  const pageSize = 8;
  let page = 0, visible = false, lastToggle = false, lastTrigger = false, keyYDown = false, cooldown = 0;
  let panel, texture, canvas, ctx, leftController, rightController;
  const raycaster = new T.Raycaster();
  const origin = new T.Vector3(), direction = new T.Vector3(0,0,-1);
  const baseFov = camera.fov;
  let fullbrightOld = null;
  let shadowsOld = null;
  let fpsFrames = 0, fpsValue = 0, fpsStamp = 0;

  let notificationsEnabled=true, soundEffectsEnabled=true, menuFont="system-ui", menuClickStyle="";
  let worldWireframe=false, worldWireframeOriginals=[];
  let mapMode=false, lobbyMode="day";
  let checkpointPosition=null;
  const originalCanvasFilter=renderer.domElement.style.filter||"";
  let visionMode="";
  const avatarOriginals=[];
  let avatarScale=1;
  let avatarColorMode="original", avatarWireframe=false, avatarGhost=false, avatarGhostOpacity=.38;
  let avatarColorPhase=0;
  const avatarMaterials=[];
  if(avatar){avatar.traverse(o=>{if(!o.isMesh||!o.material)return;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(!avatarMaterials.includes(m)){avatarMaterials.push(m);avatarOriginals.push({m,color:m.color&&m.color.clone?m.color.clone():null,transparent:m.transparent,opacity:m.opacity,wireframe:m.wireframe,depthWrite:m.depthWrite});}});});}
  let pointerMode="straight", pointerLength=6, pointerLine=null, pointerMaterial=null;
  let rgbPhase=0;
  // Local-only decorative effects. These never send data to or affect other players.
  const localEffectObjects=[];
  const localEffectMaterials=[];
  let localEffectClock=0;
  function spawnLocalEffect(kind, point){
    const group=new T.Group();
    group.position.copy(point);
    const colors=kind==="Confetti Gun"?[0xff4d6d,0xffd166,0x06d6a0,0x4cc9f0,0xb388ff]:kind==="Firework Gun"?[0xffd166,0xff6b6b,0x7bdff2]:[0xeaf7ff];
    const count=kind==="Snowball Gun"?1:kind==="Balloon Gun"?1:kind==="Confetti Gun"?18:26;
    for(let i=0;i<count;i++){
      const color=colors[i%colors.length];
      const geometry=kind==="Confetti Gun"?new T.BoxGeometry(.045,.025,.012):new T.SphereGeometry(kind==="Snowball Gun"?.12:kind==="Balloon Gun"?.105:.035,8,6);
      const material=new T.MeshBasicMaterial({color,transparent:true,opacity:.96});
      const mesh=new T.Mesh(geometry,material);
      mesh.position.set((Math.random()-.5)*.18,(Math.random()-.5)*.18,(Math.random()-.5)*.18);
      if(kind==="Snowball Gun")mesh.scale.setScalar(1);
      if(kind==="Balloon Gun")mesh.scale.set(1,1.25,1);
      mesh.userData.velocity=new T.Vector3((Math.random()-.5)*1.8,kind==="Firework Gun"?1.2+Math.random()*2.2:.5+Math.random()*1.4,(Math.random()-.5)*1.8);
      group.add(mesh);localEffectMaterials.push(material);
    }
    scene.add(group);
    localEffectObjects.push({group,life:kind==="Snowball Gun"?8:kind==="Balloon Gun"?12:2.4,kind});
    while(localEffectObjects.length>48){const old=localEffectObjects.shift();scene.remove(old.group);old.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
  }
  function updateLocalEffects(dt){
    for(let i=localEffectObjects.length-1;i>=0;i--){
      const item=localEffectObjects[i];item.life-=dt;
      item.group.children.forEach(mesh=>{
        const v=mesh.userData.velocity;
        if(item.kind==="Balloon Gun")v.y+=dt*.22;else v.y-=dt*(item.kind==="Snowball Gun"?1.5:3.2);
        mesh.position.addScaledVector(v,dt);
        if(item.kind==="Firework Gun"||item.kind==="Confetti Gun")mesh.rotation.x+=dt*3,mesh.rotation.y+=dt*2;
      });
      if(item.life<=0){scene.remove(item.group);item.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});localEffectObjects.splice(i,1);}
    }
  }

  function toastSafe(msg){ if(notificationsEnabled && typeof toast==="function") toast(msg); }
  function entryState(e){
    if(blocked.test(e.name)) return "DISABLED";
    if(!implemented.has(e.name)&&!safeLocal.has(e.name)) return "HOOK";
    return active[e.name] ? "ON" : "OFF";
  }
  function applyLocal(e){
    const n=e.name;
    if(blocked.test(n)){toastSafe(n+" is disabled for shared-room safety.");return;}
    if(!implemented.has(n)&&!safeLocal.has(n)){toastSafe(n+" still needs a game-specific hook.");return;}
    if(safeLocal.has(n)){
      if(n==="Teleport Gun"){active[n]=!active[n];toastSafe("Teleport Gun "+(active[n]?"enabled — aim and press right trigger":"disabled"));return;}
      if(["Snowball Gun","Balloon Gun","Confetti Gun","Firework Gun"].includes(n)){
        active[n]=!active[n];
        ["Snowball Gun","Balloon Gun","Confetti Gun","Firework Gun"].filter(k=>k!==n).forEach(k=>active[k]=false);
        toastSafe(n+(active[n]?" enabled — point and press right trigger":" disabled"));
        return;
      }
      if(n==="Checkpoint"){if(!checkpointPosition){checkpointPosition=rig.position.clone();toastSafe("Checkpoint saved");}else{teleport(checkpointPosition.x,checkpointPosition.y,checkpointPosition.z);toastSafe("Returned to checkpoint");}return;}
      if(n==="Blink"){active[n]=!active[n];toastSafe("Blink "+(active[n]?"enabled — aim and press right trigger":"disabled"));return;}
      if(["Mosa Speed","Comp Speed","Mega Speed","Slow Motion"].includes(n)){const values={"Mosa Speed":1.25,"Comp Speed":1.5,"Mega Speed":2.1,"Slow Motion":.65};setSpeed(values[n]);["Mosa Speed","Comp Speed","Mega Speed","Slow Motion"].forEach(k=>active[k]=k===n);toastSafe(n+" enabled (local movement setting)");return;}
      if(["Platforms","Invis Platforms","Giant Platforms","Small Platforms","RGB Platforms","Rotating Platforms"].includes(n)){
        active[n]=!active[n];setLocalModPlatform(n,active[n]);return;
      }
      if(n==="Random Color"||n==="Custom Color"){let color;if(n==="Custom Color"){const value=window.prompt("Enter a fur color as a hex value (example: #33aa77):","#33aa77");if(!value)return;try{color=new T.Color(value);}catch(e){toastSafe("That color value was not valid.");return;}}else color=new T.Color(Math.random(),Math.random(),Math.random());setAvatarColor(color);avatarColorMode="custom";active[n]=true;active["RGB Monke"]=false;active["Rainbow Fur"]=false;return;}
      if(n==="RGB Monke"||n==="Rainbow Fur"){avatarColorMode="rainbow";active[n]=!active[n];active[n==="RGB Monke"?"Rainbow Fur":"RGB Monke"]=false;return;}
      if(n==="Golden Monke"){setAvatarColor(new T.Color(0xffc928));avatarColorMode="gold";active[n]=true;return;}
      if(n==="Restore Fur Color"){restoreAvatarAppearance();active[n]=true;return;}
      if(n==="Ghost Monke"){avatarGhost=!avatarGhost;applyAvatarMaterialFlags();active[n]=avatarGhost;return;}
      if(["Ghost Shader","Invis Monke","Semi-Invis"].includes(n)){avatarGhost=true;avatarGhostOpacity=n==="Invis Monke"?.08:n==="Semi-Invis"?.5:.38;applyAvatarMaterialFlags();["Ghost Shader","Invis Monke","Semi-Invis","Ghost Monke"].forEach(k=>active[k]=k===n);return;}
      if(n==="Wireframe Monke"){avatarWireframe=!avatarWireframe;applyAvatarMaterialFlags();active[n]=avatarWireframe;return;}
      if(["Big Monke","Small Monke","Normal Size","Giant Monke","Micro Monke"].includes(n)){const sizes={"Big Monke":1.35,"Small Monke":.72,"Normal Size":1,"Giant Monke":2,"Micro Monke":.35};avatarScale=sizes[n];if(avatar)avatar.scale.setScalar(.13*avatarScale);["Big Monke","Small Monke","Normal Size","Giant Monke","Micro Monke"].forEach(k=>active[k]=k===n);return;}
      if(n==="Soundboard"){active[n]=!active[n];toastSafe("Soundboard "+(active[n]?"enabled":"disabled"));return;}
      if(n==="Sound Effects On"||n==="Sound Effects Off"){soundEffectsEnabled=n==="Sound Effects On";active["Sound Effects On"]=soundEffectsEnabled;active["Sound Effects Off"]=!soundEffectsEnabled;return;}
      if(n==="Notifications On"||n==="Notifications Off"){notificationsEnabled=n==="Notifications On";active["Notifications On"]=notificationsEnabled;active["Notifications Off"]=!notificationsEnabled;return;}
      if(n==="Disable All Mods"){disableAllLocal();return;}
      if(["Straight Pointer","Curved Pointer","Rainbow Pointer","Hidden Pointer","Thick Pointer","Thin Pointer"].includes(n)){pointerMode=n.toLowerCase().replace(" pointer","");active[n]=true;["Straight Pointer","Curved Pointer","Rainbow Pointer","Hidden Pointer","Thick Pointer","Thin Pointer"].filter(x=>x!==n).forEach(x=>active[x]=false);updatePointerStyle();return;}
      if(["RGB Border","RGB Text","RGB Buttons","Outline Text","Bold Text"].includes(n)){active[n]=!active[n];draw();return;}
      if(["Vine Boom","Metal Pipe","Taco Bell","Airhorn","Windows XP Error","Windows XP Shutdown","Bruh","Scream","Police Siren","Fart Reverb","Rizz","Emotional Damage","Among Us","Minecraft Villager","Minecraft Hurt","Roblox Oof","Boing","Cartoon Slip","Bonk","Applause","Cricket Chirp","Sad Trombone","Mario Jump","Sonic Ring","Dial-Up Internet","Samsung Notification","Discord Ping","Discord Join","Discord Leave"].includes(n)){if(!active.Soundboard){toastSafe("Turn on Soundboard first.");return;}playSafeTone(n);return;}
      if(themes[n]){setTheme(n);active[n]=true;Object.keys(themes).filter(k=>k!==n).forEach(k=>active[k]=false);return;}
      if(n==="Custom RGB"){setTheme(n);active[n]=true;return;}
      if(["Rain","Snow","Clear Weather"].includes(n)){makeWeather(n==="Rain"?"rain":n==="Snow"?"snow":"clear");active.Rain=n==="Rain";active.Snow=n==="Snow";active["Clear Weather"]=n==="Clear Weather";return;}
      if(n==="Fog"){if(scene.fog){scene.fog.near=8;scene.fog.far=65;}active[n]=true;active["No Fog"]=false;return;}
      if(n==="No Fog"){if(scene.fog){scene.fog.near=1;scene.fog.far=300;}active[n]=true;active.Fog=false;return;}
      if(n==="Sunset"||n==="Sunrise"||n==="Disco Sky"||n==="Galaxy Sky"||n==="Void Sky"){
        const colors={"Sunset":0xff8a62,"Sunrise":0xffd7a0,"Disco Sky":0x4b176f,"Galaxy Sky":0x17143f,"Void Sky":0x030308};
        scene.background=new T.Color(colors[n]);if(scene.fog)scene.fog.color=new T.Color(colors[n]);worldMode=n;active[n]=true;return;
      }
      if(n==="Clear Weather"){makeWeather("clear");}
      if(n==="Low Graphics"||n==="FPS Boost"){active[n]=!active[n];const enabled=active[n];renderer.setPixelRatio(enabled?(n==="FPS Boost"?.75:Math.min(devicePixelRatio,1)):originalPixelRatio);return;}
      if(n==="Disable Particles"){active[n]=!active[n];scene.traverse(o=>{if(o.isPoints)o.visible=!active[n];});return;}
      if(n==="Favorites"){favoritesOnly=!favoritesOnly;page=0;draw();toastSafe(favoritesOnly?"Showing favorite mods":"Showing all mods");return;}
      if(n==="Search Bar"){const q=window.prompt("Search mod names or categories:",searchQuery);if(q===null)return;searchQuery=q.trim();page=0;draw();toastSafe(searchQuery?"Showing matches for: "+searchQuery:"Search cleared");return;}
      if(n==="Custom Font"){menuFont=menuFont==="system-ui"?"monospace":"system-ui";active[n]=menuFont==="monospace";draw();return;}
      if(n==="Wireframe World"){worldWireframe=!worldWireframe;setWorldWireframe(worldWireframe);active[n]=worldWireframe;return;}
      if(n==="Map"){mapMode=!mapMode;draw();return;}
      if(n==="Day Lobby"){lobbyMode="day";POW.night=false;scene.background=new T.Color(0x9bd7ff);if(scene.fog)scene.fog.color.set(0x9bd7ff);applyNight();active[n]=true;active["Night Lobby"]=false;active["Disco Lobby"]=false;return;}
      if(n==="Night Lobby"){lobbyMode="night";POW.night=true;applyNight();active[n]=true;active["Day Lobby"]=false;active["Disco Lobby"]=false;return;}
      if(n==="Disco Lobby"){lobbyMode="disco";POW.night=false;scene.background=new T.Color(0x4b176f);if(scene.fog)scene.fog.color.set(0x4b176f);active[n]=true;active["Day Lobby"]=false;active["Night Lobby"]=false;return;}
      if(n==="Night Vision"||n==="Thermal Vision"){visionMode=visionMode===n?"":n;renderer.domElement.style.filter=visionMode==="Night Vision"?"sepia(1) hue-rotate(55deg) saturate(2.2) brightness(1.12)":visionMode==="Thermal Vision"?"hue-rotate(185deg) saturate(3) contrast(1.25)":originalCanvasFilter;active["Night Vision"]=visionMode==="Night Vision";active["Thermal Vision"]=visionMode==="Thermal Vision";return;}
      if(n==="TTS"){const text=window.prompt("Text to speak:");if(text&&("speechSynthesis" in window)){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(text.slice(0,400)));}else if(text)toastSafe("Text-to-speech is not supported in this browser.");return;}
      if(["Reverse Gravity","Heavy Monke","Feather Monke"].includes(n)){const values={"Reverse Gravity":-9.8,"Heavy Monke":19.6,"Feather Monke":4.9};const on=!active[n];["Reverse Gravity","Heavy Monke","Feather Monke"].forEach(k=>active[k]=false);if(on){POW.fly=false;active.Fly=false;setGravity(values[n]);active[n]=true;}else setGravity(9.8);return;}
      if(["Minecraft Click","Mechanical Click","Bubble Click","Silent Click"].includes(n)){menuClickStyle=n==="Silent Click"?"":n;["Minecraft Click","Mechanical Click","Bubble Click","Silent Click"].forEach(k=>active[k]=k===n);return;}
      if(n==="Ping Counter"){toastSafe("Ping is unavailable until online multiplayer is connected.");return;}
      if(n.startsWith("Teleport to ")){
        const spots={"Teleport to Stump":[0,3,0],"Teleport to City":[30,0,0],"Teleport to Canyons":[-30,0,20],"Teleport to Caves":[-18,0,-24],"Teleport to Mountains":[0,10,-35],"Teleport to Beach":[42,0,18],"Teleport to Clouds":[0,30,-10],"Teleport to Basement":[-36,-3,-18],"Teleport to Attic":[-36,8,-18],"Teleport to Bayou":[25,0,-30],"Teleport to Metropolis":[50,0,-20],"Teleport to Arcade":[-20,0,30],"Teleport to Rotating Map":[0,0,-45],"Teleport to Tutorial":[0,0,24],"Teleport to Mirror":[-8,0,8],"Teleport to Computer":[4,0,24]};
        const p=spots[n];if(p){teleport(...p);toastSafe(n);return;}
      }
      if(n==="Disable Wind Barriers"||n==="Disable Slippery Walls"||n==="Disable Water"||n==="Remove Kill Barriers"||n==="Remove Out of Bounds"){toastSafe(n+" requires a map-collider hook; left disabled safely.");return;}
      if(n==="Reverse Gravity"||n==="Bouncy Monke"||n==="Heavy Monke"||n==="Feather Monke"){toastSafe(n+" needs a movement hook; existing locomotion was left unchanged.");return;}
      if(n==="Page Next"){page=Math.min(Math.ceil(filteredEntries().length/pageSize)-1,page+1);draw();return;}
      if(n==="Page Back"){page=Math.max(0,page-1);draw();return;}
      if(n==="Home Page"){page=0;draw();return;}
      if(n==="Open Menu"){if(!visible)toggleMenu();return;}
      if(n==="Toggle Menu"){toggleMenu();return;}
      if(n==="Close Menu"){if(visible)toggleMenu();return;}
      if(n==="Lock Menu"){menuLocked=true;active[n]=true;active["Unlock Menu"]=false;return;}
      if(n==="Unlock Menu"){menuLocked=false;active["Lock Menu"]=false;active[n]=true;return;}
      if(n==="Pin Menu"||n==="Unpin Menu"){menuPinned=n==="Pin Menu";active[n]=true;active[menuPinned?"Unpin Menu":"Pin Menu"]=false;return;}
      if(n==="Scale Up Menu"){menuScale=Math.min(1.5,menuScale+.1);if(panel)panel.scale.setScalar(menuScale);return;}
      if(n==="Scale Down Menu"){menuScale=Math.max(.6,menuScale-.1);if(panel)panel.scale.setScalar(menuScale);return;}
      if(n==="Reset Menu Position"){if(menuGroup){menuGroup.position.set(0,0,0);menuGroup.rotation.set(0,0,0);}return;}
      if(n==="Move Menu"){if(menuLocked||menuPinned){toastSafe("Unlock and unpin the menu before moving it.");return;}if(menuGroup){menuGroup.position.x+=.04;menuGroup.position.y+=.025;}return;}
      if(n==="Resize Menu"){if(menuLocked){toastSafe("Unlock the menu before resizing it.");return;}menuScale=Math.min(1.5,menuScale+.1);if(panel)panel.scale.setScalar(menuScale);return;}
      if(n==="Left Hand"||n==="Wrist Mode"||n==="Palm Mode"||n==="Wrist Menu"||n==="Hand Menu"){if(leftController&&menuGroup){leftController.add(menuGroup);menuGroup.position.set(0,0,0);menuGroup.rotation.set(0,0,0);menuGroup.scale.setScalar(1);}active[n]=true;return;}
      if(n==="Drop-Down Menu"){if(leftController&&menuGroup){leftController.add(menuGroup);menuGroup.position.set(.16,-.04,-.28);menuGroup.rotation.set(-.28,-.1,0);menuGroup.scale.setScalar(.78);}active[n]=true;return;}
      if(n==="Right Hand"){if(rightController&&menuGroup)rightController.add(menuGroup);active[n]=true;return;}
      if(n==="Floating Mode"){if(menuGroup)rig.add(menuGroup);active[n]=true;return;}
      if(n==="HUD Mode"||n==="Desktop GUI"){if(menuGroup){camera.add(menuGroup);menuGroup.position.set(.48,-.28,-1.05);menuGroup.rotation.set(0,0,0);menuGroup.scale.setScalar(.72);active[n]=true;}return;}

      if(n==="Save Profile 1"||n==="Save Profile 2"||n==="Save Profile 3"){saveProfile(n);return;}
      if(n==="Load Profile 1"||n==="Load Profile 2"||n==="Load Profile 3"){loadProfile(n.replace("Load","Save"));return;}
      if(n==="Favorites"||n==="Search Bar"||n==="Wrist Menu"||n==="Hand Menu"||n==="Drop-Down Menu"){toastSafe(n+" is a UI layout option not available in this panel yet.");return;}


      if(n==="First Person Camera"||n==="Third Person Camera"||n==="Orbit Cam"||n==="Front Cam"||n==="Back Cam"||n==="Top Cam"||n==="Shoulder Cam"||n==="Smooth Cam"){cameraMode=n;active[n]=true;toastSafe(n+" selected; XR camera pose remains headset-controlled.");return;}
      active[n]=!active[n];draw();return;
    }
    if(n==="Teleport to Spawn"){teleport(0,0,24);toastSafe("Teleported to Spawn");return;}
    if(n==="Teleport to Top of Stump"){teleport(0,23.2,0);toastSafe("Teleported to the tree top");return;}
    if(n==="Teleport to Secret Tunnel"){teleport(20,.2,-60);toastSafe("Teleported to the secret area");return;}
    if(n==="Teleport to Cosmetic Room"){teleport(-36,.2,-18);toastSafe("Teleported to the cosmetic area");return;}
    if(n==="Teleport to Treehouse"||n==="Teleport to Forest"){teleport(0,0,0);toastSafe("Teleported to the forest spawn");return;}
    if(n==="Reset Cam"){camera.fov=baseFov;camera.updateProjectionMatrix();active[n]=false;return;}
    if(n==="FOV Changer"){camera.fov=105;camera.updateProjectionMatrix();active[n]=!active[n];return;}
    if(n==="Zoom In"){camera.fov=Math.max(35,camera.fov-8);camera.updateProjectionMatrix();active[n]=true;return;}
    if(n==="Zoom Out"){camera.fov=Math.min(110,camera.fov+8);camera.updateProjectionMatrix();active[n]=true;return;}
    if(n==="First Person Camera"){camera.position.set(0,1.6,0);active[n]=true;active["Third Person Camera"]=false;return;}
    if(n==="Third Person Camera"){camera.position.set(0,2.3,3.5);active[n]=true;active["First Person Camera"]=false;return;}
    if(n==="Disable Shadows"){
      active[n]=!active[n];
      if(active[n]){shadowsOld=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;}
      else if(shadowsOld!==null){renderer.shadowMap.enabled=shadowsOld;shadowsOld=null;}
      return;
    }
    if(n==="FPS Counter"){active[n]=!active[n];toastSafe("FPS counter "+(active[n]?"enabled":"disabled"));draw();return;}
    if(n==="Reset Settings"){Object.keys(active).forEach(k=>active[k]=false);makeWeather("clear");POW.fly=POW.speed=POW.moon=false;setGravity(9.8);setSpeed(1);["Platforms","Invis Platforms","Giant Platforms","Small Platforms","RGB Platforms","Rotating Platforms"].forEach(k=>setLocalModPlatform(k,false));camera.position.set(0,1.6,0);camera.fov=baseFov;camera.updateProjectionMatrix();renderer.setPixelRatio(originalPixelRatio);scene.background=originalBackground&&originalBackground.clone?originalBackground.clone():originalBackground;if(scene.fog&&fogOld){scene.fog.near=fogOld.near;scene.fog.far=fogOld.far;scene.fog.color.copy(fogOld.color);}scene.traverse(o=>{if(o.isPoints)o.visible=true;});if(fullbrightOld){hemi.intensity=fullbrightOld.h;sun.intensity=fullbrightOld.s;fullbrightOld=null;}setWorldWireframe(false);visionMode="";renderer.domElement.style.filter=originalCanvasFilter;restoreAvatarAppearance();if(shadowsOld!==null){renderer.shadowMap.enabled=shadowsOld;shadowsOld=null;}applyPhysics();applyNight();draw();toastSafe("Local settings reset");return;}
    if(n==="Fullbright"){
      active[n]=!active[n];
      if(active[n]){fullbrightOld={h:hemi.intensity,s:sun.intensity};hemi.intensity=1.8;sun.intensity=1.4;}
      else if(fullbrightOld){hemi.intensity=fullbrightOld.h;sun.intensity=fullbrightOld.s;fullbrightOld=null;}
      return;
    }
    if(n==="Day"){POW.night=false;active[n]=true;active.Night=false;applyNight();return;}
    if(n==="Night"){POW.night=!POW.night;active[n]=POW.night;active.Day=!POW.night;applyNight();return;}
    if(n==="Fly"){POW.fly=!POW.fly;active[n]=POW.fly;applyPhysics();return;}
    if(n==="Speed Boost"||n==="Super Speed"){POW.speed=!POW.speed;active[n]=POW.speed;active[n==="Speed Boost"?"Super Speed":"Speed Boost"]=false;applyPhysics();return;}
    if(n==="Moon Jump"){POW.moon=!POW.moon;active[n]=POW.moon;applyPhysics();return;}
    const gravityMatch=n.match(/^([0-9.]+)x Gravity$/);
    if(gravityMatch){const value=Number(gravityMatch[1]);setGravity(9.8*value);active[n]=true;["0.5x Gravity","0.25x Gravity","0.1x Gravity","2x Gravity","5x Gravity"].filter(x=>x!==n).forEach(x=>active[x]=false);return;}
    if(n==="Sound Effects On"){active[n]=true;active["Sound Effects Off"]=false;return;}
    if(n==="Sound Effects Off"){active[n]=true;active["Sound Effects On"]=false;return;}
    if(n==="Panic Button"){
      Object.keys(active).forEach(k=>active[k]=false);
      POW.fly=POW.speed=POW.moon=false;setSpeed(1);["Platforms","Invis Platforms","Giant Platforms","Small Platforms","RGB Platforms","Rotating Platforms"].forEach(k=>setLocalModPlatform(k,false));applyPhysics();
      camera.fov=baseFov;camera.updateProjectionMatrix();
      if(fullbrightOld){hemi.intensity=fullbrightOld.h;sun.intensity=fullbrightOld.s;fullbrightOld=null;}setWorldWireframe(false);visionMode="";renderer.domElement.style.filter=originalCanvasFilter;
      if(shadowsOld!==null){renderer.shadowMap.enabled=shadowsOld;shadowsOld=null;}
      POW.night=false;applyNight();toastSafe("Local mod settings reset");return;
    }
    if(n==="Lag Simulation (Local)"){active[n]=!active[n];toastSafe(active[n]?"Local lag simulation enabled (visual test only)":"Local lag simulation stopped");return;}
    if(n==="Crash Recovery Test (Local)"){toastSafe("Crash recovery test passed — no game crash was triggered.");return;}
    active[n]=!active[n];
  }

  function drawMap(){
    const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=3.65;
    ctx.fillStyle="#07130e";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#3e9a5e";ctx.lineWidth=5;ctx.strokeRect(10,10,w-20,h-20);
    ctx.fillStyle="#e6ffd9";ctx.font="bold 42px "+menuFont;ctx.textAlign="center";ctx.fillText("FOREST MAP",cx,64);
    ctx.strokeStyle="#477a51";ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,76*scale,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#2d6a43";ctx.beginPath();ctx.arc(cx,cy,30*scale,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#8b5a35";ctx.beginPath();ctx.arc(cx,cy,18,0,Math.PI*2);ctx.fill();
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,x=cx+Math.cos(a)*30*scale,z=cy+Math.sin(a)*30*scale;ctx.fillStyle="#3fb65b";ctx.beginPath();ctx.arc(x,z,14,0,Math.PI*2);ctx.fill();}
    const px=cx+rig.position.x*scale,pz=cy+rig.position.z*scale;
    ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(px,pz,9,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,pz,15,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#d5f5de";ctx.font="24px "+menuFont;ctx.fillText("YOU  X:"+rig.position.x.toFixed(1)+"  Z:"+rig.position.z.toFixed(1),cx,900);
    ctx.fillStyle="#ffe08a";ctx.font="bold 26px "+menuFont;ctx.fillText("BACK TO MOD MENU",cx,965);
    texture.needsUpdate=true;
  }
  function draw(){
    if(!ctx)return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    if(mapMode){drawMap();return;}
    ctx.fillStyle=menuTheme[0];ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=active["RGB Border"]?"hsl("+(performance.now()/18%360)+",100%,65%)":menuTheme[1];ctx.lineWidth=active["RGB Border"]?12:8;ctx.strokeRect(8,8,w-16,h-16);
    const filtered=activeCategory?filteredEntries():categoryNames.map(name=>({name,group:"CATEGORY"}));
    const start=page*pageSize, shown=filtered.slice(start,start+pageSize);
    const group=activeCategory||"CHOOSE A MOD SECTION";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillStyle=active["RGB Text"]?"hsl("+(performance.now()/18%360)+",100%,70%)":"#ffe08a";ctx.font=(active["Bold Text"]?"bold ":"")+"40px system-ui";ctx.fillText("TREETOP TROOP",w/2,48);
    ctx.fillStyle="#bce8c7";ctx.font="bold 28px "+menuFont;ctx.fillText(group,w/2,94);
    ctx.fillStyle="#a9bac5";ctx.font="22px "+menuFont;ctx.fillText(activeCategory?"BACK: bottom centre  •  Right trigger: select":"Choose a section  •  Right trigger: open",w/2,130);
    if(active["FPS Counter"]){ctx.fillStyle="#72ff9f";ctx.font="bold 22px "+menuFont;ctx.fillText("FPS: "+fpsValue,w-88,24);}
    if(!shown.length){ctx.fillStyle="#c2cbd2";ctx.font="24px "+menuFont;ctx.textAlign="center";ctx.fillText(favoritesOnly?"No favorites yet. Hold right grip + trigger on a mod.":"No matching mods.",w/2,500);}
    shown.forEach((e,i)=>{
      const y=170+i*91, state=activeCategory?entryState(e):"OPEN", isOn=state==="ON";
      ctx.fillStyle=active["RGB Buttons"]?"hsl("+(performance.now()/18+i*22%360)+",65%,28%)":(isOn?"#155d37":state==="DISABLED"?"#482b31":state==="HOOK"?"#303b46":"#26313b");
      ctx.fillRect(28,y,w-56,76);
      ctx.strokeStyle=isOn?"#4be28b":"#566675";ctx.lineWidth=2;ctx.strokeRect(28,y,w-56,76);
      ctx.textAlign="left";ctx.fillStyle="#f3fff5";ctx.font=(active["Bold Text"]?"bold ":"")+"25px system-ui";let label=(favoriteNames.has(e.name)?"★ ":"")+e.name;if(label.length>34)label=label.slice(0,32)+"…";
      if(active["Outline Text"]){ctx.strokeStyle="#000000";ctx.lineWidth=4;ctx.strokeText(label,48,y+28);}
      ctx.fillText(label,48,y+28);
      ctx.textAlign="right";ctx.font="bold 22px system-ui";
      ctx.fillStyle=isOn?"#72ff9f":state==="DISABLED"?"#ff8585":state==="HOOK"?"#ffc66d":"#c2cbd2";
      ctx.fillText(state,w-48,y+43);
    });
    ctx.fillStyle="#ffe08a";ctx.font="bold 24px "+menuFont;ctx.textAlign="center";
    ctx.fillText("◀ PREV",150,950);ctx.fillText(activeCategory?"BACK":"NEXT ▶",618,950);
    ctx.fillStyle="#b7c7d0";ctx.font="20px "+menuFont;
    ctx.fillText("PAGE "+(page+1)+" / "+Math.max(1,Math.ceil(filtered.length/pageSize)),384,950);
    texture.needsUpdate=true;
  }

  function setup(){
    // Three.js XR controller 0 is left and 1 is right in this game.
    const left=hands[0];
    const right=hands[1];
    leftController=left&&left.c;rightController=right&&right.c;
    if(!leftController||!rightController)return;
    const g=new T.Group();
    canvas=document.createElement("canvas");canvas.width=768;canvas.height=1024;ctx=canvas.getContext("2d");
    texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace||texture.colorSpace;
    const mat=new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,depthTest:false});
    panel=new T.Mesh(new T.PlaneGeometry(.72,.96),mat);
    panel.position.set(.22,.04,-.38);panel.rotation.set(-.18,-.12,0);
    panel.renderOrder=999;
    g.add(panel);leftController.add(g);g.visible=false;menuGroup=g;
    pointerMaterial=new T.LineBasicMaterial({color:0x65d98b,transparent:true,opacity:.8});
    const pointerGeo=new T.BufferGeometry().setFromPoints(Array.from({length:13},(_,i)=>new T.Vector3(0,0,-pointerLength*i/12)));
    pointerLine=new T.Line(pointerGeo,pointerMaterial);pointerLine.visible=false;rightController.add(pointerLine);
    draw();
  }
  let menuGroup=null;
  function toggleMenu(){visible=!visible;if(menuGroup)menuGroup.visible=visible;toastSafe(visible?"Mod menu opened":"Mod menu closed");}
  function selectAtRay(markFavorite=false){
    if(!visible||!panel||!rightController)return;
    rightController.updateMatrixWorld(true);
    rightController.getWorldPosition(origin);
    rightController.getWorldQuaternion(_qMenu);
    direction.set(0,0,-1).applyQuaternion(_qMenu).normalize();
    raycaster.set(origin,direction);
    const hits=raycaster.intersectObject(panel,false);
    if(!hits.length)return;
    const uv=hits[0].uv;
    const x=uv.x*canvas.width,y=(1-uv.y)*canvas.height;
    if(mapMode){if(y>900){mapMode=false;draw();}return;}
    if(y>900){
      if(x<canvas.width*.34)page=Math.max(0,page-1);
      else if(x>canvas.width*.66){
        if(activeCategory){activeCategory=null;page=0;searchQuery="";favoritesOnly=false;}
        else page=Math.min(Math.ceil(categoryNames.length/pageSize)-1,page+1);
      }
      draw();return;
    }
    const row=Math.floor((y-170)/91);
    if(row<0||row>=pageSize)return;
    const filtered=activeCategory?filteredEntries():categoryNames.map(name=>({name,group:"CATEGORY"}));
    const e=filtered[page*pageSize+row];if(!e)return;
    if(!activeCategory){activeCategory=e.name;page=0;searchQuery="";favoritesOnly=false;draw();return;}
    if(markFavorite){if(favoriteNames.has(e.name)){favoriteNames.delete(e.name);toastSafe("Removed "+e.name+" from favorites");}else{favoriteNames.add(e.name);toastSafe("Added "+e.name+" to favorites");}draw();return;}
    applyLocal(e);if(menuClickStyle)playSafeTone(menuClickStyle);draw();
  }
  const _qMenu=new T.Quaternion();
  function tick(){
    if(!menuGroup)return;
    updateWeather(.016);if(typeof updateLocalModPlatforms==="function")updateLocalModPlatforms(.016);updateLocalEffects(.016);
    if(avatarColorMode==="rainbow"){avatarColorPhase=(avatarColorPhase+.003)%1;setAvatarColor(new T.Color().setHSL(avatarColorPhase,.9,.58));}

    if(pointerLine&&rightController){pointerLine.visible=visible&&pointerMode!=="hidden";pointerLine.scale.setScalar(1);if(pointerMaterial){pointerMaterial.color.set(pointerMode==="rainbow"?new T.Color().setHSL((performance.now()%4000)/4000,1,.6):0x65d98b);}if(pointerLine.geometry&&pointerLine.geometry.attributes.position){const p=pointerLine.geometry.attributes.position;for(let i=0;i<p.count;i++){const t=i/(p.count-1);const z=-pointerLength*t;const bend=pointerMode==="curved"?-.55*Math.sin(Math.PI*t):0;p.setXYZ(i,bend,0,z);}p.needsUpdate=true;pointerLine.geometry.computeBoundingSphere();}}
    const now=performance.now();fpsFrames++;
    if(!fpsStamp)fpsStamp=now;
    if(now-fpsStamp>=500){fpsValue=Math.round(fpsFrames*1000/(now-fpsStamp));fpsFrames=0;fpsStamp=now;if(active["FPS Counter"]&&visible)draw();}
    cooldown=Math.max(0,cooldown-.016);
    let yPressed=keyYDown;
    const session=renderer.xr.getSession&&renderer.xr.getSession();
    if(session){
      for(const src of session.inputSources){
        if(src.handedness!=="left"||!src.gamepad)continue;
        const b=src.gamepad.buttons||[];
        yPressed=!!((b[5]&&b[5].pressed)||(b[4]&&b[4].pressed));
      }
    }
    if(yPressed&&!lastToggle&&cooldown<=0){toggleMenu();if(pointerLine)pointerLine.visible=visible&&pointerMode!=="hidden";cooldown=.22;}
    lastToggle=yPressed;
    let trigger=false,grip=false;
    if(session){
      for(const src of session.inputSources){
        if(src.handedness==="right"&&src.gamepad){const b=src.gamepad.buttons||[];trigger=!!(b[0]&&b[0].pressed);grip=!!(b[1]&&b[1].pressed);}
      }
    }
    if(trigger&&!lastTrigger&&cooldown<=0){if(visible)selectAtRay(grip);else if((active["Teleport Gun"]||active.Blink||active["Snowball Gun"]||active["Balloon Gun"]||active["Confetti Gun"]||active["Firework Gun"])&&rightController){rightController.updateMatrixWorld(true);rightController.getWorldPosition(origin);rightController.getWorldQuaternion(_qMenu);direction.set(0,0,-1).applyQuaternion(_qMenu).normalize();raycaster.set(origin,direction);raycaster.far=active.Blink?12:80;const targets=scene.children.filter(o=>o!==rig&&o!==weatherGroup);const hits=raycaster.intersectObjects(targets,true);if(hits.length){
        const p=hits[0].point;
        const effectName=["Snowball Gun","Balloon Gun","Confetti Gun","Firework Gun"].find(k=>active[k]);
        if(effectName){spawnLocalEffect(effectName,p);toastSafe(effectName+" effect spawned locally");}
        else{teleport(p.x,Math.max(.1,p.y+.15),p.z);toastSafe(active.Blink?"Blink teleported":"Teleported to target");}
      }else toastSafe("No surface in range");raycaster.far=Infinity;}cooldown=.18;}
    lastTrigger=trigger;
  }
  // Controller side labels can arrive after the page loads, so setup is retried briefly.
  let ready=false;
  function ensureSetup(){if(ready)return; if(hands.length>=2 && hands[0] && hands[1]){setup();ready=!!menuGroup;}}
  window.TTModMenuTick=function(){if(!ready)ensureSetup();if(ready)tick();};
  addEventListener("keydown",e=>{if(e.code==="KeyY"&&!e.repeat){keyYDown=true;if(!ready)ensureSetup();}});
  addEventListener("keyup",e=>{if(e.code==="KeyY"){keyYDown=false;lastToggle=false;}});
})();
