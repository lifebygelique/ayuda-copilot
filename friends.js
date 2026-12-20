function friends(canvas){
const g=canvas.getContext('2d'),ink='#553f49',teal='#24625f',pink='#ffd3d5',blue='#c7e5fd',mint='#bce9d6',gold='#ffe59b',paper='#fffcf1';
let t=.7;
g.save();g.lineJoin=g.lineCap='round';
function fill(c,b,w=4){if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
function box(x,y,w,h,r,c,b,l){g.beginPath();g.roundRect(x,y,w,h,r);fill(c,b,l)}
function oval(x,y,w,h,c,b,l){g.beginPath();g.ellipse(x,y,w,h,0,0,7);fill(c,b,l)}
function line(x,y,X,Y,c=ink,w=5){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);fill(null,c,w)}
function label(s,x,y,size,col=ink,width=1470,align='center'){
 g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px Nunito, Arial, sans-serif';g.fillStyle=col;g.fillText(s,x,y,width)
}
function show(at,fn){const e=ease((u-at)/.65);if(e===0)return;g.save();g.translate(0,28*(1-e));g.globalAlpha*=e;fn();g.restore()}
function star(x,y,r){g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,R=k%2?r*.37:r;g.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))}g.closePath();fill(gold,ink,2)}
function sprite(x,y,s,b,concern=false){
 g.save();g.translate(x,y);g.scale(s,s);const phase=t*2.65+b*2;oval(0,129,99,14,'#729a8e44');g.translate(0,5*Math.sin(phase));g.rotate(Math.sin(phase*.65)*.035);
 const body=b?'#ebf5ff':'#fff2dd',head=b?'#a7d7f4':'#ffb9a5';
 for(let k of [-1,1])oval(k*43,104+4*Math.sin(phase)*k,25,22,body,ink,5);
 if(!b){g.save();g.translate(0,-89);g.rotate(Math.sin(phase)*.12);for(let k of [-1,1]){g.save();g.scale(k,1);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-10,-64,63,-56);g.quadraticCurveTo(58,-5,0,0);fill('#93d9a2',ink,5);g.restore()}g.restore()}
 else {for(let k of [-1,1]){g.save();g.translate(k*88,-53);g.rotate(k*.45);oval(0,0,28,46,head,ink,5);g.restore()}}
 oval(0,9,115,107,head,ink,6);oval(0,13,101,88,body);
 for(let k of [-1,1]){oval(k*65,26,22,13,'#f9acb2');for(let a=-1;a<=1;a++)line(k*65+a*8-2,30,k*65+a*8+2,22,'#ce727f',3);
 const blink=Math.sin(t*1.63+b)>.992;
 if(blink)line(k*40-10,2,k*40+10,2);else{oval(k*40,-1,13,16,ink);oval(k*40-2,-7,7,6,'white');oval(k*40+2,7,4,2,'white')}
 line(k*30,-33,k*49,concern?-41:-34,ink,4)}
 g.beginPath();g.moveTo(-12,24);g.quadraticCurveTo(-6,concern?12:35,0,22);g.quadraticCurveTo(6,concern?12:35,12,24);fill(null,ink,4);
 line(-89,44,57,91,ink,10);line(-89,44,57,91,gold,5);box(24,64,61,46,14,b?gold:mint,ink,4);star(54,84,9);
 for(let k of [-1,1]){g.save();g.translate(94*k,62);g.rotate(k*(.62+.36*Math.sin(phase)));oval(0,0,17,28,body,ink,5);g.restore()}
 g.restore()
}

function draw(ms){
 t=ms/1000;
 g.clearRect(0,0,640,386);
 g.save();g.lineJoin=g.lineCap='round';
 oval(320,335,305,37,'#a9d8ba');
 for(let j=0;j<4;j++)star(58+173*j,50+22*Math.cos(j*3+t),14);
 sprite(177,192,1.1,0);sprite(465,195,1.08,1);
 g.restore()
}
draw(800);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let last=0;function tick(ms){if(ms-last>60&&canvas.getBoundingClientRect().bottom>0){draw(ms);last=ms}requestAnimationFrame(tick)}requestAnimationFrame(tick)}
g.restore()}
document.querySelectorAll('.friends').forEach(friends);