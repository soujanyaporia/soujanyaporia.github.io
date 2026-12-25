import * as T from 'three';
import type {Ride} from '../game3d/real/place';
import {paint} from '../game3d/real/kit';
import {Motion} from './motion';
import {Pilot,type Self} from './pilot';
import type {P2} from './plan';
import type {Dash,Rider} from './rivals';
import type {Open} from './world';

/** Somebody with wheels: first waiting at the kerb, then racing by the same rules as the child, round everything that is in the way. */
export class Rival{
 private move=new Motion();private pilot:Pilot|null=null;private way:P2[]=[];private tip:T.Sprite;private pace=20;state:'wait'|'ready'|'race'|'home'='wait';x:number;z:number;dir:number;speed=0;private stuck=0;gone=false;
 constructor(private w:Open,readonly rider:Rider,private ride:Ride,at:{x:number;z:number;dir:number}){this.x=at.x;this.z=at.z;this.dir=at.dir;ride.group.scale.setScalar(.95);if(ride.heads[0])ride.heads[0].visible=false;w.scene.add(ride.group);
  this.tip=new T.Sprite(new T.SpriteMaterial({map:paint(160,192,c=>{c.fillStyle='#fff';c.beginPath();c.arc(80,76,70,0,7);c.fill();c.beginPath();c.moveTo(52,130);c.lineTo(108,130);c.lineTo(80,186);c.fill();for(let i=0;i<4;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#14233a':'#e9edf2';c.fillRect(48+i*17,44+j*15,17,15);}c.fillStyle='#14233a';c.fillRect(42,40,6,74);}),transparent:true,depthWrite:false}));this.tip.scale.set(1.25,1.5,1);w.scene.add(this.tip);if(w.life)w.life.posts=[[this.x,this.z,1.7]];this.step(0,0);}
 /** Lines up beside the child, facing the way of the race. */
 line(x:number,z:number,dir:number){this.x=x;this.z=z;this.dir=dir;this.speed=0;this.state='ready';this.tip.visible=false;if(this.w.life)this.w.life.posts=[];}
 go(d:Dash,top:number){this.way=d.path.slice(1);this.pilot=new Pilot([this.x,this.z]);this.pace=Math.max(9,top*.86*this.rider.pace);this.state='race';}
 /** How many metres are left. */
 get left(){let s=0,x=this.x,z=this.z;for(const [a,b] of this.way){s+=Math.hypot(a-x,b-z);x=a;z=b;}return s;}
 solids():[number,number,number,boolean][]{const r=this.ride.bike?.55:1.1;return this.ride.bike?[[this.x,this.z,r,false]]:[-1.1,1.1].map(k=>[this.x+Math.sin(this.dir)*k,this.z+Math.cos(this.dir)*k,r,false] as [number,number,number,boolean]);}
 /** `mine` is how many metres the child has left: whoever is far ahead takes it a little easier. */
 step(dt:number,t:number,mine=0){const {w,ride}=this,x0=this.x,z0=this.z;if(this.state==='race'&&this.pilot&&dt){const bike=!!ride.bike,me:Self={x:this.x,z:this.z,dir:this.dir,speed:this.speed,wide:bike?.55:1.1,reach:bike?.65:1.1,foot:false},rocks=[...(w.life?.solids(this.x,this.z,34)??[]),...(w.lines?.solids(this.x,this.z)??[]),[w.x,w.z,1.1,false] as [number,number,number,boolean]],o=this.pilot.steer(dt,me,this.way,()=>rocks,()=>false);
   if(o.done){this.state='home';this.speed=0;}else{const gap=this.left-mine,k=Math.max(.8,Math.min(1.16,1+gap/420));this.speed+=Math.max(-14*dt,Math.min(7.5*dt,o.want*this.pace*k-this.speed));this.dir+=Math.max(-1,Math.min(1,o.turn*2.1))*Math.min(1,Math.max(Math.abs(this.speed)/5.5,.3))*2.1*dt*(this.speed<0?-1:1);const nx=this.x+Math.sin(this.dir)*this.speed*dt,nz=this.z+Math.cos(this.dir)*this.speed*dt,hit=(x:number,z:number)=>Math.max(0,...rocks.map(q=>q[2]+me.wide-Math.hypot(x-q[0],z-q[1]))),bad=hit(nx,nz);if(bad>0&&bad>=hit(this.x,this.z)-1e-6){this.speed*=.3;this.stuck+=dt;}else{this.x=nx;this.z=nz;this.stuck=Math.max(0,this.stuck-dt);}
    // Out of sight a rider who cannot get on is simply past the trouble.
    if((o.jump||this.stuck>3)&&!this.seen()){const [a,b]=this.way[0],d=Math.hypot(a-this.x,b-this.z);if(d>12){this.x+=(a-this.x)/d*10;this.z+=(b-this.z)/d*10;}this.stuck=0;}}}
  if(dt)this.move.step(ride,dt,this.dir,this.speed,this.state==='race',t,Math.hypot(this.x-x0,this.z-z0));ride.group.position.set(this.x,.15,this.z);ride.group.rotation.set(this.move.tip,this.dir,this.move.lean,'YXZ');if(this.tip.visible)this.tip.position.set(this.x,(ride.bike?2.75:2.9)+Math.sin(t*2.6)*.09,this.z);}
 private seen(){const {w}=this,d=Math.hypot(this.x-w.eye.position.x,this.z-w.eye.position.z);return d<150&&(this.x-w.eye.position.x)*Math.sin(w.camDir)+(this.z-w.eye.position.z)*Math.cos(w.camDir)>0;}
 remove(){this.gone=true;if(this.w.life)this.w.life.posts=[];this.w.scene.remove(this.ride.group,this.tip);}
}
