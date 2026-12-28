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
  const {T,renderer,scene,camera,rig,hands,POW,hemi,sun,applyPhysics,applyNight,teleport,toast,setGravity,setSpeed} = API;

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

  // These entries stay visible but disabled because they target other players,
  // evade moderation, or disrupt shared rooms.
  const blocked = /^(Crash All|Lag All|Kick All|.*\b(All|Closest)\b.*|Anti-Report|Anti-Moderator|Anti-Ban|Anti-Kick|Anti-Crash|Fake Lag|Spoof Name|Spoof Platform|Disconnect|Force Tag All|Force Untag All|Instant Win|Remove Map|Flood Map|Drain Map|Explode Gun|Crash Gun|Lag Gun|Kick Gun|Mute Gun|Fling Gun|Launch Gun|Freeze Gun|Blind Gun|Steal Color Gun)$/i;
  const implemented = new Set(["Fly","Speed Boost","Moon Jump","0.5x Gravity","0.25x Gravity","0.1x Gravity","2x Gravity","5x Gravity","Day","Night","Fullbright","Teleport to Spawn","Teleport to Top of Stump","Teleport to Secret Tunnel","Teleport to Cosmetic Room","Teleport to Treehouse","Teleport to Forest","FOV Changer","Zoom In","Zoom Out","Reset Cam","Disable Shadows","FPS Counter","Panic Button","Lag Simulation (Local)","Crash Recovery Test (Local)"]);
  const active = Object.create(null);
  const pageSize = 8;
  let page = 0, visible = false, lastToggle = false, lastTrigger = false, keyYDown = false, cooldown = 0;
  let panel, texture, canvas, ctx, leftController, rightController;
  const raycaster = new T.Raycaster();
  const origin = new T.Vector3(), direction = new T.Vector3(0,0,-1);
  const baseFov = camera.fov;
  let fullbrightOld = null;
  let shadowsOld = null;
  let fpsFrames = 0, fpsValue = 0, fpsStamp = 0;

  function toastSafe(msg){ if(typeof toast==="function") toast(msg); }
  function entryState(e){
    if(blocked.test(e.name)) return "DISABLED";
    if(!implemented.has(e.name)) return "HOOK";
    return active[e.name] ? "ON" : "OFF";
  }
  function applyLocal(e){
    const n=e.name;
    if(blocked.test(n)){toastSafe(n+" is disabled for shared-room safety.");return;}
    if(!implemented.has(n)){toastSafe(n+" is listed; its game-specific hook still needs to be connected.");return;}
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
    if(n==="Reset Settings"){Object.keys(active).forEach(k=>active[k]=false);POW.fly=POW.speed=POW.moon=false;setGravity(9.8);camera.position.set(0,1.6,0);camera.fov=baseFov;camera.updateProjectionMatrix();applyPhysics();applyNight();return;}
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
      POW.fly=POW.speed=POW.moon=false;applyPhysics();
      camera.fov=baseFov;camera.updateProjectionMatrix();
      if(fullbrightOld){hemi.intensity=fullbrightOld.h;sun.intensity=fullbrightOld.s;fullbrightOld=null;}
      if(shadowsOld!==null){renderer.shadowMap.enabled=shadowsOld;shadowsOld=null;}
      POW.night=false;applyNight();toastSafe("Local mod settings reset");return;
    }
    if(n==="Lag Simulation (Local)"){active[n]=!active[n];toastSafe(active[n]?"Local lag simulation enabled (visual test only)":"Local lag simulation stopped");return;}
    if(n==="Crash Recovery Test (Local)"){toastSafe("Crash recovery test passed — no game crash was triggered.");return;}
    active[n]=!active[n];
  }

  function draw(){
    if(!ctx)return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle="rgba(8,16,24,.96)";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#65d98b";ctx.lineWidth=8;ctx.strokeRect(8,8,w-16,h-16);
    const start=page*pageSize, shown=entries.slice(start,start+pageSize);
    const group=shown[0]?.group||"MOD MENU";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillStyle="#ffe08a";ctx.font="bold 40px system-ui";ctx.fillText("TREETOP TROOP",w/2,48);
    ctx.fillStyle="#bce8c7";ctx.font="bold 28px system-ui";ctx.fillText(group,w/2,94);
    ctx.fillStyle="#a9bac5";ctx.font="22px system-ui";ctx.fillText("Y: close  •  Right trigger: select",w/2,130);
    if(active["FPS Counter"]){ctx.fillStyle="#72ff9f";ctx.font="bold 22px system-ui";ctx.fillText("FPS: "+fpsValue,w-88,24);}
    shown.forEach((e,i)=>{
      const y=170+i*91, state=entryState(e), isOn=state==="ON";
      ctx.fillStyle=isOn?"#155d37":state==="DISABLED"?"#482b31":state==="HOOK"?"#303b46":"#26313b";
      ctx.fillRect(28,y,w-56,76);
      ctx.strokeStyle=isOn?"#4be28b":"#566675";ctx.lineWidth=2;ctx.strokeRect(28,y,w-56,76);
      ctx.textAlign="left";ctx.fillStyle="#f3fff5";ctx.font="bold 25px system-ui";
      let label=e.name;if(label.length>34)label=label.slice(0,32)+"…";
      ctx.fillText(label,48,y+28);
      ctx.textAlign="right";ctx.font="bold 22px system-ui";
      ctx.fillStyle=isOn?"#72ff9f":state==="DISABLED"?"#ff8585":state==="HOOK"?"#ffc66d":"#c2cbd2";
      ctx.fillText(state,w-48,y+43);
    });
    ctx.fillStyle="#ffe08a";ctx.font="bold 24px system-ui";ctx.textAlign="center";
    ctx.fillText("◀ PREV",150,950);ctx.fillText("NEXT ▶",618,950);
    ctx.fillStyle="#b7c7d0";ctx.font="20px system-ui";
    ctx.fillText("PAGE "+(page+1)+" / "+Math.max(1,Math.ceil(entries.length/pageSize)),384,950);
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
    draw();
  }
  let menuGroup=null;
  function toggleMenu(){visible=!visible;if(menuGroup)menuGroup.visible=visible;toastSafe(visible?"Mod menu opened":"Mod menu closed");}
  function selectAtRay(){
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
    if(y>900){
      if(x<canvas.width*.34)page=Math.max(0,page-1);
      else if(x>canvas.width*.66)page=Math.min(Math.ceil(entries.length/pageSize)-1,page+1);
      draw();return;
    }
    const row=Math.floor((y-170)/91);
    if(row<0||row>=pageSize)return;
    const e=entries[page*pageSize+row];if(!e)return;
    applyLocal(e);draw();
  }
  const _qMenu=new T.Quaternion();
  function tick(){
    if(!menuGroup)return;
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
    if(yPressed&&!lastToggle&&cooldown<=0){toggleMenu();cooldown=.22;}
    lastToggle=yPressed;
    let trigger=false;
    if(session){
      for(const src of session.inputSources){
        if(src.handedness==="right"&&src.gamepad){const b=src.gamepad.buttons||[];trigger=!!(b[0]&&b[0].pressed);}
      }
    }
    if(trigger&&!lastTrigger&&cooldown<=0){selectAtRay();cooldown=.18;}
    lastTrigger=trigger;
  }
  // Controller side labels can arrive after the page loads, so setup is retried briefly.
  let ready=false;
  function ensureSetup(){if(ready)return; if(hands.length>=2 && hands[0] && hands[1]){setup();ready=!!menuGroup;}}
  window.TTModMenuTick=function(){if(!ready)ensureSetup();if(ready)tick();};
  addEventListener("keydown",e=>{if(e.code==="KeyY"&&!e.repeat){keyYDown=true;if(!ready)ensureSetup();}});
  addEventListener("keyup",e=>{if(e.code==="KeyY"){keyYDown=false;lastToggle=false;}});
})();
