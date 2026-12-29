module.exports=function fit(b,a){
 const pad=5,width=Math.min(b.width,a.width-2*pad),height=Math.min(b.height,a.height-2*pad);
 const limit=(v,start,len,size)=>Math.max(start+pad,Math.min(Math.round(v),start+len-size-pad));
 return {x:limit(b.x,a.x,a.width,width),y:limit(b.y,a.y,a.height,height),width,height};
}
