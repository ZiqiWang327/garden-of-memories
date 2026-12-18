import * as T from 'https://esm.sh/three@0.169.0';
const $=s=>document.querySelector(s), scene=new T.Scene();
scene.fog=new T.FogExp2('#9ccad9',.021);
const cam=new T.PerspectiveCamera(49,innerWidth/innerHeight,.1,230);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let quality='auto', low=innerWidth<700, composer, bloomPass;
scene.add(new T.HemisphereLight(0xd9f5ff,0x315d49,2.2));
const sun=new T.DirectionalLight(0xfff4dd,2.4);sun.position.set(-18,30,-25);scene.add(sun);sun.target.position.set(0,0,0);scene.add(sun.target);
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,far:90});sun.shadow.bias=-.001;
const mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.88,emissive:c,emissiveIntensity:e});
function mesh(g,m,x=0,y=0,z=0,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
// Sky gradient lives in world space, with a broad, quiet sun glow.
mesh(new T.SphereGeometry(210,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=normalize(v).y;vec3 c=mix(vec3(.66,.83,.87),vec3(.18,.43,.66),smoothstep(-.08,.9,h));float light=pow(max(0.,dot(normalize(v),normalize(vec3(-.5,.45,-1.)))),26.);gl_FragColor=vec4(c+light*vec3(.2,.22,.2),1.);}'}));
function height(x,z){const clearing=1-Math.exp(-(x*x+z*z)/70);return (Math.sin(x*.105+z*.07)*1.8+Math.cos(z*.13-x*.035)*1.1+Math.sin(x*.23-z*.14)*.35)*clearing-.3}
const ground=new T.PlaneGeometry(320,320,180,180);ground.rotateX(-Math.PI/2);const pos=ground.attributes.position;
for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));ground.computeVertexNormals();
const terrain=mesh(ground,mat('#427e68'));terrain.receiveShadow=true;
// Distant rounded ridges and slender, abstract memorial silhouettes.
for(let i=0;i<15;i++){const x=(i-7)*15,z=-65-Math.random()*30;const hill=mesh(new T.SphereGeometry(1,32,20),mat(i%2?'#729ba9':'#628fa0'),x,-2,z);hill.scale.set(13+Math.random()*14,7+Math.random()*12,14);}
for(const [x,z,h] of [[-26,-47,13],[-20,-48,10],[29,-60,17]]){const o=mesh(new T.CylinderGeometry(.65,1.5,h,8),mat('#8eb5c0'),x,height(x,z)+h/2,z);o.rotation.z=.07;}
// Five delicate petals and a stem are merged into one reusable flower geometry.
function flowerGeometry(){const arrays={p:[],n:[],c:[]};function add(g,color){const a=g.toNonIndexed(),p=a.attributes.position,n=a.attributes.normal,c=new T.Color(color);arrays.p.push(...p.array);arrays.n.push(...n.array);for(let j=0;j<p.count;j++)arrays.c.push(c.r,c.g,c.b);a.dispose();g.dispose();}
let stem=new T.CylinderGeometry(.009,.015,.57,4);stem.translate(0,.285,0);add(stem,'#528e67');
for(let j=0;j<5;j++){const a=j*Math.PI*2/5,g=new T.SphereGeometry(1,5,3);g.scale(.065,.028,.115);g.rotateY(-a);g.translate(Math.sin(a)*.08,.59,Math.cos(a)*.08);add(g,'#e5faff');}
let core=new T.SphereGeometry(.034,5,3);core.translate(0,.61,0);add(core,'#fff2bb');const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arrays.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(arrays.n,3));g.setAttribute('color',new T.Float32BufferAttribute(arrays.c,3));return g;}
const uniforms={time:{value:0},wave:{value:-100}};
const flowerMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:'#9ddfff',emissiveIntensity:.22});
flowerMat.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader='uniform float time;uniform float wave;varying float vGlow;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 root=instanceMatrix[3].xyz;float phase=root.x*.47+root.z*.31;
transformed.x+=sin(time*.7+phase)*.075*pow(position.y/.65,2.);
float pulse=exp(-pow((length(root.xz)-wave)*.8,2.));vGlow=pulse;
transformed.xz*=1.+pulse*.55;transformed.y*=1.+pulse*.22;`);s.fragmentShader='varying float vGlow;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.28,.65,.8)*vGlow*1.6;');};
const maxFlowers=14500, flowers=new T.InstancedMesh(flowerGeometry(),flowerMat,maxFlowers),dummy=new T.Object3D();
let seed=61423;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<maxFlowers;i++){let x=(rand()-.5)*116,z=(rand()-.5)*116;while(Math.hypot(x,z)<2.5){x=(rand()-.5)*116;z=(rand()-.5)*116;}const s=.6+rand()*1.2;dummy.position.set(x,height(x,z),z);dummy.rotation.set((rand()-.5)*.28,rand()*6.28,(rand()-.5)*.28);dummy.scale.set(s,s*(.8+rand()*.4),s);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);flowers.setColorAt(i,new T.Color().setHSL(.52+rand()*.09,.3+rand()*.35,.57+rand()*.4));}scene.add(flowers);
const center=new T.Group();scene.add(center);center.position.y=height(0,0);
const stone=mesh(new T.SphereGeometry(1,32,24),mat('#c4e9e9',.18),0,.9,0,center);stone.scale.set(.54,1.15,.42);stone.castShadow=true;
const halo=mesh(new T.TorusGeometry(.64,.014,8,80),mat('#daf8ff',2),0,2.2,0,center);halo.rotation.x=.2;
const heartLight=new T.PointLight('#bdf5ff',8,8,2);heartLight.position.set(0,2,0);scene.add(heartLight);
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(225,251,255,1)');g.addColorStop(.14,'rgba(182,230,255,.8)');g.addColorStop(1,'rgba(137,219,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
const glow=glowTexture();const aura=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}));aura.position.set(0,1.7,0);aura.scale.set(6,7,1);scene.add(aura);
const wave=mesh(new T.RingGeometry(.97,1,120),new T.MeshBasicMaterial({color:'#c8f7ff',side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false}));wave.rotation.x=-Math.PI/2;
const moteCount=360,coords=new Float32Array(moteCount*3);for(let i=0;i<moteCount;i++){coords[i*3]=(rand()-.5)*65;coords[i*3+1]=rand()*8;coords[i*3+2]=(rand()-.5)*65;}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(coords,3));const motes=new T.Points(pg,new T.PointsMaterial({map:glow,size:.2,color:'#def7ff',transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending}));scene.add(motes);
const blessings=new T.Group();scene.add(blessings);const offerings=[];let blessingStart=-100,waveStart=-100,focus=0;
const birds=[];for(let i=0;i<16;i++){const bird=new T.Group();const wings=[];for(const side of [-1,1]){const wing=mesh(new T.SphereGeometry(1,6,3),mat('#e8f5ef'),side*.22,0,0,bird);wing.scale.set(.3,.025,.12);wings.push(wing);}bird.position.set((rand()-.5)*50,10+rand()*8,-25-rand()*25);scene.add(bird);birds.push({bird,wings,phase:rand()*6.28});}
// Broad translucent shafts, kept dim to avoid neon or overexposure.
for(let i=0;i<3;i++){const shaft=mesh(new T.ConeGeometry(3.8,40,24,1,true),new T.MeshBasicMaterial({color:'#d9f6ff',transparent:true,opacity:.018,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),-15+i*7,15,-18-i*7);shaft.rotation.z=-.42;}
const debug=$('#debug'),dot=$('#handDot'),notice=$('#notice'),video=$('#video'),state=$('#state');
const labels={palm:'Open Palm — Bloom Flowers',pinch:'Pinch — Offer a Flower',point:'Point — Reveal a Memory',fist:'Closed Fist — Send a Blessing'};
function closeMemory(){$('#memory').classList.remove('open');document.body.classList.remove('remembering');$('#memory').setAttribute('aria-hidden','true');$('[data-g="point"]').focus();}
$('#close-memory').onclick=closeMemory;$('#memory').onclick=e=>{if(e.target===$('#memory'))closeMemory()};document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMemory();if(e.key==='Tab'&&$('#memory').classList.contains('open')){e.preventDefault();$('#close-memory').focus();}});
function action(g){if(!labels[g])return;closeMemory();const now=performance.now()/1000;focus=1;document.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('active',b.dataset.g===g));
if(g==='palm'){waveStart=now;notice.textContent='Open your palm and let memories bloom.';}
if(g==='pinch'){if(offerings.length>=6){scene.remove(offerings[0].o);offerings.shift();}const o=mesh(flowers.geometry,flowerMat.clone(),-3,2,6);o.scale.setScalar(2);offerings.push({o,start:now});notice.textContent='A flower of light, a little love left here.';}
if(g==='point'){$('#memory').classList.add('open');$('#memory').setAttribute('aria-hidden','false');document.body.classList.add('remembering');$('#close-memory').focus();notice.textContent='Those small, warm moments are always with us.';}
if(g==='fist'){blessingStart=now;while(blessings.children.length)blessings.remove(blessings.children[0]);for(let i=0;i<(low?48:110);i++){const p=new T.Sprite(new T.SpriteMaterial({map:glow,color:i%3?'#bdeeff':'#fff1cf',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));const a=rand()*6.28,r=rand()*2;p.position.set(Math.cos(a)*r,.4+rand(),Math.sin(a)*r);p.userData={x:p.position.x,z:p.position.z,speed:.6+rand()*.8};p.scale.setScalar(.14+rand()*.13);blessings.add(p);}notice.textContent='May every memory rise as a gentle light.';}state.textContent='Gesture · '+labels[g];}
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>action(b.dataset.g));
let angle=0,pitch=.22,down=null;renderer.domElement.onpointerdown=e=>{down={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)};renderer.domElement.onpointermove=e=>{if(!down)return;angle=T.MathUtils.clamp(angle+(e.clientX-down.x)*.003,-.85,.85);pitch=T.MathUtils.clamp(pitch+(e.clientY-down.y)*.001,.12,.39);down={x:e.clientX,y:e.clientY}};renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>down=null;
function setQuality(q){quality=q;low=q==='low'||(q==='auto'&&innerWidth<700);flowers.count=low?6500:maxFlowers;pg.setDrawRange(0,low?140:moteCount);renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.5));renderer.shadowMap.enabled=!low;sun.castShadow=!low;if(composer)composer.setSize(innerWidth,innerHeight);$('#quality').value=q;}
$('#quality').onchange=e=>setQuality(e.target.value);setQuality('auto');
async function initBloom(){try{const [{EffectComposer},{RenderPass},{UnrealBloomPass}]=await Promise.all([import('https://esm.sh/three@0.169.0/examples/jsm/postprocessing/EffectComposer.js'),import('https://esm.sh/three@0.169.0/examples/jsm/postprocessing/RenderPass.js'),import('https://esm.sh/three@0.169.0/examples/jsm/postprocessing/UnrealBloomPass.js')]);composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,cam));bloomPass=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.3,.55,1.05);composer.addPass(bloomPass);composer.setSize(innerWidth,innerHeight);}catch(e){console.warn('Bloom unavailable; using native glow sprites.',e);}}initBloom();
let last=0,slowFrames=0;function frame(ms){requestAnimationFrame(frame);const t=ms/1000,dt=Math.min(t-last,.05);if(last&&dt>.034&&quality==='auto')slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(slowFrames>180&&!low){setQuality('low');state.textContent='Switched to Smooth quality · Adjust above';}last=t;uniforms.time.value=reduced?0:t;const age=t-waveStart,r=age*4;uniforms.wave.value=age<9?r:-100;wave.visible=age<9;wave.scale.setScalar(Math.max(.01,r));wave.position.y=height(0,0)+.05;wave.material.opacity=Math.max(0,.35*(1-age/9));
halo.rotation.y=t*.12;aura.material.opacity=.32+Math.sin(t*.7)*.06;focus*=Math.exp(-dt*.8);
for(let i=0;i<moteCount;i++){coords[i*3+1]+=dt*(reduced?0:.06);if(coords[i*3+1]>9)coords[i*3+1]=.1;}pg.attributes.position.needsUpdate=true;
offerings.forEach(f=>{const u=Math.min(1,(t-f.start)/4),ease=u*u*(3-2*u);f.o.position.set(-3*(1-ease),height(0,0)+.65+Math.sin(u*Math.PI)*1.8,6*(1-ease));f.o.rotation.y=t*.7;f.o.scale.setScalar(2-u*1.3);});for(let i=offerings.length-1;i>=0;i--)if(t-offerings[i].start>5){scene.remove(offerings[i].o);offerings[i].o.material.dispose();offerings.splice(i,1);heartLight.intensity=12;}
const bAge=t-blessingStart;blessings.children.forEach((p,i)=>{p.position.y+=dt*p.userData.speed;p.position.x=p.userData.x+Math.sin(t+i)*bAge*.06;p.material.opacity=Math.max(0,1-bAge/7);});if(bAge>7)while(blessings.children.length){const p=blessings.children[0];blessings.remove(p);p.material.dispose();}heartLight.intensity+=(8-heartLight.intensity)*dt;
birds.forEach(({bird,wings,phase},i)=>{if(!reduced)bird.position.x+=dt*.5;if(bird.position.x>40)bird.position.x=-40;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(t*1.8+phase)*.38);});
const radius=18-focus*.6;cam.position.set(Math.sin(angle)*radius,Math.max(height(Math.sin(angle)*radius,Math.cos(angle)*radius)+2.1,3.3+pitch*12)+(reduced?0:Math.sin(t*.25)*.035),Math.cos(angle)*radius);cam.lookAt(0,1.25,0);if(composer&&!low)composer.render();else renderer.render(scene,cam);}
requestAnimationFrame(frame);addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer?.setSize(innerWidth,innerHeight)});
window.demoGesture=action;window.gardenDiagnostics=()=>({flowers:flowers.count,quality:low?'low':'high',bloom:!!composer&&!low,offerings:offerings.length,blessings:blessings.children.length,angle,memory:$('#memory').classList.contains('open'),calls:renderer.info.render.calls});
// The original local MediaPipe engine is retained below, with camera lifecycle fixes.

let detector;
let trackingActive=false, starting=false, trackRAF=0, latched=null;
let previous=-1;
let candidate='';
let count=0;
let lastAt=0;
let detected=0;

function dist(a,b){
  return Math.hypot(a.x-b.x,a.y-b.y);
}


function classify(l) {
  const d = (a, b) => Math.hypot(
    l[a].x - l[b].x,
    l[a].y - l[b].y
  );

  const palmSize = Math.max(d(0, 9), 0.06);

  // Check extension using fingertip, wrist and joint distances.
  function extended(tip, pip, mcp) {
    const wristRatio = d(tip, 0) / Math.max(d(pip, 0), 0.001);
    const jointRatio = d(tip, mcp) / Math.max(d(pip, mcp), 0.001);
    return wristRatio > 1.15 && jointRatio > 1.45;
  }

  const index = extended(8, 6, 5);
  const middle = extended(12, 10, 9);
  const ring = extended(16, 14, 13);
  const pinky = extended(20, 18, 17);

  const fingers = [index, middle, ring, pinky];
  const openCount = fingers.filter(Boolean).length;

  // Check Pinch before the other gestures.
  const pinchRatio = d(4, 8) / palmSize;

  if (pinchRatio < 0.30 && (middle || ring || pinky)) {
    return {
      name: 'pinch',
      details: 'pinch=' + pinchRatio.toFixed(2)
    };
  }

  // Point: index extended, allowing one other finger to be misclassified.
  if (index && [middle, ring, pinky].filter(Boolean).length <= 1) {
    return {
      name: 'point',
      details: 'index extended'
    };
  }

  // Closed Fist: allow one finger to be misclassified as extended.
  if (openCount <= 1 && !index) {
    return {
      name: 'fist',
      details: 'folded fingers'
    };
  }

  // Open Palm
  if (openCount === 4) {
    return {
      name: 'palm',
      details: 'open fingers=' + openCount
    };
  }

  return {
    name: null,
    details: 'open=' + openCount +
             ' pinch=' + pinchRatio.toFixed(2)
  };
}


function loadScript(url,timeout=18000){
  return new Promise((resolve,reject)=>{
    const s=document.createElement('script');
    let done=false;
    const timer=setTimeout(
      ()=>finish(new Error('Loading timed out: '+url)),
      timeout
    );

    function finish(err){
      if(done)return;
      done=true;
      clearTimeout(timer);
      s.onload=s.onerror=null;
      err?reject(err):resolve();
    }

    s.onload=()=>finish();
    s.onerror=()=>finish(new Error('Could not load script: '+url));
    s.src=url;
    document.head.appendChild(s);
  });
}


async function loadVision() {
  const url = new URL(
    './mediapipe/vision_bundle.mjs',
    document.baseURI
  ).href;

  debug.textContent = 'Loading the gesture engine…';

  const mp = await import(url);

  if (!mp.HandLandmarker || !mp.FilesetResolver) {
    throw new Error('The gesture engine is missing a required component.');
  }

  debug.textContent = 'Gesture engine loaded';

  return mp;
}


function stopCamera(){
  trackingActive=false;cancelAnimationFrame(trackRAF);video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;video.style.display='none';dot.style.display='none';detector?.close();detector=null;previous=-1;candidate='';count=0;latched=null;
  document.querySelector('#start').textContent='◉ Enable Camera';debug.textContent='○ Camera off · Try the buttons below';
}
function cameraErrorMessage(error){
  const messages={
    NotAllowedError:'Camera access was denied. Allow it in your browser settings and try again.',
    PermissionDeniedError:'Camera access was denied. Allow it in your browser settings and try again.',
    NotFoundError:'No camera was found. Connect a camera and try again.',
    DevicesNotFoundError:'No camera was found. Connect a camera and try again.',
    NotReadableError:'The camera is unavailable. Close other apps using it and try again.',
    TrackStartError:'The camera is unavailable. Close other apps using it and try again.',
    OverconstrainedError:'This camera does not support the requested video settings.',
    SecurityError:'Camera access requires HTTPS or localhost.',
    AbortError:'Camera startup was interrupted. Please try again.'
  };
  if(!window.isSecureContext)return 'Camera access requires HTTPS or localhost.';
  return messages[error?.name]||'Could not start gesture recognition. Check your connection and try again.';
}
async function start(){
  if(starting)return;
  if(trackingActive){stopCamera();return;}
  starting=true;
  const b=document.querySelector('#start');
  b.disabled=true;
  state.textContent='Allow camera access to enable gestures…';
  debug.textContent='Preparing gesture recognition…';

  try{
    if(!navigator.mediaDevices?.getUserMedia){
      throw Error('Open this page over HTTPS or localhost and allow camera access.');
    }

    const stream=await navigator.mediaDevices.getUserMedia({
      video:{
        facingMode:'user',
        width:{ideal:640},
        height:{ideal:480}
      },
      audio:false
    });

    video.srcObject=stream;
    video.style.display='block';
    await video.play();

    const mp=await loadVision();

    debug.textContent='Gesture engine loaded · Preparing local runtime…';

    const files=await mp.FilesetResolver.forVisionTasks(
      new URL('./mediapipe/wasm/',document.baseURI).href
    );

    debug.textContent='Runtime ready · Loading the hand model…';

    detector=await mp.HandLandmarker.createFromOptions(files,{
      baseOptions:{
        modelAssetPath:new URL(
          './mediapipe/hand_landmarker.task',
          document.baseURI
        ).href,
        delegate:'CPU'
      },
      runningMode:'VIDEO',
      numHands:1,
      minHandDetectionConfidence:.45,
      minHandPresenceConfidence:.45,
      minTrackingConfidence:.45
    });

    state.textContent='Ready · Center your whole hand in the camera preview';
    debug.textContent='○ Ready · Waiting for a hand';
    b.textContent='◉ Disable Camera';
    trackingActive=true; b.disabled=false; latched=null;
    trackRAF=requestAnimationFrame(track);

  }catch(e){
    stopCamera();
    const message=cameraErrorMessage(e);
    state.textContent=message+' You can still use the gesture buttons.';
    debug.textContent='Camera unavailable · '+message;
    b.disabled=false;
    b.textContent='Retry Camera';
  }finally{starting=false;}
}

function track(){
  if(!trackingActive)return;
  if(video.readyState>=2&&video.currentTime!==previous){
    previous=video.currentTime;

    try{
      const result=detector.detectForVideo(video,performance.now());
      const l=result.landmarks?.[0];

      if(l){
        detected++;

        const point=l[9];
        dot.style.display='block';

        const rect=video.getBoundingClientRect();
        dot.style.left=(rect.left+(1-point.x)*rect.width)+'px';
        dot.style.top=(rect.top+point.y*rect.height)+'px';

        const reading=classify(l);
        const g=reading.name;

        if(g===candidate){
          count++;
        }else{
          candidate=g;
          count=1;
        }

        debug.textContent=
          '✓ Hand detected\n'+
          'Gesture: '+(labels[g]||'Transition')+
          ' · Stable for '+count+' frames\n'+
          reading.details+
          '\nFrames tracked: '+detected;

        if(g && count >= 5 && g!==latched && performance.now() - lastAt > 1200){
          action(g);
          latched=g;
          lastAt=performance.now();
          debug.textContent+='\n✓ Garden animation activated';
        }

      }else{
        candidate='';
        count=0;latched=null;
        dot.style.display='none';
        debug.textContent=
          'No hand detected · Show your whole hand\n'+
          'Use good lighting and stay 30–60 cm away';
      }

    }catch(e){
      debug.textContent='Tracking paused · Disable the camera and try again.';
      console.warn('Gesture tracking failed.',e);
    }
  }

  trackRAF=requestAnimationFrame(track);
}

document.querySelector('#start').onclick=start;
window.demoGesture=action;

window.classifyGesture=classify;
addEventListener("pagehide",stopCamera);
