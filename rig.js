/* Figur 3D: dasar MakeHuman (CC0). Semua gerakan = parameter pose yang diinterpolasi. */
import * as T from './lib/three.module.min.js';
const v=(x,y,z)=>new T.Vector3(x,y,z),qx=a=>new T.Quaternion().setFromAxisAngle(v(1,0,0),a*Math.PI/180),qa=(x,y,z,a)=>new T.Quaternion().setFromAxisAngle(v(x,y,z).normalize(),a*Math.PI/180);
const b64=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
export const MUS=['quad','glute','ham','abs','chest','back','delt','arm','calf'];
export function build(D){
  const n=D.n,B=D.bones.length,H={};for(const k in D.H)H[k]=v(...D.H[k]);
  const p16=b64(D.p,Uint16Array),q=b64(D.q,Uint16Array),j=b64(D.j,Uint8Array),w8=b64(D.w,Uint8Array),bi=Object.fromEntries(D.bones.map((b,i)=>[b,i]));
  let P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=D.lo[i%3]+p16[i]/65535*(D.hi[i%3]-D.lo[i%3]);
  let W=new Float32Array(n*B);for(let i=0;i<n;i++)for(let k=0;k<4;k++)W[i*B+j[i*4+k]]+=w8[i*4+k]/255;
  /* Catmull-Clark satu kali */
  const F=q.length/4,E=new Map,ed=[],vn=new Uint8Array(n),fc=new Float32Array(F*3);
  for(let f=0;f<F;f++)for(let k=0;k<4;k++){const a=q[f*4+k],b=q[f*4+(k+1)%4],key=a<b?a*65536+b:b*65536+a;let e=E.get(key);if(e==null){e=ed.length;E.set(key,e);ed.push([a,b,-1,-1])}ed[e][ed[e][2]<0?2:3]=f;for(let c=0;c<3;c++)fc[f*3+c]+=P[a*3+c]/4}
  const N=n+ed.length+F,Q=new Float32Array(N*3),X=new Float32Array(N*B),idx=new Uint32Array(F*24);
  const R=new Float32Array(n*3),Ff=new Float32Array(n*3),val=new Uint16Array(n),fv=new Uint16Array(n),bd=new Uint8Array(n);
  ed.forEach(([a,b,f,g],e)=>{const o=n+e;for(let c=0;c<3;c++){const m=(P[a*3+c]+P[b*3+c])/2;Q[o*3+c]=g<0?m:(m*2+fc[f*3+c]+fc[g*3+c])/4;R[a*3+c]+=m;R[b*3+c]+=m}for(let c=0;c<B;c++)X[o*B+c]=(W[a*B+c]+W[b*B+c])/2;val[a]++;val[b]++;if(g<0)bd[a]=bd[b]=1});
  for(let f=0;f<F;f++){for(let k=0;k<4;k++){const a=q[f*4+k];fv[a]++;for(let c=0;c<3;c++)Ff[a*3+c]+=fc[f*3+c];for(let c=0;c<B;c++)X[(n+ed.length+f)*B+c]+=W[a*B+c]/4}for(let c=0;c<3;c++)Q[(n+ed.length+f)*3+c]=fc[f*3+c]}
  for(let i=0;i<n;i++){const m=val[i];for(let c=0;c<3;c++)Q[i*3+c]=bd[i]?P[i*3+c]:(Ff[i*3+c]/fv[i]+2*R[i*3+c]/m+(m-3)*P[i*3+c])/m;for(let c=0;c<B;c++)X[i*B+c]=W[i*B+c]}
  const eid=(a,b)=>n+E.get(a<b?a*65536+b:b*65536+a);let t=0;
  for(let f=0;f<F;f++)for(let k=0;k<4;k++){const a=q[f*4+k],b=q[f*4+(k+1)%4],d=q[f*4+(k+3)%4],e1=eid(a,b),e2=eid(a,d),c=n+ed.length+f;idx.set([a,e1,c,a,c,e2],t);t+=6}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(Q,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();const nm=g.attributes.normal.array;
  /* lekukan: rata-rata tetangga dibanding normal */
  const L=new Float32Array(N*3),cn=new Uint16Array(N);for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){const a=idx[i+k],b=idx[i+(k+1)%3];for(let c=0;c<3;c++){L[a*3+c]+=Q[b*3+c];L[b*3+c]+=Q[a*3+c]}cn[a]++;cn[b]++}
  let cav=new Float32Array(N);for(let i=0;i<N;i++){let s=0,d=0;for(let c=0;c<3;c++){const x=L[i*3+c]/cn[i]-Q[i*3+c];s+=x*nm[i*3+c]}cav[i]=s*900}
  for(let r=0;r<2;r++){const s=new Float32Array(N),m=new Uint16Array(N);for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){const a=idx[i+k],b=idx[i+(k+1)%3];s[a]+=cav[b];m[a]++}for(let i=0;i<N;i++)cav[i]=(cav[i]+s[i]/m[i])/2}
  const si=new Uint16Array(N*4),sw=new Float32Array(N*4),fib=new Float32Array(N*4),m1=new Float32Array(N*4),m2=new Float32Array(N*4),m3=new Float32Array(N),ss=T.MathUtils.smoothstep;
  const ax={};for(const[b,a,c]of[['thigh','thigh','shin'],['shin','shin','foot'],['uarm','uarm','farm'],['farm','farm','hand']])for(const s of'LR')ax[b+s]=[H[a+s],H[c+s].clone().sub(H[a+s]).normalize()];
  const p=v(),u=v(),d=v(),x1=v(),x2=v();
  for(let i=0;i<N;i++){const r=[];for(let c=0;c<B;c++)if(X[i*B+c]>.004)r.push([X[i*B+c],c]);r.sort((a,b)=>b[0]-a[0]);r.length=Math.min(4,r.length);const s=r.reduce((a,b)=>a+b[0],0);r.forEach((e,k)=>{si[i*4+k]=e[1];sw[i*4+k]=e[0]/s});
    const G=k=>(X[i*B+bi[k+'L']]||0)+(X[i*B+bi[k+'R']]||0),o=k=>X[i*B+bi[k]]||0;p.fromArray(Q,i*3);const nz=nm[i*3+2],nx=nm[i*3],S=p.x>0?'L':'R',ax0=Math.abs(p.x);
    const th=G('thigh'),sh=G('shin'),ua=G('uarm'),fa=G('farm'),cl=G('clav'),tor=o('chest')+o('sp2')+o('sp1')+cl+o('root');
    let ff=0,cx=0,cy=0,NN=0;const ab=ss(.105-ax0,0,.02)*ss(p.y,1.0,1.03)*ss(1.27-p.y,0,.03)*ss(nz,.1,.4);
    const dom=r[0][1],dn=D.bones[dom];if(ax[dn]){const[o0,a0]=ax[dn];d.copy(p).sub(o0);d.addScaledVector(a0,-d.dot(a0));x1.set(0,0,1).addScaledVector(a0,-a0.z).normalize();x2.crossVectors(a0,x1);cx=d.dot(x1);cy=d.dot(x2);NN=dn.startsWith('thigh')?46:dn.startsWith('shin')?34:26;ff=ss(r[0][0],.72,.95)}
    else if(tor>.5){if(ab>.5){cx=3;cy=p.x;NN=700;ff=.7}else{const c=nz>0?H['uarm'+S]:H['uarm'+S];cx=(ax0-Math.abs(c.x)-.02);cy=p.y-(nz>0?1.36:1.30);if(p.y<1.2&&nz>0){cx=ax0+.5;cy=p.y-1.75}NN=nz>0?54:60;ff=ss(r[0][0],.4,.8)*ss(Math.hypot(cx,cy),.04,.1)}}
    fib.set([cx,cy,NN,ff],i*4);
    const lat=nx*(p.x>0?1:-1);
    const quad=th*ss(nz+.25*lat,-.05,.25)*ss(p.y,.53,.60)*ss(.93-p.y,0,.06),glute=(th+o('root'))*ss(-nz+.15*lat,.05,.35)*ss(p.y,.80,.85)*ss(1.04-p.y,0,.05),ham=(th+sh)*ss(-nz,.1,.4)*ss(p.y,.47,.54)*ss(.82-p.y,0,.05);
    const ch=ss(tor,.4,.7)*ss(nz,.05,.3)*ss(p.y,1.235,1.265)*ss(1.44-p.y,0,.03)*ss(.2-ax0,0,.03),bk=ss(tor,.4,.7)*ss(-nz,.0,.25)*ss(p.y,1.05,1.12)*ss(1.5-p.y,0,.04);
    const de=ss(p.y,1.27,1.31)*ss(ax0,.175,.205)*ss(1.5-p.y,0,.02)*ss(ua+cl,.4,.6)*ss(.30-ax0,0,.03),ar=ua*ss(1.36-p.y,0,.05)*ss(ax0,.19,.225),ca=sh*ss(-nz+.2*lat,.0,.3)*ss(p.y,.2,.28)*ss(.48-p.y,0,.04);
    m1.set([quad,glute,ham,ab],i*4);m2.set([ch,bk,de,ar],i*4);m3[i]=ca}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.setAttribute('aF',new T.BufferAttribute(fib,4));g.setAttribute('aM',new T.BufferAttribute(m1,4));g.setAttribute('aN',new T.BufferAttribute(m2,4));g.setAttribute('aC',new T.BufferAttribute(m3,1));g.setAttribute('aV',new T.BufferAttribute(cav,1));g.setAttribute('aR',new T.BufferAttribute(Q.slice(),3));
  const uni={uM:{value:new T.Vector4},uN:{value:new T.Vector4},uC:{value:0},uHi:{value:new T.Color('#a81a10')}};
  const mat=new T.MeshStandardMaterial({color:'#fff',roughness:.46,metalness:.12});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader='attribute vec4 aF,aM,aN;attribute float aC,aV;attribute vec3 aR;varying vec4 vF,vM,vN2;varying float vC,vV;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>',`vF=aF;vM=aM;vN2=aN;vC=aC;vV=aV;vR=aR;vec3 transformed=position;float ho=step(abs(aR.x),.32);float sho=ho*smoothstep(.70,.715,aR.y)*(1.-smoothstep(1.0,1.012,aR.y));transformed+=normal*.006*sho;`);
    s.fragmentShader=`varying vec4 vF,vM,vN2;varying float vC,vV;varying vec3 vR;uniform vec4 uM,uN;uniform float uC;uniform vec3 uHi;float gSho,gH;
      float h1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+s.fragmentShader
      .replace('#include <color_fragment>',`if(vR.y<.062&&abs(vR.x)<.32)discard;float ho=step(abs(vR.x),.32);gSho=ho*step(.71,vR.y)*(1.-step(1.004,vR.y));
        float a=atan(vF.y,vF.x)*floor(vF.z+.5);float st=sin(a+2.6*ns(vR*vec3(16.,7.,16.)))*.6+sin(a*2.3+4.*ns(vR*vec3(30.,9.,30.)))*.4;float fw=fwidth(a);st*=vF.w*(1.-gSho)*(1.-smoothstep(.7,2.2,fw));gH=st;
        float m=clamp(dot(vM,uM)+dot(vN2,uN)+vC*uC,0.,1.);m=smoothstep(.25,.7,m)*(1.-gSho*.0);
        float cv=clamp(vV,-1.,1.);vec3 base=mix(vec3(.075,.078,.085),vec3(.2,.207,.22),clamp(.5-cv*.9,0.,1.));base*=1.+st*.42;base*=1.-.5*smoothstep(.05,.7,cv);
        vec3 hi=uHi*(.95+st*.42)*(1.-.45*smoothstep(.05,.7,cv));vec3 col=mix(base,hi,m);
        float seam=smoothstep(.006,.0,abs(abs(vR.y-.71)))+smoothstep(.016,.012,abs(vR.y-.992));vec3 sh=mix(vec3(.035,.037,.045),vec3(.09,.095,.11),clamp(seam,0.,1.));sh=mix(sh,uHi*.55,m*.55);
        float sock=ho*(1.-smoothstep(.125,.128,vR.y));col=mix(col,vec3(.42),sock);diffuseColor.rgb=mix(col,sh,gSho);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.85,gSho);')
      };
  const mesh=new T.SkinnedMesh(g,mat);mesh.frustumCulled=false;mesh.castShadow=true;
  const bones=D.bones.map(()=>{const b=new T.Bone;b.matrixAutoUpdate=false;return b}),inv=D.bones.map(b=>new T.Matrix4().makeTranslation(...H[b].clone().negate().toArray()));
  bones.forEach(b=>mesh.add(b));mesh.bind(new T.Skeleton(bones,inv),new T.Matrix4());
  /* sepatu */
  const shoe=s=>{const sec=[[-.085,.022,.05],[-.074,.036,.095],[-.03,.043,.104],[.03,.045,.098],[.07,.049,.078],[.12,.053,.058],[.165,.048,.047],[.198,.031,.036],[.213,.009,.02]],pts=[],ix=[],K=18;sec.forEach(([z,w,h])=>{for(let k=0;k<K;k++){const a=k/K*2*Math.PI,c=Math.cos(a),q=Math.sin(a);pts.push(Math.sign(c)*Math.pow(Math.abs(c),.7)*w,h/2+Math.sign(q)*Math.pow(Math.abs(q),.7)*h/2,z)}});for(let r=0;r<sec.length-1;r++)for(let k=0;k<K;k++){const a=r*K+k,b=r*K+(k+1)%K;ix.push(a,b,a+K,b,b+K,a+K)}for(let k=1;k<K-1;k++)ix.push(0,k+1,k);const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(pts,3));G.setIndex(ix);G.computeVertexNormals();
    const o=new T.Group,m=new T.Mesh(G,new T.MeshStandardMaterial({color:'#1b1c20',roughness:.8,side:2})),so=new T.Mesh(G,new T.MeshStandardMaterial({color:'#e9e9ec',roughness:.7,side:2}));so.scale.set(1.05,.2,1.0);m.position.y=.006;m.castShadow=so.castShadow=true;o.add(m,so);return o};
  const shoes={L:shoe(),R:shoe()},grp=new T.Group;grp.add(mesh,shoes.L,shoes.R);
  const O=v(),fr=(dir,pole)=>{const x=dir.clone().normalize(),z=x.clone().cross(pole).normalize(),y=z.clone().cross(x);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))},rel=(a,b)=>b.clone().multiply(a.clone().invert());
  function setMuscles(o){uni.uM.value.set(o.quad||0,o.glute||0,o.ham||0,o.abs||0);uni.uN.value.set(o.chest||0,o.back||0,o.delt||0,o.arm||0);uni.uC.value=o.calf||0}
  /* pose: root{p,r}, sp1 sp2 chest neck head (derajat, ke depan +), foot{L,R}{p,r,pole}, hand{L,R}{on,p,f,n,pole}, curl */
  function pose(o){const Dq={},Ps={},G={},GX={},set=(b,qq,par)=>{Dq[b]=qq;Ps[b]=par?H[b].clone().sub(H[par]).applyQuaternion(Dq[par]).add(Ps[par]):v(...o.root.p)};
    set('root',qx(o.root.r));set('sp1',Dq.root.clone().multiply(qx(o.sp1||0)),'root');set('sp2',Dq.sp1.clone().multiply(qx(o.sp2||0)),'sp1');set('chest',Dq.sp2.clone().multiply(qx(o.chest||0)),'sp2');set('neck',Dq.chest.clone().multiply(qx(o.neck||0)),'chest');set('head',Dq.neck.clone().multiply(qx(o.head||0)),'neck');
    const at=(b,l)=>v(...l).applyQuaternion(Dq[b]).add(Ps[b]);
    const ik=(A,Tg,l1,l2,pole)=>{const d=Tg.clone().sub(A),L=Math.min(d.length(),(l1+l2)*.9995);d.normalize();const c=(l1*l1+L*L-l2*l2)/(2*l1*L),pp=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[A.clone().addScaledVector(d,l1*c).addScaledVector(pp,l1*Math.sqrt(Math.max(0,1-c*c))),A.clone().addScaledVector(d,L),pp]};
    for(const s of['L','R']){const m=s=='L'?1:-1,fo=s=='R'&&o.footR||o.foot;
      set('thigh'+s,Dq.root,'root');const hip=Ps['thigh'+s],tg=v(fo.p[0]*m,fo.p[1],fo.p[2]),[K,F2,pp]=ik(hip,tg,H['shin'+s].distanceTo(H['thigh'+s]),H['foot'+s].distanceTo(H['shin'+s]),v((fo.pole?.[0]||0)*m,fo.pole?.[1]||0,fo.pole?.[2]??1));
      const rp=v(0,0,1),r1=H['shin'+s].clone().sub(H['thigh'+s]),r2=H['foot'+s].clone().sub(H['shin'+s]);Dq['thigh'+s]=rel(fr(r1,rp),fr(K.clone().sub(hip),pp));Dq['shin'+s]=rel(fr(r2,rp),fr(F2.clone().sub(K),pp));Ps['shin'+s]=K;Ps['foot'+s]=F2;
      Dq['foot'+s]=qa(0,1,0,(fo.out||0)*m).multiply(qx(fo.r||0));Ps['toe'+s]=H['toe'+s].clone().sub(H['foot'+s]).applyQuaternion(Dq['foot'+s]).add(F2);Dq['toe'+s]=Dq['foot'+s];
      const S=shoes[s];S.quaternion.copy(Dq['foot'+s]).multiply(qa(0,1,0,-4*m));S.position.copy(v(0,-.0723,0).applyQuaternion(Dq['foot'+s]).add(F2));
      const h=s=='R'&&o.handR||o.hand,on=h.on&&h.on!='sh'?h.on:0,dv=a=>{const q=v(a[0]*m,a[1],a[2]).normalize();return on?q.applyQuaternion(Dq[on]):q};
      set('clav'+s,Dq.chest.clone().multiply(qa(0,0,1,(h.sh||0)*m)).multiply(qa(0,1,0,-(h.pro||0)*m)),'chest');set('uarm'+s,Dq['clav'+s],'clav'+s);const A=Ps['uarm'+s],ru=H['farm'+s].clone().sub(H['uarm'+s]),rf=H['hand'+s].clone().sub(H['farm'+s]),ra=H['hand'+s].clone().sub(H['uarm'+s]).normalize(),rpo=ru.clone().addScaledVector(ra,-ru.dot(ra)).normalize();
      const rh=H['fing'+s].clone().sub(H['hand'+s]).normalize(),rt=H['thum'+s].clone().sub(H['hand'+s]),rn=(m>0?rh.clone().cross(rt):rt.clone().cross(rh)).normalize(),hD=rel(fr(rh,rn),fr(dv(h.f),dv(h.n))),gl=rh.clone().multiplyScalar(.088).addScaledVector(rn,.024),hT=on?at(on,[h.p[0]*m,h.p[1],h.p[2]]):v(h.p[0]*m,h.p[1],h.p[2]);if(h.on=='sh')hT.add(A);if(h.g)hT.sub(gl.clone().applyQuaternion(hD));
      const[El,Wr,ap]=ik(A,hT,ru.length(),rf.length(),dv(h.pole));Dq['uarm'+s]=rel(fr(ru,rpo),fr(El.clone().sub(A),ap));let fD=rel(fr(rf,rpo),fr(Wr.clone().sub(El),ap));Ps['farm'+s]=El;Ps['hand'+s]=Wr;
            const q=fD.clone().invert().multiply(hD),ad=rf.clone().normalize(),tw=2*Math.atan2(q.x*ad.x+q.y*ad.y+q.z*ad.z,q.w),t2=((tw+3*Math.PI)%(2*Math.PI))-Math.PI;fD=fD.multiply(new T.Quaternion().setFromAxisAngle(ad,t2*.55));Dq['farm'+s]=fD;Dq['hand'+s]=hD;
      const cx=rh.clone().cross(rn).normalize(),cu=(a)=>new T.Quaternion().setFromAxisAngle(cx,a*Math.PI/180);for(const k of'2345'){set('fa'+k+s,hD.clone().multiply(cu(h.c1||0)),'hand'+s);set('fb'+k+s,Dq['fa'+k+s].clone().multiply(cu(h.c2||0)),'fa'+k+s)}set('thum'+s,hD.clone().multiply(cu(h.ct||0)).multiply(new T.Quaternion().setFromAxisAngle(rh,(h.g?-28:0)*m*Math.PI/180)),'hand'+s);G[s]=gl.clone().applyQuaternion(hD).add(Wr);GX[s]=rh.clone().cross(rn).applyQuaternion(hD).normalize()}
    D.bones.forEach((b,i)=>{bones[i].matrix.compose(Ps[b],Dq[b],v(1,1,1));bones[i].matrixWorldNeedsUpdate=true});return{Ps,Dq,at,G,GX}}
  return{group:grp,mesh,pose,setMuscles,H}}
export const lerpPose=(a,b,k)=>{if(typeof a=='number')return a+((b??a)-a)*k;if(Array.isArray(a))return a.map((x,i)=>lerpPose(x,b?.[i],k));if(a&&typeof a=='object'){const o={};for(const i in a)o[i]=lerpPose(a[i],b?.[i],k);return o}return a};
/* M.rel: palang berjalan di rel tegak (Smith), jadi badan digeser sampai palang tepat di z itu */
export const solve=(fig,M,k)=>{const o=lerpPose(M.a,M.b,k);let r=fig.pose(o);if(M.rel!=null)for(let i=0;i<4;i++){const d=(r.G.L.z+r.G.R.z)/2-M.rel;if(Math.abs(d)<.0005)break;o.root.p[2]-=d;r=fig.pose(o)}return r};
export function stage(cv,W,Hh,clear){const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:!!clear,preserveDrawingBuffer:!clear});r.setPixelRatio(Math.min(2,self.devicePixelRatio||1));r.setSize(W,Hh,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.2;
  const s=new T.Scene;s.background=clear?null:new T.Color('#ececef');s.add(new T.HemisphereLight('#ffffff','#8d8f96',1.15));const k=new T.DirectionalLight('#fff',3.1);k.position.set(1.6,3.4,2.2);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-1.6,right:1.6,top:1.9,bottom:-1.2,near:.5,far:8});k.shadow.bias=-.0004;k.shadow.normalBias=.035;k.shadow.radius=6;const m=new T.DirectionalLight('#dfe8ff',1.9);m.position.set(-2.5,1.8,-2);s.add(k,m);
  const f=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.22}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);const c=new T.PerspectiveCamera(26,W/Hh,.1,30);return{r,s,c}}

const MT={pad:()=>new T.MeshStandardMaterial({color:'#33353b',roughness:.75}),met:()=>new T.MeshStandardMaterial({color:'#b4b7bf',roughness:.32,metalness:.75}),dk:()=>new T.MeshStandardMaterial({color:'#26282d',roughness:.6,metalness:.25}),band:()=>new T.MeshStandardMaterial({color:'#2a78d0',roughness:.6}),mat:()=>new T.MeshStandardMaterial({color:'#c9ccd3',roughness:.95})};
const cyl=(r,l,m,n=24)=>new T.Mesh(new T.CylinderGeometry(r,r,l,n),m);
function dumbbell(){const g=new T.Group;g.add(cyl(.014,.14,MT.met()));for(const y of[-1,1]){const h=cyl(.055,.075,MT.dk(),6);h.position.y=y*.1;g.add(h)}return g}
function kettle(){const g=new T.Group,b=new T.Mesh(new T.SphereGeometry(.098,28,20),MT.dk()),h=new T.Mesh(new T.TorusGeometry(.058,.015,12,28,Math.PI*1.25),MT.met());b.position.y=-.165;b.scale.y=.94;const f=cyl(.062,.02,MT.dk());f.position.y=-.258;h.rotation.z=-Math.PI*.125;h.position.y=-.052;h.scale.set(1.15,1,1);g.add(b,h,f);return g}
function barbell(P=.225){const g=new T.Group;g.add(cyl(.013,2.05,MT.met()));for(const y of[-1,1]){const p=cyl(P,.045,MT.dk(),48),q=cyl(P*.75,.03,MT.pad(),40),k=cyl(.05,.052,MT.met());p.position.y=y*.74;q.position.y=y*.785;k.position.y=y*.74;g.add(p,q,k)}return g}
const Y=v(0,1,0),span=(m,a,b)=>{const d=b.clone().sub(a);m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(Y,d.normalize())};
/* alat untuk satu gerakan; update(r) dipanggil tiap frame */
export function props(M){const g=new T.Group,U=[];for(const[k,...a]of M.set||[]){if(k=='box'){const[p,s,rx=0,m='pad']=a,b=new T.Mesh(new T.BoxGeometry(...s),MT[m]());b.position.set(...p);b.rotation.x=rx*Math.PI/180;g.add(b)}if(k=='rod'){const[p,q,rad=.02,m='met']=a,c=cyl(rad,1,MT[m](),16);span(c,v(...p),v(...q));g.add(c)}}
  const mid=r=>r.G.L.clone().add(r.G.R).multiplyScalar(.5);
  for(const[k,...a]of M.held||[]){
    if(k=='bar'||k=='rodbar'){const b=k=='bar'?barbell(a[0]):cyl(.014,a[0]||.9,MT.met());b.rotation.z=Math.PI/2;g.add(b);U.push(r=>b.position.copy(mid(r)))}
    if(k=='smith'){const b=barbell(.2);b.rotation.z=Math.PI/2;g.add(b);const sl=[-1,1].map(s=>{const q=new T.Mesh(new T.BoxGeometry(.06,.13,.075),MT.dk());g.add(q);return[s,q]});U.push(r=>{const y=mid(r).y;b.position.set(0,y,a[0]);sl.forEach(([s,q])=>q.position.set(s*.6,y,a[0]))})}
    if(k=='att'){const[bn,p,s,m='pad',rx=0]=a,b=new T.Mesh(new T.BoxGeometry(...s),MT[m]());g.add(b);U.push(r=>{b.position.copy(r.at(bn,p));b.quaternion.copy(r.Dq[bn]).multiply(qx(rx))})}
    if(k=='dbs'||k=='db1'){for(const s of k=='dbs'?['L','R']:['L']){const d=dumbbell();g.add(d);U.push(r=>{d.position.copy(r.G[s]);d.quaternion.setFromUnitVectors(Y,r.GX[s])})}}
    if(k=='kb'||k=='kb2'||k=='kbp'){const d=kettle();g.add(d);U.push(r=>{const two=k=='kb2',p=two?mid(r):r.G.L.clone(),f=r.G.L.clone().sub(r.Ps.handL);if(two)f.add(r.G.R).sub(r.Ps.handR).setX(0);f.normalize();if(k=='kbp'){const n=r.GX.L.clone().cross(f).normalize(),o=n.clone().multiplyScalar(-.75).addScaledVector(f,-.66).normalize();d.position.copy(p);d.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r.GX.L.clone(),o.clone().negate(),r.GX.L.clone().cross(o.clone().negate())))}else{const x=two?v(1,0,0):r.GX.L.clone();d.position.copy(p);const y=f.clone().negate(),x2=x.addScaledVector(y,-x.dot(y)).normalize();d.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x2,y,x2.clone().cross(y)))}})}
    if(k=='dbh'){const d=dumbbell();d.rotation.z=Math.PI/2;d.scale.setScalar(1.25);g.add(d);U.push(r=>d.position.copy(mid(r)))}
    if(k=='kbg'){const d=kettle();g.add(d);U.push(r=>{d.position.copy(r.at('chest',[0,.09,.225]));d.quaternion.copy(r.Dq.chest)})}
    if(k=='roll'){const b=cyl(.045,.42,MT.pad());b.rotation.z=Math.PI/2;g.add(b);U.push(r=>b.position.copy(r.at('footL',a[0]).add(r.at('footR',a[0])).multiplyScalar(.5)))}
    if(k=='gob'){const d=dumbbell();g.add(d);U.push(r=>{d.position.copy(r.at('chest',[0,.035,.235]));d.quaternion.copy(r.Dq.chest)})}
    if(k=='dbv'){const d=dumbbell();g.add(d);U.push(r=>{const m=mid(r),f=v(0,0,0).add(r.G.L).sub(r.Ps.handL).add(r.G.R).sub(r.Ps.handR).setX(0).normalize();d.quaternion.setFromUnitVectors(Y,f);d.position.copy(m).addScaledVector(f,-.045)})}
    if(k=='cable'||k=='band'){const[p,both]=a;for(const s of both?['L','R']:['M']){const c=cyl(k=='band'?.011:.006,1,MT[k=='band'?'band':'dk'](),10);g.add(c);U.push(r=>span(c,p=='foot'?r.at('foot'+s,[0,-.03,.09]):v(...p),s=='M'?mid(r):r.G[s]))}}
    if(k=='grip'){for(const s of['L','R']){const c=cyl(.016,.12,MT.dk());g.add(c);U.push(r=>{c.position.copy(r.G[s]);c.quaternion.setFromUnitVectors(Y,r.GX[s])})}}
    if(k=='plate'){const b=new T.Mesh(new T.BoxGeometry(.62,.05,.5),MT.dk());g.add(b);U.push(r=>{b.position.copy(r.at('footL',[0,-.105,.05]).add(r.at('footR',[0,-.105,.05])).multiplyScalar(.5));b.quaternion.copy(r.Dq.footL).multiply(qa(0,1,0,-(a[0]||0)))})}
    if(k=='lever'){for(const s of['L','R']){const c=cyl(.018,1,MT.met(),12);g.add(c);U.push(r=>span(c,v(a[0][0]*(s=='L'?1:-1),a[0][1],a[0][2]),r.G[s]))}}}
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return{g,update:r=>U.forEach(f=>f(r))}}
export{T};
