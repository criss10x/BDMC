import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const pi=Math.PI, green=0x7aba28,white=0xfff9e9,black=0x211916,skin=0xad5a32,yellow=0xffbb07,pink=0xe92469,silver=0xbec9cb
const materials=new Map()
const unit=new T.SphereGeometry(1,36,24)
function add(parent,m,x,y,z){parent.add(m);m.position.set(x,y,z);return m}
function group(...args){return add(args[0],new T.Group(),...args.slice(1))}
function mesh(p,g,c,...pos){
 if(!materials.has(c))materials.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:c===silver?.23:.47,metalness:c===silver?.6:0}))
 return add(p,new T.Mesh(g,materials.get(c)),...pos)
}
function oval(p,c,x,y,z,a,b=a,d=a){
 const m=mesh(p,unit,c,x,y,z);m.scale.set(a,b,d);return m
}
function box(p,c,x,y,z,w,h,d,r=.07){return mesh(p,new RoundedBoxGeometry(w,h,d,4,r),c,x,y,z)}
function ring(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,14,56),c,x,y,z)}
function line(p,c,r,...pts){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),16,r,10),c,0,0,0)
}
const logo=new T.TextureLoader().load('/logo.png')
logo.colorSpace=T.SRGBColorSpace
const decal=new T.MeshBasicMaterial({map:logo,transparent:true,depthWrite:false})
function badge(p,x,y,z,size,ry){
 const mark=mesh(p,new T.PlaneGeometry(size,size),decal,x,y,z);mark.rotation.y=ry;return mark
}
// A stylised rupiah prop, with a simple sun motif and a denomination.
function makeCash(parent){
 const cash=group(parent,0,0,0)
 const stack=group(cash,0,0,0)
 stack.rotation.order='YXZ'
 stack.rotation.y=-pi/2
 stack.rotation.x=-.48
 const c=document.createElement('canvas')
 c.width=512;c.height=224
 const ctx=c.getContext('2d')
 ctx.fillStyle='#dc3044';ctx.fillRect(0,0,512,224)
 ctx.fillStyle='#ff9b8c';ctx.beginPath();ctx.arc(100,108,73,0,2*pi);ctx.fill()
 ctx.fillStyle='#b91e35'
 for(let i=0;i<6;i++){
  ctx.beginPath();ctx.ellipse(100+29*Math.cos(i*pi/3),108+29*Math.sin(i*pi/3),25,12,i*pi/3,0,2*pi);ctx.fill()
 }
 ctx.fillStyle='#fff3de';ctx.font='bold 80px Arial';ctx.fillText('100.000',177,115,282)
 ctx.font='bold 40px Arial';ctx.fillText('Rp',181,48)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 for(let i=0;i<4;i++){
  const note=group(stack,0,.012*i,-.021*i)
  note.rotation.z=-i*.057
  box(note,i%2?0xff8682:0xd02740,0,0,0,.85,.378,.02,.009)
  if(!i)mesh(note,new T.PlaneGeometry(.836,.366),new T.MeshBasicMaterial({map}),0,0,.011)
 }
 return cash
}
export function build(world){
 const root=group(world,0,0,0)
 const wheels=[]
 for(const x of [-1.16,1.16]){
 const w=group(root,x,.47,0);wheels.push(w)
 ring(w,0x262322,0,0,0,.36,.11)
 oval(w,silver,0,0,0,.32,.32,.09)
 for(const s of [-1,1]){
 ring(w,white,0,0,.086*s,.264,.024)
 for(let j=0;j<6;j++){
 const a=j*pi/3
 oval(w,0x454140,.177*Math.sin(a),.177*Math.cos(a),.084*s,.044,.074,.015).rotation.z=-a
 }
 oval(w,silver,0,0,.115*s,.108,.108,.044)
 }}
 const bike=group(root,0,0,0)
 box(bike,white,-.16,.488,0,1.64,.17,.65)
 box(bike,0x43362a,-.24,.575,0,1.1,.055,.61)
 oval(bike,white,.884,.925,0,.902,.455,.452)
 oval(bike,green,.87,.852,0,.84,.3,.461)
 oval(bike,white,.83,.787,0,.81,.267,.464)
 box(bike,0x683d24,.61,1.323,0,1.46,.216,.846,.106)
 for(const s of [-1,1]){
 box(bike,0x343335,1.04,.51,.385*s,.95,.171,.163)
 line(bike,silver,.044,[-1.16,.47,.147*s],[-1.11,.85,.147*s],[-1,1.37,.147*s])
 }
 oval(bike,white,-1.19,.903,0,.57,.174,.264)
 oval(bike,green,-1.21,.968,0,.51,.13,.27)
 oval(bike,white,-1.002,1.118,0,.21,.697,.412).rotation.z=-.28
 oval(bike,green,-1.132,1.199,0,.088,.522,.196).rotation.z=-.28
 oval(bike,white,-.864,1.744,0,.23,.215,.53)
 for(const [x,c,r] of [[-1.04,silver,.215],[-1.101,0xffe19d,.18],[-1.136,0xfff6d8,.145]])oval(bike,c,x,1.76,0,.075,r,r)
 for(const s of [-1,1]){
 oval(bike,0xff8822,-1.146,1.31,.247*s,.098,.099,.054)
 oval(bike,black,-.81,1.742,.588*s,.063,.063,.192)
 line(bike,silver,.018,[-.86,1.74,.39*s],[-.94,1.97,.49*s],[-.94,2.058,.617*s])
 oval(bike,silver,-.94,2.082,.63*s,.062,.124,.115)
 }
 // Rear carrier and hinged lid
 box(bike,silver,1.544,1.323,0,.754,.086,.81)
 const cargo=group(bike,1.497,1.395,0)
 box(cargo,green,0,.32,0,.86,.669,.888,.098)
 for(const s of [-1,1]){
 box(cargo,white,0,.32,s*.446,.62,.468,.024)
 badge(cargo,0,.32,s*.461,.51,s===1?0:pi)
 }
 box(cargo,white,.43,.32,0,.022,.47,.62)
 badge(cargo,.445,.32,0,.52,pi/2)
 const lid=group(cargo,-.422,.656,0)
 box(lid,green,.422,.074,0,.9,.169,.926)
 box(lid,black,.87,0,0,.068,.16,.125)
 // Seat and standing poses share a hip pivot and articulated legs.
 const hip=group(world,.26,1.46,0)
 const rider=group(hip,-.26,-1.46,0)
 const legs=[],arms=[]
 const kamen=group(hip,0,.19,0)
 box(kamen,0x702448,0,-.633,0,.624,1.266,.817,.136)
 for(let i=0;i<5;i++){
 for(const h of [0,1]){
 box(kamen,0xffb956,-.315,-1.06+h*.119,.124*(i-2),.016,.061,.061,.006).rotation.x=.785
 }
 }
 box(kamen,0xf8a443,-.312,-1.144,0,.012,.018,.633)
 const knot=group(hip,0,.22,0)
 oval(knot,pink,-.328,0,.228,.092)
 box(knot,pink,-.343,-.2,.26,.077,.464,.127,.038).rotation.x=-.23
 oval(rider,0x62254b,.265,1.451,0,.31,.2,.364)
 for(const s of [-1,1]){
 const thigh=group(hip,0,0,s*.188)
 const shin=group(thigh,-.49,0,0)
 legs.push({thigh,shin,s})
 box(thigh,0x752952,-.234,0,0,.78,.353,.37,.15)
 box(shin,0x752952,0,-.217,0,.363,.759,.372,.12)
 const ankle=group(shin,0,0,0)
 legs.at(-1).ankle=ankle
 oval(ankle,skin,0,-.592,0,.111,.158,.111)
 oval(ankle,0x513323,-.069,-.712,0,.25,.112,.141)
 for(let i=0;i<3;i++){
 box(shin,0xf6a057,0,-.423+i*.144,s*.184,.067,.067,.017,.01).rotation.z=.78
 box(shin,0xf5a455,-.181,-.423+i*.144,0,.015,.078,.078,.006).rotation.x=.78
 }
 }
 oval(rider,yellow,.266,1.885,0,.361,.523,.398)
 oval(rider,pink,.257,1.678,0,.372,.096,.41)
 oval(rider,pink,.252,1.674,.408,.087)
 box(rider,pink,.328,1.477,.437,.132,.442,.064).rotation.z=.334
 for(const s of [-1,1]){
 const arm=group(rider,.289,2.067,s*.336)
 const thumb=oval(arm,skin,-.975,-.218,s*.174,.083,.049,.055)
 arms.push({s,arm,thumb})
 line(arm,yellow,.13,[0,0,0],[-.26,-.184,s*.128],[-.639,-.257,s*.192])
 oval(arm,yellow,0,0,0,.145)
 line(arm,skin,.082,[-.625,-.257,.192*s],[-.9,-.294,.227*s])
 oval(arm,skin,-.977,-.295,.238*s,.127,.104,.123)
 for(let j=0;j<3;j++)oval(arm,skin,-1.064,-.318,s*(.182+.055*j),.055,.069,.032)
 for(let j=0;j<3;j++)oval(arm,0xffdf5d,-.18-j*.163,-.11-j*.051,s*(.219+j*.042),.036)
 }
 const head=group(rider,.196,2.832,0)
 const bun=group(head,0,.119,-.418)
 oval(bun,black,0,0,0,.398,.369,.32)
 oval(head,black,0,.026,.008,.743,.693,.613)
 oval(head,black,0,-.006,.132,.757,.696,.68)
 oval(head,skin,0,-.085,.265,.663,.579,.615)
 const eyes=[]
 for(const s of [-1,1]){
 oval(head,black,s*.564,.16,.537,.114,.294,.138).rotation.z=s*.46
 oval(head,skin,s*.631,-.21,.306,.107,.133,.099)
 oval(head,yellow,s*.659,-.316,.356,.055)
 const eye=group(head,.244*s,-.057,.828);eyes.push(eye)
 oval(eye,0x2e1812,0,0,0,.093,.133,.057)
 oval(eye,white,-.027,.046,.051,.026)
 line(head,black,.019,[.149*s,.139,.803],[.24*s,.179,.763],[.339*s,.147,.73])
 oval(head,0xc85d37,.368*s,-.194,.766,.085,.036,.016).rotation.y=s*.61
 }
 oval(head,skin,0,-.158,.873,.065,.048,.052)
 line(head,0x501c14,.017,[-.132,-.255,.839],[0,-.302,.835],[.132,-.255,.839])
 // One continuous open-face shell. Cut the brow higher than the ear covers.
 const helmet=group(head,0,.023,.073)
 const shell=new T.SphereGeometry(1,80,36)
 const rim=[]
 for(let i=0;i<=80;i++){
 const a=i*pi/40
 const front=Math.sin(a)
 const cutoff=2.11-.98*T.MathUtils.smoothstep(front,.18,.65)
 for(let j=0;j<=36;j++){
 const b=j*cutoff/36
 const x=-.83*Math.cos(a)*Math.sin(b),y=.837*Math.cos(b),z=.873*front*Math.sin(b)
 shell.attributes.position.setXYZ(j*81+i,x,y,z)
 if(j===36)rim.push([x,y,z])
 }
 }
 shell.computeVertexNormals()
 mesh(helmet,shell,new T.MeshStandardMaterial({color:white,side:T.DoubleSide,roughness:.27}),0,0,0)
 mesh(helmet,new T.TubeGeometry(new T.CatmullRomCurve3(rim.slice(0,-1).map(v=>new T.Vector3(...v)),true),160,.028,10,true),black,0,0,0)
 for(const s of [-1,1]){
 oval(helmet,silver,.82*s,.02,.02,.026,.081,.081)
 oval(helmet,green,.842*s,.02,.02,.012,.054,.054)
 }
 badge(helmet,0,.524,.696,.32,0).rotation.x=-.68
 for(let j=0;j<5;j++){
 const a=2*j*pi/5
 oval(head,white,.617+.093*Math.sin(a),.016+.093*Math.cos(a),.615,.053,.097,.036).rotation.z=-a
 }
 oval(head,yellow,.617,.016,.658,.05)
 return {cash:makeCash(hip),kamen,knot,wheels,bike,lid,head,eyes,arms,legs,hip,helmet,bun,scooter:root}
}
