import * as T from 'three'
import {build} from './model.js'
const $=q=>document.querySelector(q)
const canvas=$('canvas')
const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(29,1,.1,80)
scene.add(root,new T.HemisphereLight(0xfffaff,0xf7dac1,1.65))
function light(x,y,z,p){
 const l=new T.DirectionalLight(0xfff8ec,p)
 l.position.set(x,y,z);scene.add(l);return l
}
light(3,5,-3,2.6)
const key=light(-4,7,3,2)
const {cash,bike,lid,wheels,eyes,head,hip,kamen,knot,arms,legs,helmet,bun,scooter}=build(root)
const palm=new T.Vector3()
const ctx=document.createElement('canvas').getContext('2d')
ctx.canvas.width=ctx.canvas.height=128
const grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#2b1d12aa');grad.addColorStop(1,'#2b1d1200')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const texture=new T.CanvasTexture(ctx.canvas)
for(const x of [0,-1.16,1.16]){
 const shadow=new T.Mesh(new T.PlaneGeometry(x?1:5,x?.52:1.9),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.set(x,0,0);scooter.add(shadow)
}
const feet=new T.Mesh(new T.PlaneGeometry(1.6,.94),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
feet.rotation.x=-Math.PI/2
root.add(feet)
const smooth=T.MathUtils.smoothstep
function pose(y,t){
 const step=smooth(y,.22,.82),turn=smooth(y,.18,.61),stand=smooth(y,.46,.84)
 const greet=smooth(y,1.06,1.95), park=smooth(y,.08,.92)
 const arrive=smooth(y,.02,.24)
 scooter.position.set(.57*park+.38*greet,0,-.51*park-.59*greet)
 scooter.rotation.y=.18*park+.24*greet
 bike.position.y=.012*Math.sin(t*4)*(1-arrive)
 hip.position.set(.26-.46*step-.83*stand+.4*greet,1.46+.13*Math.sin(Math.PI*step)-.146*stand+bike.position.y,1.05*step-.48*stand+.14*greet)
 hip.rotation.y=1.57*turn+.16*stand-.41*greet
 const drape=smooth(y,.67,.83)
 kamen.scale.set(1,.001+.999*drape,1)
 kamen.visible=drape>0
 knot.scale.setScalar(drape)
 for(const {thigh,shin,s,ankle} of legs){
 for(const part of thigh.children)if(part!==shin)part.visible=drape<.94
 for(const part of shin.children)if(part!==ankle)part.visible=drape<.94
 const bend=smooth(y,.43-.04*s,.8-.04*s)
 thigh.rotation.z=1.571*bend
 shin.rotation.z=-thigh.rotation.z-.064*(1-bend)
 thigh.position.z=s*(.19+.053*Math.sin(Math.PI*bend))
 }
 feet.position.set(hip.position.x,0,hip.position.z)
 feet.material.opacity=stand
 const offer=smooth(y,.69,.99)*(1-smooth(y,1.13,1.47))
 const show=smooth(offer,.48,.88)
 cash.visible=show>0
 cash.scale.setScalar(show)
 for(const {arm,s,thumb} of arms){
 const wave=s===1?greet*(1-offer):0
 const lower=smooth(y,.07,.39)
 arm.rotation.order='YXZ'
 arm.rotation.y=wave*1.47-s*.23*offer
 arm.rotation.z=lower*1.25-wave*(2.35+.19*Math.sin(5*t))-offer*(1.39+.021*Math.sin(t*2.4))
 arm.rotation.x=-s*.064*lower*(1-offer)
 arm.scale.setScalar(1-.24*lower+.075*wave+.15*offer)
 thumb.visible=show>0
 if(s===1 && cash.visible){
  // Follow the midpoint of the two mirrored grips, including the idle motion.
  arm.updateMatrix()
  palm.set(-.977,-.295,.238).applyMatrix4(arm.matrix)
  cash.position.set(palm.x-.26,palm.y-1.46+.092,0)
 }
 }
 const remove=smooth(y,.63,.86)
 helmet.visible=remove<1
 helmet.position.y=.023+.94*remove
 helmet.scale.setScalar(1-remove*remove)
 bun.scale.setScalar(.05+.95*remove)
 head.rotation.y=-.69+.078*Math.sin(t*1.3)-turn*.83-.26*stand+.26*greet
 head.rotation.z=.045*Math.cos(t*1.7)
 lid.rotation.z=smooth(y,.75,1.0)*(1-smooth(y,1,1.46))*1.12
 return {park,greet,arrive}
}
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches
const motion=$('#motion')
function label(){
 motion.textContent=paused?'▶':'Ⅱ'
 motion.setAttribute('aria-label',paused?'Play animation':'Pause animation')
}
label()
motion.onclick=()=>{paused=!paused;label()}
let rotation=0,start=null,angle=0
$('#turn').onclick=()=>rotation+=Math.PI/2
canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(start!==null){rotation+=(e.clientX-start)*.012;start=e.clientX}}
canvas.onlostpointercapture=()=>start=null
canvas.onkeydown=e=>{if(e.key.startsWith('Arrow'))rotation+=e.key==='ArrowLeft'?-.35:.35}
function launch(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl){
 canvas.style.background='center / contain no-repeat url(/ayu.png)'
 $('.controls').hidden=true;$('.controls').style.display='none';return
 }
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.shadowMap.enabled=true
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3})
 key.shadow.normalBias=.014
 root.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=m.receiveShadow=true})
 new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }).observe(canvas)
 document.body.classList.add('animated')
 const gallery=$('#photos')
 const panels=document.querySelectorAll('section>div')
 let wheelAngle=0
 let last=performance.now(),t=0
 function frame(now){
 const dt=Math.min(.05,(now-last)*.001);last=now
 if(gallery.getBoundingClientRect().top<=64){requestAnimationFrame(frame);return}
 if(!paused)t+=dt
 const y=Math.min(2,Math.max(0,scrollY/$('#home').offsetHeight))
 const mobile=innerWidth<=760 && innerHeight>620
 panels.forEach((panel,i)=>{const d=i-y; panel.style.visibility=mobile && Math.abs(d)>.5?"hidden":"visible"; panel.style.transform=mobile?"translateY("+d*70+"px)":""; panel.style.opacity=mobile?1-Math.abs(d)*.6:1})
 const {park,greet,arrive}=pose(y,t)
 angle+=(rotation-angle)*(1-Math.exp(-dt*12))
 const a=-.69+.58*park-.17*greet+angle+.055*Math.sin(t*.72)
 const distance=Math.max(9.6,(8.8+park*2.35)/camera.aspect)+.35*park-.58*greet
 const focus=1.69-.13*park
 camera.position.set(Math.sin(a)*distance,focus+1.32+.19*park,Math.cos(a)*distance)
 camera.lookAt(0,focus,0)
 root.position.x=paused?0:Math.exp(-t*4)*5
 eyes.forEach(m=>m.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(1.96*t+2)),180))
 if(!paused)wheelAngle+=dt*2.8*(1-arrive)
 wheels.forEach(w=>w.rotation.z=wheelAngle)
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
launch()
