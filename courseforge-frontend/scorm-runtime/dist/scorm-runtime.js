(function(){var eo=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),to=500;function or(e){return e&&typeof e.LMSInitialize=="function"}function lr(e){return e&&typeof e.Initialize=="function"}function ss(e){let t=e,n=0;for(;t&&n<to;){try{if(lr(t.API_1484_11))return{api:t.API_1484_11,mode:"2004"};if(or(t.API))return{api:t.API,mode:"1.2"}}catch{return null}try{if(t.parent&&t.parent!==t)t=t.parent;else break}catch{break}n++}return null}function no(){try{if(lr(window.API_1484_11))return{api:window.API_1484_11,mode:"2004"};if(or(window.API))return{api:window.API,mode:"1.2"}}catch{}try{const e=ss(window.parent);if(e)return e}catch{}try{if(window.opener){if(lr(window.opener.API_1484_11))return{api:window.opener.API_1484_11,mode:"2004"};if(or(window.opener.API))return{api:window.opener.API,mode:"1.2"};const e=ss(window.opener);if(e)return e}}catch{}return null}function io(e){try{const t=String(e).split(":");return`PT${Math.max(0,parseInt(t[0]??"0",10)||0)}H${Math.max(0,parseInt(t[1]??"0",10)||0)}M${Math.max(0,Math.round(parseFloat(t[2]??"0")||0))}S`}catch{return"PT0H0M0S"}}var ro=class{constructor(){this.api=null,this.mode=null,this.initialized=!1,this.finished=!1,this._lastError={code:"0",message:"",diagnostic:""}}initialize(){if(this.initialized)return console.warn("[ScormAPI] Already initialized"),!0;const e=no();return this.api=e?.api??null,this.mode=e?.mode??null,!this.api||!this.mode?(console.warn("[ScormAPI] No LMS API found. Running in offline/preview mode. SCORM calls will be no-ops."),!1):(this.mode==="2004"?this.callApi("Initialize",""):this.callApi("LMSInitialize",""))==="true"?(this.initialized=!0,console.info(`[ScormAPI] ${this.mode} LMS connection initialized successfully`),!0):(console.error("[ScormAPI] LMS initialize failed:",this._lastError),!1)}getValue(e){if(!this.ensureReady("getValue"))return"";if(this.mode==="2004"){if(e==="cmi.core.lesson_status"){const t=this.callApi("GetValue","cmi.success_status"),n=this.callApi("GetValue","cmi.completion_status");return t==="passed"||t==="failed"?t:n==="completed"||n==="incomplete"||n==="not attempted"?n:""}if(e==="cmi.core.lesson_location")return this.callApi("GetValue","cmi.location");if(e==="cmi.core.lesson_mode")return this.callApi("GetValue","cmi.mode");if(e==="cmi.student_data.mastery_score"){const t=parseFloat(this.callApi("GetValue","cmi.scaled_passing_score"));return!isNaN(t)&&t>0?String(Math.round(t*100)):""}if(e==="cmi.core.score.raw")return this.callApi("GetValue","cmi.score.raw");if(e==="cmi.core.score.max")return this.callApi("GetValue","cmi.score.max");if(e==="cmi.core.score.min")return this.callApi("GetValue","cmi.score.min");if(e==="cmi.core.session_time")return this.callApi("GetValue","cmi.session_time")}return this.mode==="2004"?this.callApi("GetValue",e):this.callApi("LMSGetValue",e)}setValue(e,t){if(!this.ensureReady("setValue"))return!1;if(this.mode==="2004"){if(e==="cmi.core.lesson_status"){const n=String(t||"").toLowerCase(),i=[];return n==="passed"||n==="failed"?(i.push(this.callApi("SetValue","cmi.success_status",n)==="true"),i.push(this.callApi("SetValue","cmi.completion_status","completed")==="true"),i.every(Boolean)):n==="completed"?this.callApi("SetValue","cmi.completion_status","completed")==="true":n==="incomplete"||n==="not attempted"?this.callApi("SetValue","cmi.completion_status",n)==="true":this.callApi("SetValue","cmi.completion_status",n||"unknown")==="true"}if(e==="cmi.core.lesson_location")return this.callApi("SetValue","cmi.location",t)==="true";if(e==="cmi.core.score.raw"){const n=this.callApi("SetValue","cmi.score.raw",t)==="true",i=Number(t),r=isNaN(i)?!0:this.callApi("SetValue","cmi.score.scaled",String(Math.max(0,Math.min(1,i/100))))==="true";return n&&r}if(e==="cmi.core.score.max")return this.callApi("SetValue","cmi.score.max",t)==="true";if(e==="cmi.core.score.min")return this.callApi("SetValue","cmi.score.min",t)==="true";if(e==="cmi.core.session_time"){const n=io(t);return console.debug(`[ScormAPI] session_time converted: "${t}" → "${n}"`),this.callApi("SetValue","cmi.session_time",n)==="true"}}return(this.mode==="2004"?this.callApi("SetValue",e,t):this.callApi("LMSSetValue",e,t))==="true"}commit(){if(!this.ensureReady("commit"))return!1;const e=this.mode==="2004"?this.callApi("Commit",""):this.callApi("LMSCommit","");return e!=="true"&&console.error("[ScormAPI] Commit() failed — LMS did not acknowledge. suspend_data may not be persisted.",this._lastError),e==="true"}finish(){return this.finished?!0:!this.initialized||!this.api||!this.mode?!1:(this.mode==="2004"?this.callApi("SetValue","cmi.exit","suspend"):this.callApi("LMSSetValue","cmi.core.exit","suspend"),this.commit(),console.info("[ScormAPI] Calling Terminate/LMSFinish — session will be closed."),(this.mode==="2004"?this.callApi("Terminate",""):this.callApi("LMSFinish",""))==="true"?(this.finished=!0,this.initialized=!1,console.info("[ScormAPI] LMS connection terminated"),!0):(console.error("[ScormAPI] LMS finish failed:",this._lastError),!1))}get isConnected(){return this.initialized&&this.api!==null}get lastError(){return{...this._lastError}}get version(){return this.mode}callApi(e,...t){if(!this.api)return"false";try{const n=this.api[e];if(typeof n!="function")return console.error(`[ScormAPI] LMS API missing method: ${e}`),"false";const i=n.apply(this.api,t);return this.inspectError(),i??"false"}catch(n){return console.error(`[ScormAPI] Exception in ${e}:`,n),"false"}}inspectError(){if(!(!this.api||!this.mode))try{const e=this.mode==="2004"?this.api.GetLastError():this.api.LMSGetLastError();this._lastError={code:e,message:e!=="0"?this.mode==="2004"?this.api.GetErrorString(e):this.api.LMSGetErrorString(e):"",diagnostic:e!=="0"?this.mode==="2004"?this.api.GetDiagnostic(e):this.api.LMSGetDiagnostic(e):""},e!=="0"&&console.warn(`[ScormAPI] LMS Error ${e}: ${this._lastError.message}`,this._lastError.diagnostic)}catch{}}ensureReady(e){return this.api?this.initialized?this.finished?(console.warn(`[ScormAPI] ${e} called after finish()`),!1):!0:(console.warn(`[ScormAPI] ${e} called before initialize()`),!1):!1}},as,os,ls,cs,ds,us,hs,fs,ps,vh="184",_h=0,yh=1,xh=1,Sh=100,bh=204,Mh=205,Eh=0,Th=1,Ah=2,wh=3,Ch=4,Rh=5,Ph=6,Ih=7,Lh=0,Dh=300,Nh=301,cr=1e3,Kt=1001,dr=1002,yt=1003,so=1004,ao=1005,Et=1006,oo=1007,ur=1008,vn=1009,lo=1010,co=1011,ms=1012,uo=1013,_n=1014,Ei=1015,yn=1016,gs=1017,vs=1018,_s=1020,ho=35902,fo=35899,po=1021,mo=1022,ii=1023,ri=1026,ys=1027,go=1028,xs=1029,Ti=1030,Ss=1031,bs=1033,vo=33776,_o=33777,yo=33778,xo=33779,So=35840,bo=35841,Mo=35842,Eo=35843,To=36196,Ao=37492,wo=37496,Co=37488,Ro=37489,Po=37490,Io=37491,Lo=37808,Do=37809,No=37810,Uo=37811,Oo=37812,Fo=37813,Bo=37814,zo=37815,ko=37816,Ho=37817,Vo=37818,Go=37819,Wo=37820,Xo=37821,qo=36492,Yo=36494,jo=36495,Zo=36283,Ko=36284,Jo=36285,Qo=36286,Ai=2300,hr=2301,fr=2302,Ms=2303,Es=2400,Ts=2401,As=2402,$o=3200,Uh="",Nt="srgb",pr="srgb-linear",wi="linear",Ci="srgb",mr=7680,Oh=519,el=35044,Fh="300 es",Rn=2e3,Bh=2001;function tl(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function nl(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function si(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function il(){const e=si("canvas");return e.style.display="block",e}var ws={},Pn=null;function Cs(...e){const t="THREE."+e.shift();Pn?Pn("log",t,...e):console.log(t,...e)}function Rs(e){const t=e[0];if(typeof t=="string"&&t.startsWith("TSL:")){const n=e[1];n&&n.isStackTrace?e[0]+=" "+n.getLocation():e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function we(...e){e=Rs(e);const t="THREE."+e.shift();if(Pn)Pn("warn",t,...e);else{const n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Pe(...e){e=Rs(e);const t="THREE."+e.shift();if(Pn)Pn("error",t,...e);else{const n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function gr(...e){const t=e.join(" ");t in ws||(ws[t]=!0,we(...e))}function rl(e,t,n){return new Promise(function(i,r){function s(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:r();break;case e.TIMEOUT_EXPIRED:setTimeout(s,n);break;default:i()}}setTimeout(s,n)})}var sl={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,s=i.length;r<s;r++)i[r].call(this,e);e.target=null}}},mt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ps=1234567,ai=Math.PI/180,oi=180/Math.PI;function In(){const e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(mt[e&255]+mt[e>>8&255]+mt[e>>16&255]+mt[e>>24&255]+"-"+mt[t&255]+mt[t>>8&255]+"-"+mt[t>>16&15|64]+mt[t>>24&255]+"-"+mt[n&63|128]+mt[n>>8&255]+"-"+mt[n>>16&255]+mt[n>>24&255]+mt[i&255]+mt[i>>8&255]+mt[i>>16&255]+mt[i>>24&255]).toLowerCase()}function Ve(e,t,n){return Math.max(t,Math.min(n,e))}function vr(e,t){return(e%t+t)%t}function al(e,t,n,i,r){return i+(e-t)*(r-i)/(n-t)}function ol(e,t,n){return e!==t?(n-e)/(t-e):0}function li(e,t,n){return(1-n)*e+n*t}function ll(e,t,n,i){return li(e,t,1-Math.exp(-n*i))}function cl(e,t=1){return t-Math.abs(vr(e,t*2)-t)}function dl(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function ul(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function hl(e,t){return e+Math.floor(Math.random()*(t-e+1))}function fl(e,t){return e+Math.random()*(t-e)}function pl(e){return e*(.5-Math.random())}function ml(e){e!==void 0&&(Ps=e);let t=Ps+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function gl(e){return e*ai}function vl(e){return e*oi}function _l(e){return(e&e-1)===0&&e!==0}function yl(e){return Math.pow(2,Math.ceil(Math.log(e)/Math.LN2))}function xl(e){return Math.pow(2,Math.floor(Math.log(e)/Math.LN2))}function Sl(e,t,n,i,r){const s=Math.cos,o=Math.sin,l=s(n/2),c=o(n/2),a=s((t+i)/2),u=o((t+i)/2),h=s((t-i)/2),d=o((t-i)/2),p=s((i-t)/2),_=o((i-t)/2);switch(r){case"XYX":e.set(l*u,c*h,c*d,l*a);break;case"YZY":e.set(c*d,l*u,c*h,l*a);break;case"ZXZ":e.set(c*h,c*d,l*u,l*a);break;case"XZX":e.set(l*u,c*_,c*p,l*a);break;case"YXY":e.set(c*p,l*u,c*_,l*a);break;case"ZYZ":e.set(c*_,c*p,l*u,l*a);break;default:we("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Ln(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw new Error("Invalid component type.")}}function xt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw new Error("Invalid component type.")}}var Ri={DEG2RAD:ai,RAD2DEG:oi,generateUUID:In,clamp:Ve,euclideanModulo:vr,mapLinear:al,inverseLerp:ol,lerp:li,damp:ll,pingpong:cl,smoothstep:dl,smootherstep:ul,randInt:hl,randFloat:fl,randFloatSpread:pl,seededRandom:ml,degToRad:gl,radToDeg:vl,isPowerOfTwo:_l,ceilPowerOfTwo:yl,floorPowerOfTwo:xl,setQuaternionFromProperEuler:Sl,normalize:xt,denormalize:Ln};hs=Symbol.iterator;var Je=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,s=this.y-e.y;return this.x=r*n-s*i+e.x,this.y=r*i+s*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[hs](){yield this.x,yield this.y}};as=Je,as.prototype.isVector2=!0;var Sn=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,s,o){let l=n[i+0],c=n[i+1],a=n[i+2],u=n[i+3],h=r[s+0],d=r[s+1],p=r[s+2],_=r[s+3];if(u!==_||l!==h||c!==d||a!==p){let g=l*h+c*d+a*p+u*_;g<0&&(h=-h,d=-d,p=-p,_=-_,g=-g);let m=1-o;if(g<.9995){const f=Math.acos(g),S=Math.sin(f);m=Math.sin(m*f)/S,o=Math.sin(o*f)/S,l=l*m+h*o,c=c*m+d*o,a=a*m+p*o,u=u*m+_*o}else{l=l*m+h*o,c=c*m+d*o,a=a*m+p*o,u=u*m+_*o;const f=1/Math.sqrt(l*l+c*c+a*a+u*u);l*=f,c*=f,a*=f,u*=f}}e[t]=l,e[t+1]=c,e[t+2]=a,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,s){const o=n[i],l=n[i+1],c=n[i+2],a=n[i+3],u=r[s],h=r[s+1],d=r[s+2],p=r[s+3];return e[t]=o*p+a*u+l*d-c*h,e[t+1]=l*p+a*h+c*u-o*d,e[t+2]=c*p+a*d+o*h-l*u,e[t+3]=a*p-o*u-l*h-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,s=e._order,o=Math.cos,l=Math.sin,c=o(n/2),a=o(i/2),u=o(r/2),h=l(n/2),d=l(i/2),p=l(r/2);switch(s){case"XYZ":this._x=h*a*u+c*d*p,this._y=c*d*u-h*a*p,this._z=c*a*p+h*d*u,this._w=c*a*u-h*d*p;break;case"YXZ":this._x=h*a*u+c*d*p,this._y=c*d*u-h*a*p,this._z=c*a*p-h*d*u,this._w=c*a*u+h*d*p;break;case"ZXY":this._x=h*a*u-c*d*p,this._y=c*d*u+h*a*p,this._z=c*a*p+h*d*u,this._w=c*a*u-h*d*p;break;case"ZYX":this._x=h*a*u-c*d*p,this._y=c*d*u+h*a*p,this._z=c*a*p-h*d*u,this._w=c*a*u+h*d*p;break;case"YZX":this._x=h*a*u+c*d*p,this._y=c*d*u+h*a*p,this._z=c*a*p-h*d*u,this._w=c*a*u-h*d*p;break;case"XZY":this._x=h*a*u-c*d*p,this._y=c*d*u-h*a*p,this._z=c*a*p+h*d*u,this._w=c*a*u+h*d*p;break;default:we("Quaternion: .setFromEuler() encountered an unknown order: "+s)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],s=t[1],o=t[5],l=t[9],c=t[2],a=t[6],u=t[10],h=n+o+u;if(h>0){const d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(a-l)*d,this._y=(r-c)*d,this._z=(s-i)*d}else if(n>o&&n>u){const d=2*Math.sqrt(1+n-o-u);this._w=(a-l)/d,this._x=.25*d,this._y=(i+s)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+s)/d,this._y=.25*d,this._z=(l+a)/d}else{const d=2*Math.sqrt(1+u-n-o);this._w=(s-i)/d,this._x=(r+c)/d,this._y=(l+a)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ve(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,s=e._w,o=t._x,l=t._y,c=t._z,a=t._w;return this._x=n*a+s*o+i*c-r*l,this._y=i*a+s*l+r*o-n*c,this._z=r*a+s*c+n*l-i*o,this._w=s*a-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,s=e._w,o=this.dot(e);o<0&&(n=-n,i=-i,r=-r,s=-s,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),a=Math.sin(c);l=Math.sin(l*c)/a,t=Math.sin(t*c)/a,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+s*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+s*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};fs=Symbol.iterator;var k=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Is.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Is.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,s=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*s,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*s,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*s,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,s=e.y,o=e.z,l=e.w,c=2*(s*i-o*n),a=2*(o*t-r*i),u=2*(r*n-s*t);return this.x=t+l*c+s*u-o*a,this.y=n+l*a+o*c-r*u,this.z=i+l*u+r*a-s*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,s=t.x,o=t.y,l=t.z;return this.x=i*l-r*o,this.y=r*s-n*l,this.z=n*o-i*s,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _r.copy(this).projectOnVector(e),this.sub(_r)}reflect(e){return this.sub(_r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[fs](){yield this.x,yield this.y,yield this.z}};os=k,os.prototype.isVector3=!0;var _r=new k,Is=new Sn,Oe=class{constructor(e,t,n,i,r,s,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,s,o,l,c)}set(e,t,n,i,r,s,o,l,c){const a=this.elements;return a[0]=e,a[1]=i,a[2]=o,a[3]=t,a[4]=r,a[5]=l,a[6]=n,a[7]=s,a[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,s=n[0],o=n[3],l=n[6],c=n[1],a=n[4],u=n[7],h=n[2],d=n[5],p=n[8],_=i[0],g=i[3],m=i[6],f=i[1],S=i[4],y=i[7],x=i[2],C=i[5],T=i[8];return r[0]=s*_+o*f+l*x,r[3]=s*g+o*S+l*C,r[6]=s*m+o*y+l*T,r[1]=c*_+a*f+u*x,r[4]=c*g+a*S+u*C,r[7]=c*m+a*y+u*T,r[2]=h*_+d*f+p*x,r[5]=h*g+d*S+p*C,r[8]=h*m+d*y+p*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],o=e[5],l=e[6],c=e[7],a=e[8];return t*s*a-t*o*c-n*r*a+n*o*l+i*r*c-i*s*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],o=e[5],l=e[6],c=e[7],a=e[8],u=a*s-o*c,h=o*l-a*r,d=c*r-s*l,p=t*u+n*h+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/p;return e[0]=u*_,e[1]=(i*c-a*n)*_,e[2]=(o*n-i*s)*_,e[3]=h*_,e[4]=(a*t-i*l)*_,e[5]=(i*r-o*t)*_,e[6]=d*_,e[7]=(n*l-c*t)*_,e[8]=(s*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,s,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*s+c*o)+s+e,-i*c,i*l,-i*(-c*s+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(yr.makeScale(e,t)),this}rotate(e){return this.premultiply(yr.makeRotation(-e)),this}translate(e,t){return this.premultiply(yr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};ls=Oe,ls.prototype.isMatrix3=!0;var yr=new Oe,Ls=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ds=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bl(){const e={enabled:!0,workingColorSpace:pr,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer==="srgb"&&(r.r=Jt(r.r),r.g=Jt(r.g),r.b=Jt(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer==="srgb"&&(r.r=Dn(r.r),r.g=Dn(r.g),r.b=Dn(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===""?wi:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return gr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),e.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return gr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),e.colorSpaceToWorking(r,s)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return e.define({[pr]:{primaries:t,whitePoint:i,transfer:wi,toXYZ:Ls,fromXYZ:Ds,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Nt},outputColorSpaceConfig:{drawingBufferColorSpace:Nt}},[Nt]:{primaries:t,whitePoint:i,transfer:Ci,toXYZ:Ls,fromXYZ:Ds,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Nt}}}),e}var Ge=bl();function Jt(e){return e<.04045?e*.0773993808:Math.pow(e*.9478672986+.0521327014,2.4)}function Dn(e){return e<.0031308?e*12.92:1.055*Math.pow(e,.41666)-.055}var Nn,Ml=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Nn===void 0&&(Nn=si("canvas")),Nn.width=e.width,Nn.height=e.height;const i=Nn.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Nn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=si("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let s=0;s<r.length;s++)r[s]=Jt(r[s]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Jt(t[n]/255)*255):t[n]=Jt(t[n]);return{data:t,width:e.width,height:e.height}}else return we("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},El=0,xr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:El++}),this.uuid=In(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let s=0,o=i.length;s<o;s++)i[s].isDataTexture?r.push(Sr(i[s].image)):r.push(Sr(i[s]))}else r=Sr(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Sr(e){return typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap?Ml.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(we("Texture: Unable to serialize Texture."),{})}var Tl=0,br=new k,Ct=class sr extends xn{constructor(t=sr.DEFAULT_IMAGE,n=sr.DEFAULT_MAPPING,i=Kt,r=Kt,s=Et,o=ur,l=ii,c=vn,a=sr.DEFAULT_ANISOTROPY,u=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tl++}),this.uuid=In(),this.name="",this.source=new xr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=a,this.format=l,this.internalFormat=null,this.type=c,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(br).x}get height(){return this.source.getSize(br).y}get depth(){return this.source.getSize(br).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const n in t){const i=t[n];if(i===void 0){we(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}const r=this[n];if(r===void 0){we(`Texture.setValues(): property '${n}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[n]=i}}toJSON(t){const n=t===void 0||typeof t=="string";if(!n&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cr:t.x=t.x-Math.floor(t.x);break;case Kt:t.x=t.x<0?0:1;break;case dr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cr:t.y=t.y-Math.floor(t.y);break;case Kt:t.y=t.y<0?0:1;break;case dr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ct.DEFAULT_IMAGE=null,Ct.DEFAULT_MAPPING=300,Ct.DEFAULT_ANISOTROPY=1,ps=Symbol.iterator;var lt=class{constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i+s[12]*r,this.y=s[1]*t+s[5]*n+s[9]*i+s[13]*r,this.z=s[2]*t+s[6]*n+s[10]*i+s[14]*r,this.w=s[3]*t+s[7]*n+s[11]*i+s[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const l=e.elements,c=l[0],a=l[4],u=l[8],h=l[1],d=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(a-h)<.01&&Math.abs(u-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(a+h)<.1&&Math.abs(u+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const S=(c+1)/2,y=(d+1)/2,x=(m+1)/2,C=(a+h)/4,T=(u+_)/4,A=(p+g)/4;return S>y&&S>x?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=C/n,r=T/n):y>x?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=C/i,r=A/i):x<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(x),n=T/r,i=A/r),this.set(n,i,r,t),this}let f=Math.sqrt((g-p)*(g-p)+(u-_)*(u-_)+(h-a)*(h-a));return Math.abs(f)<.001&&(f=1),this.x=(g-p)/f,this.y=(u-_)/f,this.z=(h-a)/f,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this.w=Ve(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this.w=Ve(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[ps](){yield this.x,yield this.y,yield this.z,yield this.w}};cs=lt,cs.prototype.isVector4=!0;var Al=class extends xn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Et,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t),this.textures=[];const i=new Ct({width:e,height:t,depth:n.depth}),r=n.count;for(let s=0;s<r;s++)this.textures[s]=i.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Et,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new xr(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},kt=class extends Al{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ns=class extends Ct{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=Kt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},wl=class extends Ct{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=Kt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ft=class ja{constructor(t,n,i,r,s,o,l,c,a,u,h,d,p,_,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,i,r,s,o,l,c,a,u,h,d,p,_,g,m)}set(t,n,i,r,s,o,l,c,a,u,h,d,p,_,g,m){const f=this.elements;return f[0]=t,f[4]=n,f[8]=i,f[12]=r,f[1]=s,f[5]=o,f[9]=l,f[13]=c,f[2]=a,f[6]=u,f[10]=h,f[14]=d,f[3]=p,f[7]=_,f[11]=g,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ja().fromArray(this.elements)}copy(t){const n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(t){const n=this.elements,i=t.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(t){const n=t.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(t,n,i){return this.determinant()===0?(t.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,n,i){return this.set(t.x,n.x,i.x,0,t.y,n.y,i.y,0,t.z,n.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const n=this.elements,i=t.elements,r=1/Un.setFromMatrixColumn(t,0).length(),s=1/Un.setFromMatrixColumn(t,1).length(),o=1/Un.setFromMatrixColumn(t,2).length();return n[0]=i[0]*r,n[1]=i[1]*r,n[2]=i[2]*r,n[3]=0,n[4]=i[4]*s,n[5]=i[5]*s,n[6]=i[6]*s,n[7]=0,n[8]=i[8]*o,n[9]=i[9]*o,n[10]=i[10]*o,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(t){const n=this.elements,i=t.x,r=t.y,s=t.z,o=Math.cos(i),l=Math.sin(i),c=Math.cos(r),a=Math.sin(r),u=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){const d=o*u,p=o*h,_=l*u,g=l*h;n[0]=c*u,n[4]=-c*h,n[8]=a,n[1]=p+_*a,n[5]=d-g*a,n[9]=-l*c,n[2]=g-d*a,n[6]=_+p*a,n[10]=o*c}else if(t.order==="YXZ"){const d=c*u,p=c*h,_=a*u,g=a*h;n[0]=d+g*l,n[4]=_*l-p,n[8]=o*a,n[1]=o*h,n[5]=o*u,n[9]=-l,n[2]=p*l-_,n[6]=g+d*l,n[10]=o*c}else if(t.order==="ZXY"){const d=c*u,p=c*h,_=a*u,g=a*h;n[0]=d-g*l,n[4]=-o*h,n[8]=_+p*l,n[1]=p+_*l,n[5]=o*u,n[9]=g-d*l,n[2]=-o*a,n[6]=l,n[10]=o*c}else if(t.order==="ZYX"){const d=o*u,p=o*h,_=l*u,g=l*h;n[0]=c*u,n[4]=_*a-p,n[8]=d*a+g,n[1]=c*h,n[5]=g*a+d,n[9]=p*a-_,n[2]=-a,n[6]=l*c,n[10]=o*c}else if(t.order==="YZX"){const d=o*c,p=o*a,_=l*c,g=l*a;n[0]=c*u,n[4]=g-d*h,n[8]=_*h+p,n[1]=h,n[5]=o*u,n[9]=-l*u,n[2]=-a*u,n[6]=p*h+_,n[10]=d-g*h}else if(t.order==="XZY"){const d=o*c,p=o*a,_=l*c,g=l*a;n[0]=c*u,n[4]=-h,n[8]=a*u,n[1]=d*h+g,n[5]=o*u,n[9]=p*h-_,n[2]=_*h-p,n[6]=l*u,n[10]=g*h+d}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Cl,t,Rl)}lookAt(t,n,i){const r=this.elements;return Tt.subVectors(t,n),Tt.lengthSq()===0&&(Tt.z=1),Tt.normalize(),sn.crossVectors(i,Tt),sn.lengthSq()===0&&(Math.abs(i.z)===1?Tt.x+=1e-4:Tt.z+=1e-4,Tt.normalize(),sn.crossVectors(i,Tt)),sn.normalize(),Pi.crossVectors(Tt,sn),r[0]=sn.x,r[4]=Pi.x,r[8]=Tt.x,r[1]=sn.y,r[5]=Pi.y,r[9]=Tt.y,r[2]=sn.z,r[6]=Pi.z,r[10]=Tt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){const i=t.elements,r=n.elements,s=this.elements,o=i[0],l=i[4],c=i[8],a=i[12],u=i[1],h=i[5],d=i[9],p=i[13],_=i[2],g=i[6],m=i[10],f=i[14],S=i[3],y=i[7],x=i[11],C=i[15],T=r[0],A=r[4],v=r[8],M=r[12],X=r[1],R=r[5],H=r[9],q=r[13],B=r[2],U=r[6],V=r[10],I=r[14],Y=r[3],$=r[7],ne=r[11],pe=r[15];return s[0]=o*T+l*X+c*B+a*Y,s[4]=o*A+l*R+c*U+a*$,s[8]=o*v+l*H+c*V+a*ne,s[12]=o*M+l*q+c*I+a*pe,s[1]=u*T+h*X+d*B+p*Y,s[5]=u*A+h*R+d*U+p*$,s[9]=u*v+h*H+d*V+p*ne,s[13]=u*M+h*q+d*I+p*pe,s[2]=_*T+g*X+m*B+f*Y,s[6]=_*A+g*R+m*U+f*$,s[10]=_*v+g*H+m*V+f*ne,s[14]=_*M+g*q+m*I+f*pe,s[3]=S*T+y*X+x*B+C*Y,s[7]=S*A+y*R+x*U+C*$,s[11]=S*v+y*H+x*V+C*ne,s[15]=S*M+y*q+x*I+C*pe,this}multiplyScalar(t){const n=this.elements;return n[0]*=t,n[4]*=t,n[8]*=t,n[12]*=t,n[1]*=t,n[5]*=t,n[9]*=t,n[13]*=t,n[2]*=t,n[6]*=t,n[10]*=t,n[14]*=t,n[3]*=t,n[7]*=t,n[11]*=t,n[15]*=t,this}determinant(){const t=this.elements,n=t[0],i=t[4],r=t[8],s=t[12],o=t[1],l=t[5],c=t[9],a=t[13],u=t[2],h=t[6],d=t[10],p=t[14],_=t[3],g=t[7],m=t[11],f=t[15],S=c*p-a*d,y=l*p-a*h,x=l*d-c*h,C=o*p-a*u,T=o*d-c*u,A=o*h-l*u;return n*(g*S-m*y+f*x)-i*(_*S-m*C+f*T)+r*(_*y-g*C+f*A)-s*(_*x-g*T+m*A)}transpose(){const t=this.elements;let n;return n=t[1],t[1]=t[4],t[4]=n,n=t[2],t[2]=t[8],t[8]=n,n=t[6],t[6]=t[9],t[9]=n,n=t[3],t[3]=t[12],t[12]=n,n=t[7],t[7]=t[13],t[13]=n,n=t[11],t[11]=t[14],t[14]=n,this}setPosition(t,n,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=n,r[14]=i),this}invert(){const t=this.elements,n=t[0],i=t[1],r=t[2],s=t[3],o=t[4],l=t[5],c=t[6],a=t[7],u=t[8],h=t[9],d=t[10],p=t[11],_=t[12],g=t[13],m=t[14],f=t[15],S=n*l-i*o,y=n*c-r*o,x=n*a-s*o,C=i*c-r*l,T=i*a-s*l,A=r*a-s*c,v=u*g-h*_,M=u*m-d*_,X=u*f-p*_,R=h*m-d*g,H=h*f-p*g,q=d*f-p*m,B=S*q-y*H+x*R+C*X-T*M+A*v;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/B;return t[0]=(l*q-c*H+a*R)*U,t[1]=(r*H-i*q-s*R)*U,t[2]=(g*A-m*T+f*C)*U,t[3]=(d*T-h*A-p*C)*U,t[4]=(c*X-o*q-a*M)*U,t[5]=(n*q-r*X+s*M)*U,t[6]=(m*x-_*A-f*y)*U,t[7]=(u*A-d*x+p*y)*U,t[8]=(o*H-l*X+a*v)*U,t[9]=(i*X-n*H-s*v)*U,t[10]=(_*T-g*x+f*S)*U,t[11]=(h*x-u*T-p*S)*U,t[12]=(l*M-o*R-c*v)*U,t[13]=(n*R-i*M+r*v)*U,t[14]=(g*y-_*C-m*S)*U,t[15]=(u*C-h*y+d*S)*U,this}scale(t){const n=this.elements,i=t.x,r=t.y,s=t.z;return n[0]*=i,n[4]*=r,n[8]*=s,n[1]*=i,n[5]*=r,n[9]*=s,n[2]*=i,n[6]*=r,n[10]*=s,n[3]*=i,n[7]*=r,n[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,n=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(n,i,r))}makeTranslation(t,n,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(t){const n=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,n){const i=Math.cos(n),r=Math.sin(n),s=1-i,o=t.x,l=t.y,c=t.z,a=s*o,u=s*l;return this.set(a*o+i,a*l-r*c,a*c+r*l,0,a*l+r*c,u*l+i,u*c-r*o,0,a*c-r*l,u*c+r*o,s*c*c+i,0,0,0,0,1),this}makeScale(t,n,i){return this.set(t,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,n,i,r,s,o){return this.set(1,i,s,0,t,1,o,0,n,r,1,0,0,0,0,1),this}compose(t,n,i){const r=this.elements,s=n._x,o=n._y,l=n._z,c=n._w,a=s+s,u=o+o,h=l+l,d=s*a,p=s*u,_=s*h,g=o*u,m=o*h,f=l*h,S=c*a,y=c*u,x=c*h,C=i.x,T=i.y,A=i.z;return r[0]=(1-(g+f))*C,r[1]=(p+x)*C,r[2]=(_-y)*C,r[3]=0,r[4]=(p-x)*T,r[5]=(1-(d+f))*T,r[6]=(m+S)*T,r[7]=0,r[8]=(_+y)*A,r[9]=(m-S)*A,r[10]=(1-(d+g))*A,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,n,i){const r=this.elements;t.x=r[12],t.y=r[13],t.z=r[14];const s=this.determinant();if(s===0)return i.set(1,1,1),n.identity(),this;let o=Un.set(r[0],r[1],r[2]).length();const l=Un.set(r[4],r[5],r[6]).length(),c=Un.set(r[8],r[9],r[10]).length();s<0&&(o=-o),Ut.copy(this);const a=1/o,u=1/l,h=1/c;return Ut.elements[0]*=a,Ut.elements[1]*=a,Ut.elements[2]*=a,Ut.elements[4]*=u,Ut.elements[5]*=u,Ut.elements[6]*=u,Ut.elements[8]*=h,Ut.elements[9]*=h,Ut.elements[10]*=h,n.setFromRotationMatrix(Ut),i.x=o,i.y=l,i.z=c,this}makePerspective(t,n,i,r,s,o,l=Rn,c=!1){const a=this.elements,u=2*s/(n-t),h=2*s/(i-r),d=(n+t)/(n-t),p=(i+r)/(i-r);let _,g;if(c)_=s/(o-s),g=o*s/(o-s);else if(l===2e3)_=-(o+s)/(o-s),g=-2*o*s/(o-s);else if(l===2001)_=-o/(o-s),g=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=d,a[12]=0,a[1]=0,a[5]=h,a[9]=p,a[13]=0,a[2]=0,a[6]=0,a[10]=_,a[14]=g,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(t,n,i,r,s,o,l=Rn,c=!1){const a=this.elements,u=2/(n-t),h=2/(i-r),d=-(n+t)/(n-t),p=-(i+r)/(i-r);let _,g;if(c)_=1/(o-s),g=o/(o-s);else if(l===2e3)_=-2/(o-s),g=-(o+s)/(o-s);else if(l===2001)_=-1/(o-s),g=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=0,a[12]=d,a[1]=0,a[5]=h,a[9]=0,a[13]=p,a[2]=0,a[6]=0,a[10]=_,a[14]=g,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(t){const n=this.elements,i=t.elements;for(let r=0;r<16;r++)if(n[r]!==i[r])return!1;return!0}fromArray(t,n=0){for(let i=0;i<16;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){const i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t[n+9]=i[9],t[n+10]=i[10],t[n+11]=i[11],t[n+12]=i[12],t[n+13]=i[13],t[n+14]=i[14],t[n+15]=i[15],t}};ds=ft,ds.prototype.isMatrix4=!0;var Un=new k,Ut=new ft,Cl=new k(0,0,0),Rl=new k(1,1,1),sn=new k,Pi=new k,Tt=new k,Us=new ft,Os=new Sn,ci=class Za{constructor(t=0,n=0,i=0,r=Za.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,n,i,r=this._order){return this._x=t,this._y=n,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,n=this._order,i=!0){const r=t.elements,s=r[0],o=r[4],l=r[8],c=r[1],a=r[5],u=r[9],h=r[2],d=r[6],p=r[10];switch(n){case"XYZ":this._y=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,a),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,p),this._z=Math.atan2(c,a)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-o,a)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,a));break;case"YZX":this._z=Math.asin(Ve(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,a),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(l,p));break;case"XZY":this._z=Math.asin(-Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,a),this._y=Math.atan2(l,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:we("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,n,i){return Us.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Us,n,i)}setFromVector3(t,n=this._order){return this.set(t.x,t.y,t.z,n)}reorder(t){return Os.setFromEuler(this),this.setFromQuaternion(Os,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ci.DEFAULT_ORDER="XYZ";var Fs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Pl=0,Bs=new k,On=new Sn,Qt=new ft,Ii=new k,di=new k,Il=new k,Ll=new Sn,zs=new k(1,0,0),ks=new k(0,1,0),Hs=new k(0,0,1),Vs={type:"added"},Dl={type:"removed"},Fn={type:"childadded",child:null},Mr={type:"childremoved",child:null},$t=class ar extends xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pl++}),this.uuid=In(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ar.DEFAULT_UP.clone();const t=new k,n=new ci,i=new Sn,r=new k(1,1,1);function s(){i.setFromEuler(n,!1)}function o(){n.setFromQuaternion(i,void 0,!1)}n._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ft},normalMatrix:{value:new Oe}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=ar.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ar.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,n){this.quaternion.setFromAxisAngle(t,n)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,n){return On.setFromAxisAngle(t,n),this.quaternion.multiply(On),this}rotateOnWorldAxis(t,n){return On.setFromAxisAngle(t,n),this.quaternion.premultiply(On),this}rotateX(t){return this.rotateOnAxis(zs,t)}rotateY(t){return this.rotateOnAxis(ks,t)}rotateZ(t){return this.rotateOnAxis(Hs,t)}translateOnAxis(t,n){return Bs.copy(t).applyQuaternion(this.quaternion),this.position.add(Bs.multiplyScalar(n)),this}translateX(t){return this.translateOnAxis(zs,t)}translateY(t){return this.translateOnAxis(ks,t)}translateZ(t){return this.translateOnAxis(Hs,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Qt.copy(this.matrixWorld).invert())}lookAt(t,n,i){t.isVector3?Ii.copy(t):Ii.set(t,n,i);const r=this.parent;this.updateWorldMatrix(!0,!1),di.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qt.lookAt(di,Ii,this.up):Qt.lookAt(Ii,di,this.up),this.quaternion.setFromRotationMatrix(Qt),r&&(Qt.extractRotation(r.matrixWorld),On.setFromRotationMatrix(Qt),this.quaternion.premultiply(On.invert()))}add(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return t===this?(Pe("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Vs),Fn.child=t,this.dispatchEvent(Fn),Fn.child=null):Pe("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const n=this.children.indexOf(t);return n!==-1&&(t.parent=null,this.children.splice(n,1),t.dispatchEvent(Dl),Mr.child=t,this.dispatchEvent(Mr),Mr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Qt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Qt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Qt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Vs),Fn.child=t,this.dispatchEvent(Fn),Fn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,n){if(this[t]===n)return this;for(let i=0,r=this.children.length;i<r;i++){const s=this.children[i].getObjectByProperty(t,n);if(s!==void 0)return s}}getObjectsByProperty(t,n,i=[]){this[t]===n&&i.push(this);const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,n,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,t,Il),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,Ll,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const n=this.matrixWorld.elements;return t.set(n[8],n[9],n[10]).normalize()}raycast(){}traverse(t){t(this);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].traverseVisible(t)}traverseAncestors(t){const n=this.parent;n!==null&&(t(n),n.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const n=t.x,i=t.y,r=t.z,s=this.matrix.elements;s[12]+=n-s[0]*n-s[4]*i-s[8]*r,s[13]+=i-s[1]*n-s[5]*i-s[9]*r,s[14]+=r-s[2]*n-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].updateMatrixWorld(t)}updateWorldMatrix(t,n){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),n===!0){const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const n=t===void 0||typeof t=="string",i={};n&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),this.static!==!1&&(r.static=this.static),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(l=>({...l})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const c=l.shapes;if(Array.isArray(c))for(let a=0,u=c.length;a<u;a++){const h=c[a];s(t.shapes,h)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let c=0,a=this.material.length;c<a;c++)l.push(s(t.materials,this.material[c]));r.material=l}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let l=0;l<this.children.length;l++)r.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let l=0;l<this.animations.length;l++){const c=this.animations[l];r.animations.push(s(t.animations,c))}}if(n){const l=o(t.geometries),c=o(t.materials),a=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),p=o(t.animations),_=o(t.nodes);l.length>0&&(i.geometries=l),c.length>0&&(i.materials=c),a.length>0&&(i.textures=a),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),_.length>0&&(i.nodes=_)}return i.object=r,i;function o(l){const c=[];for(const a in l){const u=l[a];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}};$t.DEFAULT_UP=new k(0,1,0),$t.DEFAULT_MATRIX_AUTO_UPDATE=!0,$t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Li=class extends $t{constructor(){super(),this.isGroup=!0,this.type="Group"}},Nl={type:"move"},Er=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Li,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Li,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Li,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,s=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){s=!0;for(const _ of e.hand.values()){const g=t.getJointPose(_,n),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const a=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],h=a.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&h>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Nl)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=s!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Li;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Gs={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},an={h:0,s:0,l:0},Di={h:0,s:0,l:0};function Tr(e,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Ze=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Nt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ge.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Ge.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ge.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Ge.workingColorSpace){if(e=vr(e,1),t=Ve(t,0,1),n=Ve(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,s=2*n-r;this.r=Tr(s,r,e+1/3),this.g=Tr(s,r,e),this.b=Tr(s,r,e-1/3)}return Ge.colorSpaceToWorking(this,i),this}setStyle(e,t=Nt){function n(r){r!==void 0&&parseFloat(r)<1&&we("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const s=i[1],o=i[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:we("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(s===6)return this.setHex(parseInt(r,16),t);we("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Nt){const n=Gs[e.toLowerCase()];return n!==void 0?this.setHex(n,t):we("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Jt(e.r),this.g=Jt(e.g),this.b=Jt(e.b),this}copyLinearToSRGB(e){return this.r=Dn(e.r),this.g=Dn(e.g),this.b=Dn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Nt){return Ge.workingToColorSpace(gt.copy(this),e),Math.round(Ve(gt.r*255,0,255))*65536+Math.round(Ve(gt.g*255,0,255))*256+Math.round(Ve(gt.b*255,0,255))}getHexString(e=Nt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ge.workingColorSpace){Ge.workingToColorSpace(gt.copy(this),t);const n=gt.r,i=gt.g,r=gt.b,s=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const a=(o+s)/2;if(o===s)l=0,c=0;else{const u=s-o;switch(c=a<=.5?u/(s+o):u/(2-s-o),s){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=a,e}getRGB(e,t=Ge.workingColorSpace){return Ge.workingToColorSpace(gt.copy(this),t),e.r=gt.r,e.g=gt.g,e.b=gt.b,e}getStyle(e=Nt){Ge.workingToColorSpace(gt.copy(this),e);const t=gt.r,n=gt.g,i=gt.b;return e!=="srgb"?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(an),this.setHSL(an.h+e,an.s+t,an.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(an),e.getHSL(Di);const n=li(an.h,Di.h,t),i=li(an.s,Di.s,t),r=li(an.l,Di.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gt=new Ze;Ze.NAMES=Gs;var Ul=class extends $t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ci,this.environmentIntensity=1,this.environmentRotation=new ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ot=new k,en=new k,Ar=new k,tn=new k,Bn=new k,zn=new k,Ws=new k,wr=new k,Cr=new k,Rr=new k,Pr=new lt,Ir=new lt,Lr=new lt,ui=class ti{constructor(t=new k,n=new k,i=new k){this.a=t,this.b=n,this.c=i}static getNormal(t,n,i,r){r.subVectors(i,n),Ot.subVectors(t,n),r.cross(Ot);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,n,i,r,s){Ot.subVectors(r,n),en.subVectors(i,n),Ar.subVectors(t,n);const o=Ot.dot(Ot),l=Ot.dot(en),c=Ot.dot(Ar),a=en.dot(en),u=en.dot(Ar),h=o*a-l*l;if(h===0)return s.set(0,0,0),null;const d=1/h,p=(a*c-l*u)*d,_=(o*u-l*c)*d;return s.set(1-p-_,_,p)}static containsPoint(t,n,i,r){return this.getBarycoord(t,n,i,r,tn)===null?!1:tn.x>=0&&tn.y>=0&&tn.x+tn.y<=1}static getInterpolation(t,n,i,r,s,o,l,c){return this.getBarycoord(t,n,i,r,tn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,tn.x),c.addScaledVector(o,tn.y),c.addScaledVector(l,tn.z),c)}static getInterpolatedAttribute(t,n,i,r,s,o){return Pr.setScalar(0),Ir.setScalar(0),Lr.setScalar(0),Pr.fromBufferAttribute(t,n),Ir.fromBufferAttribute(t,i),Lr.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(Pr,s.x),o.addScaledVector(Ir,s.y),o.addScaledVector(Lr,s.z),o}static isFrontFacing(t,n,i,r){return Ot.subVectors(i,n),en.subVectors(t,n),Ot.cross(en).dot(r)<0}set(t,n,i){return this.a.copy(t),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(t,n,i,r){return this.a.copy(t[n]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,n,i,r){return this.a.fromBufferAttribute(t,n),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ot.subVectors(this.c,this.b),en.subVectors(this.a,this.b),Ot.cross(en).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ti.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return ti.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,i,r,s){return ti.getInterpolation(t,this.a,this.b,this.c,n,i,r,s)}containsPoint(t){return ti.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ti.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,n){const i=this.a,r=this.b,s=this.c;let o,l;Bn.subVectors(r,i),zn.subVectors(s,i),wr.subVectors(t,i);const c=Bn.dot(wr),a=zn.dot(wr);if(c<=0&&a<=0)return n.copy(i);Cr.subVectors(t,r);const u=Bn.dot(Cr),h=zn.dot(Cr);if(u>=0&&h<=u)return n.copy(r);const d=c*h-u*a;if(d<=0&&c>=0&&u<=0)return o=c/(c-u),n.copy(i).addScaledVector(Bn,o);Rr.subVectors(t,s);const p=Bn.dot(Rr),_=zn.dot(Rr);if(_>=0&&p<=_)return n.copy(s);const g=p*a-c*_;if(g<=0&&a>=0&&_<=0)return l=a/(a-_),n.copy(i).addScaledVector(zn,l);const m=u*_-p*h;if(m<=0&&h-u>=0&&p-_>=0)return Ws.subVectors(s,r),l=(h-u)/(h-u+(p-_)),n.copy(r).addScaledVector(Ws,l);const f=1/(m+g+d);return o=g*f,l=d*f,n.copy(i).addScaledVector(Bn,o).addScaledVector(zn,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},hi=class{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ft.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ft.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Ft.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let s=0,o=r.count;s<o;s++)e.isMesh===!0?e.getVertexPosition(s,Ft):Ft.fromBufferAttribute(r,s),Ft.applyMatrix4(e.matrixWorld),this.expandByPoint(Ft);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ni.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ni.copy(n.boundingBox)),Ni.applyMatrix4(e.matrixWorld),this.union(Ni)}const i=e.children;for(let r=0,s=i.length;r<s;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ft),Ft.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fi),Ui.subVectors(this.max,fi),kn.subVectors(e.a,fi),Hn.subVectors(e.b,fi),Vn.subVectors(e.c,fi),on.subVectors(Hn,kn),ln.subVectors(Vn,Hn),bn.subVectors(kn,Vn);let t=[0,-on.z,on.y,0,-ln.z,ln.y,0,-bn.z,bn.y,on.z,0,-on.x,ln.z,0,-ln.x,bn.z,0,-bn.x,-on.y,on.x,0,-ln.y,ln.x,0,-bn.y,bn.x,0];return!Dr(t,kn,Hn,Vn,Ui)||(t=[1,0,0,0,1,0,0,0,1],!Dr(t,kn,Hn,Vn,Ui))?!1:(Oi.crossVectors(on,ln),t=[Oi.x,Oi.y,Oi.z],Dr(t,kn,Hn,Vn,Ui))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ft).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ft).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(nn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},nn=[new k,new k,new k,new k,new k,new k,new k,new k],Ft=new k,Ni=new hi,kn=new k,Hn=new k,Vn=new k,on=new k,ln=new k,bn=new k,fi=new k,Ui=new k,Oi=new k,Mn=new k;function Dr(e,t,n,i,r){for(let s=0,o=e.length-3;s<=o;s+=3){Mn.fromArray(e,s);const l=r.x*Math.abs(Mn.x)+r.y*Math.abs(Mn.y)+r.z*Math.abs(Mn.z),c=t.dot(Mn),a=n.dot(Mn),u=i.dot(Mn);if(Math.max(-Math.max(c,a,u),Math.min(c,a,u))>l)return!1}return!0}var ct=new k,Fi=new Je,Ol=0,Ht=class extends xn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ol++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=el,this.updateRanges=[],this.gpuType=Ei,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Fi.fromBufferAttribute(this,t),Fi.applyMatrix3(e),this.setXY(t,Fi.x,Fi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix3(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix4(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyNormalMatrix(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.transformDirection(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=xt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ln(t,this.array)),t}setX(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ln(t,this.array)),t}setY(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ln(t,this.array)),t}setZ(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ln(t,this.array)),t}setW(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array),i=xt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array),i=xt(i,this.array),r=xt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}},Xs=class extends Ht{constructor(e,t,n){super(new Uint16Array(e),t,n)}},qs=class extends Ht{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Rt=class extends Ht{constructor(e,t,n){super(new Float32Array(e),t,n)}},Fl=new hi,pi=new k,Nr=new k,Ur=class{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Fl.setFromPoints(e).getCenter(n);let i=0;for(let r=0,s=e.length;r<s;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;pi.subVectors(e,this.center);const t=pi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(pi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Nr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(pi.copy(e.center).add(Nr)),this.expandByPoint(pi.copy(e.center).sub(Nr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Bl=0,Pt=new ft,Or=new $t,Gn=new k,At=new hi,mi=new hi,pt=new k,cn=class Ka extends xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bl++}),this.uuid=In(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tl(t)?qs:Xs)(t,1):this.index=t,this}setIndirect(t,n=0){return this.indirect=t,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,n){return this.attributes[t]=n,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,n,i=0){this.groups.push({start:t,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,n){this.drawRange.start=t,this.drawRange.count=n}applyMatrix4(t){const n=this.attributes.position;n!==void 0&&(n.applyMatrix4(t),n.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Oe().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Pt.makeRotationFromQuaternion(t),this.applyMatrix4(Pt),this}rotateX(t){return Pt.makeRotationX(t),this.applyMatrix4(Pt),this}rotateY(t){return Pt.makeRotationY(t),this.applyMatrix4(Pt),this}rotateZ(t){return Pt.makeRotationZ(t),this.applyMatrix4(Pt),this}translate(t,n,i){return Pt.makeTranslation(t,n,i),this.applyMatrix4(Pt),this}scale(t,n,i){return Pt.makeScale(t,n,i),this.applyMatrix4(Pt),this}lookAt(t){return Or.lookAt(t),Or.updateMatrix(),this.applyMatrix4(Or.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gn).negate(),this.translate(Gn.x,Gn.y,Gn.z),this}setFromPoints(t){const n=this.getAttribute("position");if(n===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const o=t[r];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Rt(i,3))}else{const i=Math.min(t.length,n.count);for(let r=0;r<i;r++){const s=t[r];n.setXYZ(r,s.x,s.y,s.z||0)}t.length>n.count&&we("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),n)for(let i=0,r=n.length;i<r;i++){const s=n[i];At.setFromBufferAttribute(s),this.morphTargetsRelative?(pt.addVectors(this.boundingBox.min,At.min),this.boundingBox.expandByPoint(pt),pt.addVectors(this.boundingBox.max,At.max),this.boundingBox.expandByPoint(pt)):(this.boundingBox.expandByPoint(At.min),this.boundingBox.expandByPoint(At.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Pe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ur);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){const i=this.boundingSphere.center;if(At.setFromBufferAttribute(t),n)for(let s=0,o=n.length;s<o;s++){const l=n[s];mi.setFromBufferAttribute(l),this.morphTargetsRelative?(pt.addVectors(At.min,mi.min),At.expandByPoint(pt),pt.addVectors(At.max,mi.max),At.expandByPoint(pt)):(At.expandByPoint(mi.min),At.expandByPoint(mi.max))}At.getCenter(i);let r=0;for(let s=0,o=t.count;s<o;s++)pt.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(pt));if(n)for(let s=0,o=n.length;s<o;s++){const l=n[s],c=this.morphTargetsRelative;for(let a=0,u=l.count;a<u;a++)pt.fromBufferAttribute(l,a),c&&(Gn.fromBufferAttribute(t,a),pt.add(Gn)),r=Math.max(r,i.distanceToSquared(pt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Pe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,n=this.attributes;if(t===null||n.position===void 0||n.normal===void 0||n.uv===void 0){Pe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=n.position,r=n.normal,s=n.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ht(new Float32Array(4*i.count),4));const o=this.getAttribute("tangent"),l=[],c=[];for(let v=0;v<i.count;v++)l[v]=new k,c[v]=new k;const a=new k,u=new k,h=new k,d=new Je,p=new Je,_=new Je,g=new k,m=new k;function f(v,M,X){a.fromBufferAttribute(i,v),u.fromBufferAttribute(i,M),h.fromBufferAttribute(i,X),d.fromBufferAttribute(s,v),p.fromBufferAttribute(s,M),_.fromBufferAttribute(s,X),u.sub(a),h.sub(a),p.sub(d),_.sub(d);const R=1/(p.x*_.y-_.x*p.y);isFinite(R)&&(g.copy(u).multiplyScalar(_.y).addScaledVector(h,-p.y).multiplyScalar(R),m.copy(h).multiplyScalar(p.x).addScaledVector(u,-_.x).multiplyScalar(R),l[v].add(g),l[M].add(g),l[X].add(g),c[v].add(m),c[M].add(m),c[X].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let v=0,M=S.length;v<M;++v){const X=S[v],R=X.start,H=X.count;for(let q=R,B=R+H;q<B;q+=3)f(t.getX(q+0),t.getX(q+1),t.getX(q+2))}const y=new k,x=new k,C=new k,T=new k;function A(v){C.fromBufferAttribute(r,v),T.copy(C);const M=l[v];y.copy(M),y.sub(C.multiplyScalar(C.dot(M))).normalize(),x.crossVectors(T,M);const X=x.dot(c[v])<0?-1:1;o.setXYZW(v,y.x,y.y,y.z,X)}for(let v=0,M=S.length;v<M;++v){const X=S[v],R=X.start,H=X.count;for(let q=R,B=R+H;q<B;q+=3)A(t.getX(q+0)),A(t.getX(q+1)),A(t.getX(q+2))}}computeVertexNormals(){const t=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ht(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);const r=new k,s=new k,o=new k,l=new k,c=new k,a=new k,u=new k,h=new k;if(t)for(let d=0,p=t.count;d<p;d+=3){const _=t.getX(d+0),g=t.getX(d+1),m=t.getX(d+2);r.fromBufferAttribute(n,_),s.fromBufferAttribute(n,g),o.fromBufferAttribute(n,m),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,g),a.fromBufferAttribute(i,m),l.add(u),c.add(u),a.add(u),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z),i.setXYZ(m,a.x,a.y,a.z)}else for(let d=0,p=n.count;d<p;d+=3)r.fromBufferAttribute(n,d+0),s.fromBufferAttribute(n,d+1),o.fromBufferAttribute(n,d+2),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let n=0,i=t.count;n<i;n++)pt.fromBufferAttribute(t,n),pt.normalize(),t.setXYZ(n,pt.x,pt.y,pt.z)}toNonIndexed(){function t(l,c){const a=l.array,u=l.itemSize,h=l.normalized,d=new a.constructor(c.length*u);let p=0,_=0;for(let g=0,m=c.length;g<m;g++){l.isInterleavedBufferAttribute?p=c[g]*l.data.stride+l.offset:p=c[g]*u;for(let f=0;f<u;f++)d[_++]=a[p++]}return new Ht(d,u,h)}if(this.index===null)return we("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const n=new Ka,i=this.index.array,r=this.attributes;for(const l in r){const c=r[l],a=t(c,i);n.setAttribute(l,a)}const s=this.morphAttributes;for(const l in s){const c=[],a=s[l];for(let u=0,h=a.length;u<h;u++){const d=a[u],p=t(d,i);c.push(p)}n.morphAttributes[l]=c}n.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let l=0,c=o.length;l<c;l++){const a=o[l];n.addGroup(a.start,a.count,a.materialIndex)}return n}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const a in c)c[a]!==void 0&&(t[a]=c[a]);return t}t.data={attributes:{}};const n=this.index;n!==null&&(t.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});const i=this.attributes;for(const c in i){const a=i[c];t.data.attributes[c]=a.toJSON(t.data)}const r={};let s=!1;for(const c in this.morphAttributes){const a=this.morphAttributes[c],u=[];for(let h=0,d=a.length;h<d;h++){const p=a[h];u.push(p.toJSON(t.data))}u.length>0&&(r[c]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const n={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const r=t.attributes;for(const a in r){const u=r[a];this.setAttribute(a,u.clone(n))}const s=t.morphAttributes;for(const a in s){const u=[],h=s[a];for(let d=0,p=h.length;d<p;d++)u.push(h[d].clone(n));this.morphAttributes[a]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let a=0,u=o.length;a<u;a++){const h=o[a];this.addGroup(h.start,h.count,h.materialIndex)}const l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},zl=0,Bi=class extends xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zl++}),this.uuid=In(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){we(`Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){we(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const s=[];for(const o in r){const l=r[o];delete l.metadata,s.push(l)}return s}if(t){const r=i(e.textures),s=i(e.images);r.length>0&&(n.textures=r),s.length>0&&(n.images=s)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},rn=new k,Fr=new k,zi=new k,dn=new k,Br=new k,ki=new k,zr=new k,kl=class{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,rn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=rn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(rn.copy(this.origin).addScaledVector(this.direction,t),rn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Fr.copy(e).add(t).multiplyScalar(.5),zi.copy(t).sub(e).normalize(),dn.copy(this.origin).sub(Fr);const r=e.distanceTo(t)*.5,s=-this.direction.dot(zi),o=dn.dot(this.direction),l=-dn.dot(zi),c=dn.lengthSq(),a=Math.abs(1-s*s);let u,h,d,p;if(a>0)if(u=s*l-o,h=s*o-l,p=r*a,u>=0)if(h>=-p)if(h<=p){const _=1/a;u*=_,h*=_,d=u*(u+s*h+2*o)+h*(s*u+h+2*l)+c}else h=r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;else h=-r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;else h<=-p?(u=Math.max(0,-(-s*r+o)),h=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+h*(h+2*l)+c):h<=p?(u=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(u=Math.max(0,-(s*r+o)),h=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+h*(h+2*l)+c);else h=s>0?-r:r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Fr).addScaledVector(zi,h),d}intersectSphere(e,t){rn.subVectors(e.center,this.origin);const n=rn.dot(this.direction),i=rn.dot(rn)-n*n,r=e.radius*e.radius;if(i>r)return null;const s=Math.sqrt(r-i),o=n-s,l=n+s;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,s,o,l;const c=1/this.direction.x,a=1/this.direction.y,u=1/this.direction.z,h=this.origin;return c>=0?(n=(e.min.x-h.x)*c,i=(e.max.x-h.x)*c):(n=(e.max.x-h.x)*c,i=(e.min.x-h.x)*c),a>=0?(r=(e.min.y-h.y)*a,s=(e.max.y-h.y)*a):(r=(e.max.y-h.y)*a,s=(e.min.y-h.y)*a),n>s||r>i||((r>n||isNaN(n))&&(n=r),(s<i||isNaN(i))&&(i=s),u>=0?(o=(e.min.z-h.z)*u,l=(e.max.z-h.z)*u):(o=(e.max.z-h.z)*u,l=(e.min.z-h.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,rn)!==null}intersectTriangle(e,t,n,i,r){Br.subVectors(t,e),ki.subVectors(n,e),zr.crossVectors(Br,ki);let s=this.direction.dot(zr),o;if(s>0){if(i)return null;o=1}else if(s<0)o=-1,s=-s;else return null;dn.subVectors(this.origin,e);const l=o*this.direction.dot(ki.crossVectors(dn,ki));if(l<0)return null;const c=o*this.direction.dot(Br.cross(dn));if(c<0||l+c>s)return null;const a=-o*dn.dot(zr);return a<0?null:this.at(a/s,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},kr=class extends Bi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ys=new ft,En=new kl,Hi=new Ur,js=new k,Vi=new k,Gi=new k,Wi=new k,Hr=new k,Xi=new k,Zs=new k,qi=new k,Vt=class extends $t{constructor(e=new cn,t=new kr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){const n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,r=n.length;i<r;i++){const s=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[s]=i}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,s=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(r&&o){Xi.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const a=o[l],u=r[l];a!==0&&(Hr.fromBufferAttribute(u,e),s?Xi.addScaledVector(Hr,a):Xi.addScaledVector(Hr.sub(t),a))}t.add(Xi)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Hi.copy(n.boundingSphere),Hi.applyMatrix4(r),En.copy(e.ray).recast(e.near),!(Hi.containsPoint(En.origin)===!1&&(En.intersectSphere(Hi,js)===null||En.origin.distanceToSquared(js)>(e.far-e.near)**2))&&(Ys.copy(r).invert(),En.copy(e.ray).applyMatrix4(Ys),!(n.boundingBox!==null&&En.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,En)))}_computeIntersections(e,t,n){let i;const r=this.geometry,s=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,a=r.attributes.uv1,u=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(s))for(let p=0,_=h.length;p<_;p++){const g=h[p],m=s[g.materialIndex],f=Math.max(g.start,d.start),S=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let y=f,x=S;y<x;y+=3){const C=o.getX(y),T=o.getX(y+1),A=o.getX(y+2);i=Yi(this,m,e,n,c,a,u,C,T,A),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const p=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let g=p,m=_;g<m;g+=3){const f=o.getX(g),S=o.getX(g+1),y=o.getX(g+2);i=Yi(this,s,e,n,c,a,u,f,S,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(s))for(let p=0,_=h.length;p<_;p++){const g=h[p],m=s[g.materialIndex],f=Math.max(g.start,d.start),S=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let y=f,x=S;y<x;y+=3){const C=y,T=y+1,A=y+2;i=Yi(this,m,e,n,c,a,u,C,T,A),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const p=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let g=p,m=_;g<m;g+=3){const f=g,S=g+1,y=g+2;i=Yi(this,s,e,n,c,a,u,f,S,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function Hl(e,t,n,i,r,s,o,l){let c;if(t.side===1?c=i.intersectTriangle(o,s,r,!0,l):c=i.intersectTriangle(r,s,o,t.side===0,l),c===null)return null;qi.copy(l),qi.applyMatrix4(e.matrixWorld);const a=n.ray.origin.distanceTo(qi);return a<n.near||a>n.far?null:{distance:a,point:qi.clone(),object:e}}function Yi(e,t,n,i,r,s,o,l,c,a){e.getVertexPosition(l,Vi),e.getVertexPosition(c,Gi),e.getVertexPosition(a,Wi);const u=Hl(e,t,n,i,Vi,Gi,Wi,Zs);if(u){const h=new k;ui.getBarycoord(Zs,Vi,Gi,Wi,h),r&&(u.uv=ui.getInterpolatedAttribute(r,l,c,a,h,new Je)),s&&(u.uv1=ui.getInterpolatedAttribute(s,l,c,a,h,new Je)),o&&(u.normal=ui.getInterpolatedAttribute(o,l,c,a,h,new k),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:l,b:c,c:a,normal:new k,materialIndex:0};ui.getNormal(Vi,Gi,Wi,d.normal),u.face=d,u.barycoord=h}return u}var Vl=class extends Ct{constructor(e=null,t=1,n=1,i,r,s,o,l,c=yt,a=yt,u,h){super(null,s,o,l,c,a,i,r,u,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Vr=new k,Gl=new k,Wl=new Oe,Tn=class{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Vr.subVectors(n,t).cross(Gl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const i=e.delta(Vr),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(s<0||s>1)?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Wl.getNormalMatrix(e),i=this.coplanarPoint(Vr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},An=new Ur,Xl=new Je(.5,.5),ji=new k,Ks=class{constructor(e=new Tn,t=new Tn,n=new Tn,i=new Tn,r=new Tn,s=new Tn){this.planes=[e,t,n,i,r,s]}set(e,t,n,i,r,s){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(s),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Rn,n=!1){const i=this.planes,r=e.elements,s=r[0],o=r[1],l=r[2],c=r[3],a=r[4],u=r[5],h=r[6],d=r[7],p=r[8],_=r[9],g=r[10],m=r[11],f=r[12],S=r[13],y=r[14],x=r[15];if(i[0].setComponents(c-s,d-a,m-p,x-f).normalize(),i[1].setComponents(c+s,d+a,m+p,x+f).normalize(),i[2].setComponents(c+o,d+u,m+_,x+S).normalize(),i[3].setComponents(c-o,d-u,m-_,x-S).normalize(),n)i[4].setComponents(l,h,g,y).normalize(),i[5].setComponents(c-l,d-h,m-g,x-y).normalize();else if(i[4].setComponents(c-l,d-h,m-g,x-y).normalize(),t===2e3)i[5].setComponents(c+l,d+h,m+g,x+y).normalize();else if(t===2001)i[5].setComponents(l,h,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),An.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),An.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(An)}intersectsSprite(e){return An.center.set(0,0,0),An.radius=.7071067811865476+Xl.distanceTo(e.center),An.applyMatrix4(e.matrixWorld),this.intersectsSphere(An)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(ji.x=i.normal.x>0?e.max.x:e.min.x,ji.y=i.normal.y>0?e.max.y:e.min.y,ji.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ji)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Js=class extends Ct{constructor(e=[],t=301,n,i,r,s,o,l,c,a){super(e,t,n,i,r,s,o,l,c,a),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Wn=class extends Ct{constructor(e,t,n=_n,i,r,s,o=yt,l=yt,c,a=ri,u=1){if(a!==1026&&a!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super({width:e,height:t,depth:u},i,r,s,o,l,a,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new xr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ql=class extends Wn{constructor(e,t=_n,n=301,i,r,s=yt,o=yt,l,c=ri){const a={width:e,height:e,depth:1},u=[a,a,a,a,a,a];super(e,e,t,n,i,r,s,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Qs=class extends Ct{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Gr=class Ja extends cn{constructor(t=1,n=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:n,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};const l=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);const c=[],a=[],u=[],h=[];let d=0,p=0;_("z","y","x",-1,-1,i,n,t,o,s,0),_("z","y","x",1,-1,i,n,-t,o,s,1),_("x","z","y",1,1,t,i,n,r,o,2),_("x","z","y",1,-1,t,i,-n,r,o,3),_("x","y","z",1,-1,t,n,i,r,s,4),_("x","y","z",-1,-1,t,n,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new Rt(a,3)),this.setAttribute("normal",new Rt(u,3)),this.setAttribute("uv",new Rt(h,2));function _(g,m,f,S,y,x,C,T,A,v,M){const X=x/A,R=C/v,H=x/2,q=C/2,B=T/2,U=A+1,V=v+1;let I=0,Y=0;const $=new k;for(let ne=0;ne<V;ne++){const pe=ne*R-q;for(let me=0;me<U;me++)$[g]=(me*X-H)*S,$[m]=pe*y,$[f]=B,a.push($.x,$.y,$.z),$[g]=0,$[m]=0,$[f]=T>0?1:-1,u.push($.x,$.y,$.z),h.push(me/A),h.push(1-ne/v),I+=1}for(let ne=0;ne<v;ne++)for(let pe=0;pe<A;pe++){const me=d+pe+U*ne,K=d+pe+U*(ne+1),ve=d+(pe+1)+U*(ne+1),W=d+(pe+1)+U*ne;c.push(me,K,W),c.push(K,ve,W),Y+=6}l.addGroup(p,Y,M),p+=Y,d+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ja(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},$s=class Qa extends cn{constructor(t=1,n=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:n,widthSegments:i,heightSegments:r};const s=t/2,o=n/2,l=Math.floor(i),c=Math.floor(r),a=l+1,u=c+1,h=t/l,d=n/c,p=[],_=[],g=[],m=[];for(let f=0;f<u;f++){const S=f*d-o;for(let y=0;y<a;y++){const x=y*h-s;_.push(x,-S,0),g.push(0,0,1),m.push(y/l),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let S=0;S<l;S++){const y=S+a*f,x=S+a*(f+1),C=S+1+a*(f+1),T=S+1+a*f;p.push(y,x,T),p.push(x,C,T)}this.setIndex(p),this.setAttribute("position",new Rt(_,3)),this.setAttribute("normal",new Rt(g,3)),this.setAttribute("uv",new Rt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qa(t.width,t.height,t.widthSegments,t.heightSegments)}},Yl=class $a extends cn{constructor(t=1,n=32,i=16,r=0,s=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:n,heightSegments:i,phiStart:r,phiLength:s,thetaStart:o,thetaLength:l},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));const c=Math.min(o+l,Math.PI);let a=0;const u=[],h=new k,d=new k,p=[],_=[],g=[],m=[];for(let f=0;f<=i;f++){const S=[],y=f/i;let x=0;f===0&&o===0?x=.5/n:f===i&&c===Math.PI&&(x=-.5/n);for(let C=0;C<=n;C++){const T=C/n;h.x=-t*Math.cos(r+T*s)*Math.sin(o+y*l),h.y=t*Math.cos(o+y*l),h.z=t*Math.sin(r+T*s)*Math.sin(o+y*l),_.push(h.x,h.y,h.z),d.copy(h).normalize(),g.push(d.x,d.y,d.z),m.push(T+x,1-y),S.push(a++)}u.push(S)}for(let f=0;f<i;f++)for(let S=0;S<n;S++){const y=u[f][S+1],x=u[f][S],C=u[f+1][S],T=u[f+1][S+1];(f!==0||o>0)&&p.push(y,x,T),(f!==i-1||c<Math.PI)&&p.push(x,C,T)}this.setIndex(p),this.setAttribute("position",new Rt(_,3)),this.setAttribute("normal",new Rt(g,3)),this.setAttribute("uv",new Rt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $a(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Xn(e){const t={};for(const n in e){t[n]={};for(const i in e[n]){const r=e[n][i];if(ea(r))r.isRenderTargetTexture?(we("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null):t[n][i]=r.clone();else if(Array.isArray(r))if(ea(r[0])){const s=[];for(let o=0,l=r.length;o<l;o++)s[o]=r[o].clone();t[n][i]=s}else t[n][i]=r.slice();else t[n][i]=r}}return t}function St(e){const t={};for(let n=0;n<e.length;n++){const i=Xn(e[n]);for(const r in i)t[r]=i[r]}return t}function ea(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function jl(e){const t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ta(e){const t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ge.workingColorSpace}var Zl={clone:Xn,merge:St},Kl=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Jl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Gt=class extends Bi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Kl,this.fragmentShader=Jl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xn(e.uniforms),this.uniformsGroups=jl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?t.uniforms[i]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[i]={type:"m4",value:r.toArray()}:t.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ql=class extends Gt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},$l=class extends Bi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$o,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ec=class extends Bi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Zi(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT=="number"?new t(e):Array.prototype.slice.call(e)}var gi=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let s;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=t[++n],e<i)break e}s=t.length;break t}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}s=n,n=0;break t}break n}for(;n<s;){const o=n+s>>>1;e<t[o]?s=o:n=o+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let s=0;s!==i;++s)t[s]=n[r+s];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},tc=class extends gi{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Es,endingEnd:Es}}intervalChanged_(e,t,n){const i=this.parameterPositions;let r=e-2,s=e+1,o=i[r],l=i[s];if(o===void 0)switch(this.getSettings_().endingStart){case Ts:r=e,o=2*t-n;break;case As:r=i.length-2,o=t+i[r]-i[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ts:s=e,l=2*n-t;break;case As:s=1,l=n+i[1]-i[0];break;default:s=e-1,l=t}const c=(n-t)*.5,a=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*a,this._offsetNext=s*a}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=this._offsetPrev,u=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-t)/(i-t),_=p*p,g=_*p,m=-h*g+2*h*_-h*p,f=(1+h)*g+(-1.5-2*h)*_+(-.5+h)*p+1,S=(-1-d)*g+(1.5+d)*_+.5*p,y=d*g-d*_;for(let x=0;x!==o;++x)r[x]=m*s[a+x]+f*s[c+x]+S*s[l+x]+y*s[u+x];return r}},nc=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=(n-t)/(i-t),u=1-a;for(let h=0;h!==o;++h)r[h]=s[c+h]*u+s[l+h]*a;return r}},ic=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},rc=class extends gi{interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=this.settings||this.DefaultSettings_,u=a.inTangents,h=a.outTangents;if(!u||!h){const _=(n-t)/(i-t),g=1-_;for(let m=0;m!==o;++m)r[m]=s[c+m]*g+s[l+m]*_;return r}const d=o*2,p=e-1;for(let _=0;_!==o;++_){const g=s[c+_],m=s[l+_],f=p*d+_*2,S=h[f],y=h[f+1],x=e*d+_*2,C=u[x],T=u[x+1];let A=(n-t)/(i-t),v,M,X,R,H;for(let q=0;q<8;q++){v=A*A,M=v*A,X=1-A,R=X*X,H=R*X;const B=H*t+3*R*A*S+3*X*v*C+M*i-n;if(Math.abs(B)<1e-10)break;const U=3*R*(S-t)+6*X*A*(C-S)+3*v*(i-C);if(Math.abs(U)<1e-10)break;A=A-B/U,A=Math.max(0,Math.min(1,A))}r[_]=H*g+3*R*A*y+3*X*v*T+M*m}return r}},Wt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Zi(t,this.TimeBufferType),this.values=Zi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Zi(e.times,Array),values:Zi(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ic(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new nc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new tc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){const t=new rc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.settings=this.settings),t}setInterpolation(e){let t;switch(e){case Ai:t=this.InterpolantFactoryMethodDiscrete;break;case hr:t=this.InterpolantFactoryMethodLinear;break;case fr:t=this.InterpolantFactoryMethodSmooth;break;case Ms:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return we("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ai;case this.InterpolantFactoryMethodLinear:return hr;case this.InterpolantFactoryMethodSmooth:return fr;case this.InterpolantFactoryMethodBezier:return Ms}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let r=0,s=i-1;for(;r!==i&&n[r]<e;)++r;for(;s!==-1&&n[s]>t;)--s;if(++s,r!==0||s!==i){r>=s&&(s=Math.max(s,1),r=s-1);const o=this.getValueSize();this.times=n.slice(r,s),this.values=this.values.slice(r*o,s*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(Pe("KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,r=n.length;r===0&&(Pe("KeyframeTrack: Track is empty.",this),e=!1);let s=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){Pe("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(s!==null&&s>l){Pe("KeyframeTrack: Out of order keys.",this,o,l,s),e=!1;break}s=l}if(i!==void 0&&nl(i))for(let o=0,l=i.length;o!==l;++o){const c=i[o];if(isNaN(c)){Pe("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===fr,r=e.length-1;let s=1;for(let o=1;o<r;++o){let l=!1;const c=e[o];if(c!==e[o+1]&&(o!==1||c!==e[0]))if(i)l=!0;else{const a=o*n,u=a-n,h=a+n;for(let d=0;d!==n;++d){const p=t[a+d];if(p!==t[u+d]||p!==t[h+d]){l=!0;break}}}if(l){if(o!==s){e[s]=e[o];const a=o*n,u=s*n;for(let h=0;h!==n;++h)t[u+h]=t[a+h]}++s}}if(r>0){e[s]=e[r];for(let o=r*n,l=s*n,c=0;c!==n;++c)t[l+c]=t[o+c];++s}return s!==e.length?(this.times=e.slice(0,s),this.values=t.slice(0,s*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};Wt.prototype.ValueTypeName="",Wt.prototype.TimeBufferType=Float32Array,Wt.prototype.ValueBufferType=Float32Array,Wt.prototype.DefaultInterpolation=hr;var vi=class extends Wt{constructor(e,t,n){super(e,t,n)}};vi.prototype.ValueTypeName="bool",vi.prototype.ValueBufferType=Array,vi.prototype.DefaultInterpolation=Ai,vi.prototype.InterpolantFactoryMethodLinear=void 0,vi.prototype.InterpolantFactoryMethodSmooth=void 0;var sc=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};sc.prototype.ValueTypeName="color";var ac=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};ac.prototype.ValueTypeName="number";var oc=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t);let c=e*o;for(let a=c+o;c!==a;c+=4)Sn.slerpFlat(r,0,s,c-o,s,c,l);return r}},na=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new oc(this.times,this.values,this.getValueSize(),e)}};na.prototype.ValueTypeName="quaternion",na.prototype.InterpolantFactoryMethodSmooth=void 0;var _i=class extends Wt{constructor(e,t,n){super(e,t,n)}};_i.prototype.ValueTypeName="string",_i.prototype.ValueBufferType=Array,_i.prototype.DefaultInterpolation=Ai,_i.prototype.InterpolantFactoryMethodLinear=void 0,_i.prototype.InterpolantFactoryMethodSmooth=void 0;var lc=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};lc.prototype.ValueTypeName="vector";var Wr={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(ia(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!ia(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function ia(e){try{const t=e.slice(e.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var cc=class{constructor(e,t,n){const i=this;let r=!1,s=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(a){o++,r===!1&&i.onStart!==void 0&&i.onStart(a,s,o),r=!0},this.itemEnd=function(a){s++,i.onProgress!==void 0&&i.onProgress(a,s,o),s===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(a){i.onError!==void 0&&i.onError(a)},this.resolveURL=function(a){return l?l(a):a},this.setURLModifier=function(a){return l=a,this},this.addHandler=function(a,u){return c.push(a,u),this},this.removeHandler=function(a){const u=c.indexOf(a);return u!==-1&&c.splice(u,2),this},this.getHandler=function(a){for(let u=0,h=c.length;u<h;u+=2){const d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(a))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},dc=new cc,Xr=class{constructor(e){this.manager=e!==void 0?e:dc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Xr.DEFAULT_MATERIAL_NAME="__DEFAULT";var qn=new WeakMap,uc=class extends Xr{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,s=Wr.get(`image:${e}`);if(s!==void 0){if(s.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(s),r.manager.itemEnd(e)},0);else{let u=qn.get(s);u===void 0&&(u=[],qn.set(s,u)),u.push({onLoad:t,onError:i})}return s}const o=si("img");function l(){a(),t&&t(this);const u=qn.get(this)||[];for(let h=0;h<u.length;h++){const d=u[h];d.onLoad&&d.onLoad(this)}qn.delete(this),r.manager.itemEnd(e)}function c(u){a(),i&&i(u),Wr.remove(`image:${e}`);const h=qn.get(this)||[];for(let d=0;d<h.length;d++){const p=h[d];p.onError&&p.onError(u)}qn.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function a(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Wr.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}},hc=class extends Xr{constructor(e){super(e)}load(e,t,n,i){const r=new Ct,s=new uc(this.manager);return s.setCrossOrigin(this.crossOrigin),s.setPath(this.path),s.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Ki=new k,Ji=new Sn,Xt=new k,ra=class extends $t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Rn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ki,Ji,Xt),Xt.x===1&&Xt.y===1&&Xt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ki,Ji,Xt.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(Ki,Ji,Xt),Xt.x===1&&Xt.y===1&&Xt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ki,Ji,Xt.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},un=new k,sa=new Je,aa=new Je,It=class extends ra{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ai*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oi*2*Math.atan(Math.tan(ai*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){un.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(un.x,un.y).multiplyScalar(-e/un.z),un.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(un.x,un.y).multiplyScalar(-e/un.z)}getViewSize(e,t){return this.getViewBounds(e,sa,aa),t.subVectors(aa,sa)}setViewOffset(e,t,n,i,r,s){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ai*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const s=this.view;if(this.view!==null&&this.view.enabled){const l=s.fullWidth,c=s.fullHeight;r+=s.offsetX*i/l,t-=s.offsetY*n/c,i*=s.width/l,n*=s.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},oa=class extends ra{constructor(e=-1,t=1,n=1,i=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,s=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,a=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,s=r+c*this.view.width,o-=a*this.view.offsetY,l=o-a*this.view.height}this.projectionMatrix.makeOrthographic(r,s,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Yn=-90,jn=1,fc=class extends $t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new It(Yn,jn,e,t);i.layers=this.layers,this.add(i);const r=new It(Yn,jn,e,t);r.layers=this.layers,this.add(r);const s=new It(Yn,jn,e,t);s.layers=this.layers,this.add(s);const o=new It(Yn,jn,e,t);o.layers=this.layers,this.add(o);const l=new It(Yn,jn,e,t);l.layers=this.layers,this.add(l);const c=new It(Yn,jn,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,s,o,l]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,s,o,l,c,a]=this.children,u=e.getRenderTarget(),h=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,2,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(u,h,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},pc=class extends It{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},qr="\\[\\]\\.:\\/",mc=new RegExp("["+qr+"]","g"),Yr="[^"+qr+"]",gc="[^"+qr.replace("\\.","")+"]",vc=/((?:WC+[\/:])*)/.source.replace("WC",Yr),_c=/(WCOD+)?/.source.replace("WCOD",gc),yc=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yr),xc=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yr),Sc=new RegExp("^"+vc+_c+yc+xc+"$"),bc=["material","materials","bones","map"],Mc=class{constructor(e,t,n){const i=n||it.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},it=class ni{constructor(t,n,i){this.path=n,this.parsedPath=i||ni.parseTrackName(n),this.node=ni.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,i){return t&&t.isAnimationObjectGroup?new ni.Composite(t,n,i):new ni(t,n,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(mc,"")}static parseTrackName(t){const n=Sc.exec(t);if(n===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){const s=i.nodeName.substring(r+1);bc.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,n){if(n===void 0||n===""||n==="."||n===-1||n===t.name||n===t.uuid)return t;if(t.skeleton){const i=t.skeleton.getBoneByName(n);if(i!==void 0)return i}if(t.children){const i=function(s){for(let o=0;o<s.length;o++){const l=s[o];if(l.name===n||l.uuid===n)return l;const c=i(l.children);if(c)return c}return null},r=i(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,n){t[n]=this.targetObject[this.propertyName]}_getValue_array(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)t[n++]=i[r]}_getValue_arrayElement(t,n){t[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,n){this.resolvedProperty.toArray(t,n)}_setValue_direct(t,n){this.targetObject[this.propertyName]=t[n]}_setValue_direct_setNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++]}_setValue_array_setNeedsUpdate(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,n){this.resolvedProperty[this.propertyIndex]=t[n]}_setValue_arrayElement_setNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,n){this.resolvedProperty.fromArray(t,n)}_setValue_fromArray_setNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,n){this.bind(),this.getValue(t,n)}_setValue_unbound(t,n){this.bind(),this.setValue(t,n)}bind(){let t=this.node;const n=this.parsedPath,i=n.objectName,r=n.propertyName;let s=n.propertyIndex;if(t||(t=ni.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){we("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let a=n.objectIndex;switch(i){case"materials":if(!t.material){Pe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Pe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Pe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===a){a=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Pe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Pe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Pe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(a!==void 0){if(t[a]===void 0){Pe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[a]}}const o=t[r];if(o===void 0){const a=n.nodeName;Pe("PropertyBinding: Trying to update property for track: "+a+"."+r+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){Pe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Pe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};it.Composite=Mc,it.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},it.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},it.prototype.GetterByBindingType=[it.prototype._getValue_direct,it.prototype._getValue_array,it.prototype._getValue_arrayElement,it.prototype._getValue_toArray],it.prototype.SetterByBindingTypeAndVersioning=[[it.prototype._setValue_direct,it.prototype._setValue_direct_setNeedsUpdate,it.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[it.prototype._setValue_array,it.prototype._setValue_array_setNeedsUpdate,it.prototype._setValue_array_setMatrixWorldNeedsUpdate],[it.prototype._setValue_arrayElement,it.prototype._setValue_arrayElement_setNeedsUpdate,it.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[it.prototype._setValue_fromArray,it.prototype._setValue_fromArray_setNeedsUpdate,it.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ec=class{constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){const r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};us=Ec,us.prototype.isMatrix2=!0;function la(e,t,n,i){const r=Tc(i);switch(n){case po:return e*t;case go:return e*t/r.components*r.byteLength;case xs:return e*t/r.components*r.byteLength;case Ti:return e*t*2/r.components*r.byteLength;case Ss:return e*t*2/r.components*r.byteLength;case mo:return e*t*3/r.components*r.byteLength;case ii:return e*t*4/r.components*r.byteLength;case bs:return e*t*4/r.components*r.byteLength;case vo:case _o:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case yo:case xo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case bo:case Eo:return Math.max(e,16)*Math.max(t,8)/4;case So:case Mo:return Math.max(e,8)*Math.max(t,8)/2;case To:case Ao:case Co:case Ro:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case wo:case Po:case Io:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Lo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Do:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case No:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Uo:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Oo:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Fo:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Bo:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case zo:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ko:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ho:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Vo:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Go:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Wo:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Xo:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case qo:case Yo:case jo:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Zo:case Ko:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Jo:case Qo:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Tc(e){switch(e){case vn:case lo:return{byteLength:1,components:1};case ms:case co:case yn:return{byteLength:2,components:1};case gs:case vs:return{byteLength:2,components:4};case _n:case uo:case Ei:return{byteLength:4,components:1};case ho:case fo:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"184"}})),typeof window<"u"&&(window.__THREE__?we("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="184");function ca(){let e=null,t=!1,n=null,i=null;function r(s,o){n(s,o),i=e.requestAnimationFrame(r)}return{start:function(){t!==!0&&n!==null&&e!==null&&(i=e.requestAnimationFrame(r),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){n=s},setContext:function(s){e=s}}}function Ac(e){const t=new WeakMap;function n(l,c){const a=l.array,u=l.usage,h=a.byteLength,d=e.createBuffer();e.bindBuffer(c,d),e.bufferData(c,a,u),l.onUploadCallback();let p;if(a instanceof Float32Array)p=e.FLOAT;else if(typeof Float16Array<"u"&&a instanceof Float16Array)p=e.HALF_FLOAT;else if(a instanceof Uint16Array)l.isFloat16BufferAttribute?p=e.HALF_FLOAT:p=e.UNSIGNED_SHORT;else if(a instanceof Int16Array)p=e.SHORT;else if(a instanceof Uint32Array)p=e.UNSIGNED_INT;else if(a instanceof Int32Array)p=e.INT;else if(a instanceof Int8Array)p=e.BYTE;else if(a instanceof Uint8Array)p=e.UNSIGNED_BYTE;else if(a instanceof Uint8ClampedArray)p=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+a);return{buffer:d,type:p,bytesPerElement:a.BYTES_PER_ELEMENT,version:l.version,size:h}}function i(l,c,a){const u=c.array,h=c.updateRanges;if(e.bindBuffer(a,l),h.length===0)e.bufferSubData(a,0,u);else{h.sort((p,_)=>p.start-_.start);let d=0;for(let p=1;p<h.length;p++){const _=h[d],g=h[p];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++d,h[d]=g)}h.length=d+1;for(let p=0,_=h.length;p<_;p++){const g=h[p];e.bufferSubData(a,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function s(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=t.get(l);c&&(e.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const a=t.get(l);if(a===void 0)t.set(l,n(l,c));else if(a.version<l.version){if(a.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(a.buffer,l,c),a.version=l.version}}return{get:r,remove:s,update:o}}var Fe={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = inverseTransformDirection( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},le={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new k},probesMax:{value:new k},probesResolution:{value:new k}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},qt={basic:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:Fe.meshbasic_vert,fragmentShader:Fe.meshbasic_frag},lambert:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Fe.meshlambert_vert,fragmentShader:Fe.meshlambert_frag},phong:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Fe.meshphong_vert,fragmentShader:Fe.meshphong_frag},standard:{uniforms:St([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag},toon:{uniforms:St([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Fe.meshtoon_vert,fragmentShader:Fe.meshtoon_frag},matcap:{uniforms:St([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:Fe.meshmatcap_vert,fragmentShader:Fe.meshmatcap_frag},points:{uniforms:St([le.points,le.fog]),vertexShader:Fe.points_vert,fragmentShader:Fe.points_frag},dashed:{uniforms:St([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Fe.linedashed_vert,fragmentShader:Fe.linedashed_frag},depth:{uniforms:St([le.common,le.displacementmap]),vertexShader:Fe.depth_vert,fragmentShader:Fe.depth_frag},normal:{uniforms:St([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:Fe.meshnormal_vert,fragmentShader:Fe.meshnormal_frag},sprite:{uniforms:St([le.sprite,le.fog]),vertexShader:Fe.sprite_vert,fragmentShader:Fe.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Fe.background_vert,fragmentShader:Fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Fe.backgroundCube_vert,fragmentShader:Fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Fe.cube_vert,fragmentShader:Fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Fe.equirect_vert,fragmentShader:Fe.equirect_frag},distance:{uniforms:St([le.common,le.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Fe.distance_vert,fragmentShader:Fe.distance_frag},shadow:{uniforms:St([le.lights,le.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Fe.shadow_vert,fragmentShader:Fe.shadow_frag}};qt.physical={uniforms:St([qt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag};var Qi={r:0,b:0,g:0},wc=new ft,da=new Oe;da.set(-1,0,0,0,1,0,0,0,1);function Cc(e,t,n,i,r,s){const o=new Ze(0);let l=r===!0?0:1,c,a,u=null,h=0,d=null;function p(S){let y=S.isScene===!0?S.background:null;if(y&&y.isTexture){const x=S.backgroundBlurriness>0;y=t.get(y,x)}return y}function _(S){let y=!1;const x=p(S);x===null?m(o,l):x&&x.isColor&&(m(x,1),y=!0);const C=e.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,s):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,s),(e.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function g(S,y){const x=p(y);x&&(x.isCubeTexture||x.mapping===306)?(a===void 0&&(a=new Vt(new Gr(1,1,1),new Gt({name:"BackgroundCubeMaterial",uniforms:Xn(qt.backgroundCube.uniforms),vertexShader:qt.backgroundCube.vertexShader,fragmentShader:qt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),a.geometry.deleteAttribute("normal"),a.geometry.deleteAttribute("uv"),a.onBeforeRender=function(C,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(a.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(a)),a.material.uniforms.envMap.value=x,a.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,a.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,a.material.uniforms.backgroundRotation.value.setFromMatrix4(wc.makeRotationFromEuler(y.backgroundRotation)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&a.material.uniforms.backgroundRotation.value.premultiply(da),a.material.toneMapped=Ge.getTransfer(x.colorSpace)!==Ci,(u!==x||h!==x.version||d!==e.toneMapping)&&(a.material.needsUpdate=!0,u=x,h=x.version,d=e.toneMapping),a.layers.enableAll(),S.unshift(a,a.geometry,a.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new Vt(new $s(2,2),new Gt({name:"BackgroundMaterial",uniforms:Xn(qt.background.uniforms),vertexShader:qt.background.vertexShader,fragmentShader:qt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=Ge.getTransfer(x.colorSpace)!==Ci,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||h!==x.version||d!==e.toneMapping)&&(c.material.needsUpdate=!0,u=x,h=x.version,d=e.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,y){S.getRGB(Qi,ta(e)),n.buffers.color.setClear(Qi.r,Qi.g,Qi.b,y,s)}function f(){a!==void 0&&(a.geometry.dispose(),a.material.dispose(),a=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,y=1){o.set(S),l=y,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,m(o,l)},render:_,addToRenderList:g,dispose:f}}function Rc(e,t){const n=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},r=d(null);let s=r,o=!1;function l(R,H,q,B,U){let V=!1;const I=h(R,B,q,H);s!==I&&(s=I,a(s.object)),V=p(R,B,q,U),V&&_(R,B,q,U),U!==null&&t.update(U,e.ELEMENT_ARRAY_BUFFER),(V||o)&&(o=!1,x(R,H,q,B),U!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function c(){return e.createVertexArray()}function a(R){return e.bindVertexArray(R)}function u(R){return e.deleteVertexArray(R)}function h(R,H,q,B){const U=B.wireframe===!0;let V=i[H.id];V===void 0&&(V={},i[H.id]=V);const I=R.isInstancedMesh===!0?R.id:0;let Y=V[I];Y===void 0&&(Y={},V[I]=Y);let $=Y[q.id];$===void 0&&($={},Y[q.id]=$);let ne=$[U];return ne===void 0&&(ne=d(c()),$[U]=ne),ne}function d(R){const H=[],q=[],B=[];for(let U=0;U<n;U++)H[U]=0,q[U]=0,B[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:H,enabledAttributes:q,attributeDivisors:B,object:R,attributes:{},index:null}}function p(R,H,q,B){const U=s.attributes,V=H.attributes;let I=0;const Y=q.getAttributes();for(const $ in Y)if(Y[$].location>=0){const ne=U[$];let pe=V[$];if(pe===void 0&&($==="instanceMatrix"&&R.instanceMatrix&&(pe=R.instanceMatrix),$==="instanceColor"&&R.instanceColor&&(pe=R.instanceColor)),ne===void 0||ne.attribute!==pe||pe&&ne.data!==pe.data)return!0;I++}return s.attributesNum!==I||s.index!==B}function _(R,H,q,B){const U={},V=H.attributes;let I=0;const Y=q.getAttributes();for(const $ in Y)if(Y[$].location>=0){let ne=V[$];ne===void 0&&($==="instanceMatrix"&&R.instanceMatrix&&(ne=R.instanceMatrix),$==="instanceColor"&&R.instanceColor&&(ne=R.instanceColor));const pe={};pe.attribute=ne,ne&&ne.data&&(pe.data=ne.data),U[$]=pe,I++}s.attributes=U,s.attributesNum=I,s.index=B}function g(){const R=s.newAttributes;for(let H=0,q=R.length;H<q;H++)R[H]=0}function m(R){f(R,0)}function f(R,H){const q=s.newAttributes,B=s.enabledAttributes,U=s.attributeDivisors;q[R]=1,B[R]===0&&(e.enableVertexAttribArray(R),B[R]=1),U[R]!==H&&(e.vertexAttribDivisor(R,H),U[R]=H)}function S(){const R=s.newAttributes,H=s.enabledAttributes;for(let q=0,B=H.length;q<B;q++)H[q]!==R[q]&&(e.disableVertexAttribArray(q),H[q]=0)}function y(R,H,q,B,U,V,I){I===!0?e.vertexAttribIPointer(R,H,q,U,V):e.vertexAttribPointer(R,H,q,B,U,V)}function x(R,H,q,B){g();const U=B.attributes,V=q.getAttributes(),I=H.defaultAttributeValues;for(const Y in V){const $=V[Y];if($.location>=0){let ne=U[Y];if(ne===void 0&&(Y==="instanceMatrix"&&R.instanceMatrix&&(ne=R.instanceMatrix),Y==="instanceColor"&&R.instanceColor&&(ne=R.instanceColor)),ne!==void 0){const pe=ne.normalized,me=ne.itemSize,K=t.get(ne);if(K===void 0)continue;const ve=K.buffer,W=K.type,ee=K.bytesPerElement,ge=W===e.INT||W===e.UNSIGNED_INT||ne.gpuType===1013;if(ne.isInterleavedBufferAttribute){const ce=ne.data,Ee=ce.stride,Ie=ne.offset;if(ce.isInstancedInterleavedBuffer){for(let Ce=0;Ce<$.locationSize;Ce++)f($.location+Ce,ce.meshPerAttribute);R.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let Ce=0;Ce<$.locationSize;Ce++)m($.location+Ce);e.bindBuffer(e.ARRAY_BUFFER,ve);for(let Ce=0;Ce<$.locationSize;Ce++)y($.location+Ce,me/$.locationSize,W,pe,Ee*ee,(Ie+me/$.locationSize*Ce)*ee,ge)}else{if(ne.isInstancedBufferAttribute){for(let ce=0;ce<$.locationSize;ce++)f($.location+ce,ne.meshPerAttribute);R.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ne.meshPerAttribute*ne.count)}else for(let ce=0;ce<$.locationSize;ce++)m($.location+ce);e.bindBuffer(e.ARRAY_BUFFER,ve);for(let ce=0;ce<$.locationSize;ce++)y($.location+ce,me/$.locationSize,W,pe,me*ee,me/$.locationSize*ce*ee,ge)}}else if(I!==void 0){const pe=I[Y];if(pe!==void 0)switch(pe.length){case 2:e.vertexAttrib2fv($.location,pe);break;case 3:e.vertexAttrib3fv($.location,pe);break;case 4:e.vertexAttrib4fv($.location,pe);break;default:e.vertexAttrib1fv($.location,pe)}}}}S()}function C(){M();for(const R in i){const H=i[R];for(const q in H){const B=H[q];for(const U in B){const V=B[U];for(const I in V)u(V[I].object),delete V[I];delete B[U]}}delete i[R]}}function T(R){if(i[R.id]===void 0)return;const H=i[R.id];for(const q in H){const B=H[q];for(const U in B){const V=B[U];for(const I in V)u(V[I].object),delete V[I];delete B[U]}}delete i[R.id]}function A(R){for(const H in i){const q=i[H];for(const B in q){const U=q[B];if(U[R.id]===void 0)continue;const V=U[R.id];for(const I in V)u(V[I].object),delete V[I];delete U[R.id]}}}function v(R){for(const H in i){const q=i[H],B=R.isInstancedMesh===!0?R.id:0,U=q[B];if(U!==void 0){for(const V in U){const I=U[V];for(const Y in I)u(I[Y].object),delete I[Y];delete U[V]}delete q[B],Object.keys(q).length===0&&delete i[H]}}}function M(){X(),o=!0,s!==r&&(s=r,a(s.object))}function X(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:l,reset:M,resetDefaultState:X,dispose:C,releaseStatesOfGeometry:T,releaseStatesOfObject:v,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:m,disableUnusedAttributes:S}}function Pc(e,t,n){let i;function r(c){i=c}function s(c,a){e.drawArrays(i,c,a),n.update(a,i,1)}function o(c,a,u){u!==0&&(e.drawArraysInstanced(i,c,a,u),n.update(a,i,u))}function l(c,a,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,a,0,u);let h=0;for(let d=0;d<u;d++)h+=a[d];n.update(h,i,1)}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=l}function Ic(e,t,n,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");r=e.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(A){return!(A!==1023&&i.convert(A)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(A){const v=A===1016&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==1009&&i.convert(A)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==1015&&!v)}function c(A){if(A==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=n.precision!==void 0?n.precision:"highp";const u=c(a);u!==a&&(we("WebGLRenderer:",a,"not supported, using",u,"instead."),a=u);const h=n.logarithmicDepthBuffer===!0,d=n.reversedDepthBuffer===!0&&t.has("EXT_clip_control");n.reversedDepthBuffer===!0&&d===!1&&we("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),_=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=e.getParameter(e.MAX_TEXTURE_SIZE),m=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),f=e.getParameter(e.MAX_VERTEX_ATTRIBS),S=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),x=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),C=e.getParameter(e.MAX_SAMPLES),T=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:l,precision:a,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:_,maxTextureSize:g,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:S,maxVaryings:y,maxFragmentUniforms:x,maxSamples:C,samples:T}}function Lc(e){const t=this;let n=null,i=0,r=!1,s=!1;const o=new Tn,l=new Oe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const p=h.length!==0||d||i!==0||r;return r=d,i=h.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){n=u(h,d,0)},this.setState=function(h,d,p){const _=h.clippingPlanes,g=h.clipIntersection,m=h.clipShadows,f=e.get(h);if(!r||_===null||_.length===0||s&&!m)s?u(null):a();else{const S=s?0:i,y=S*4;let x=f.clippingState||null;c.value=x,x=u(_,d,y,p);for(let C=0;C!==y;++C)x[C]=n[C];f.clippingState=x,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=S}};function a(){c.value!==n&&(c.value=n,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,p,_){const g=h!==null?h.length:0;let m=null;if(g!==0){if(m=c.value,_!==!0||m===null){const f=p+g*4,S=d.matrixWorldInverse;l.getNormalMatrix(S),(m===null||m.length<f)&&(m=new Float32Array(f));for(let y=0,x=p;y!==g;++y,x+=4)o.copy(h[y]).applyMatrix4(S,l),o.normal.toArray(m,x),m[x+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}var hn=4,ua=[.125,.215,.35,.446,.526,.582],wn=20,Dc=256,yi=new oa,ha=new Ze,jr=null,Zr=0,Kr=0,Jr=!1,Nc=new k,fa=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){const{size:s=256,position:o=Nc}=r;jr=this._renderer.getRenderTarget(),Zr=this._renderer.getActiveCubeFace(),Kr=this._renderer.getActiveMipmapLevel(),Jr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(s);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,i,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ga(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ma(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(jr,Zr,Kr),this._renderer.xr.enabled=Jr,e.scissorTest=!1,Zn(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),jr=this._renderer.getRenderTarget(),Zr=this._renderer.getActiveCubeFace(),Kr=this._renderer.getActiveMipmapLevel(),Jr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Et,minFilter:Et,generateMipmaps:!1,type:yn,format:ii,colorSpace:pr,depthBuffer:!1},i=pa(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pa(e,t,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Uc(r)),this._blurMaterial=Fc(r,e,t),this._ggxMaterial=Oc(r,e,t)}return i}_compileMaterial(e){const t=new Vt(new cn,e);this._renderer.compile(t,yi)}_sceneToCubeUV(e,t,n,i,r){const s=new It(90,1,t,n),o=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],c=this._renderer,a=c.autoClear,u=c.toneMapping;c.getClearColor(ha),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(i),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Vt(new Gr,new kr({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1})));const h=this._backgroundBox,d=h.material;let p=!1;const _=e.background;_?_.isColor&&(d.color.copy(_),e.background=null,p=!0):(d.color.copy(ha),p=!0);for(let g=0;g<6;g++){const m=g%3;m===0?(s.up.set(0,o[g],0),s.position.set(r.x,r.y,r.z),s.lookAt(r.x+l[g],r.y,r.z)):m===1?(s.up.set(0,0,o[g]),s.position.set(r.x,r.y,r.z),s.lookAt(r.x,r.y+l[g],r.z)):(s.up.set(0,o[g],0),s.position.set(r.x,r.y,r.z),s.lookAt(r.x,r.y,r.z+l[g]));const f=this._cubeSize;Zn(i,m*f,g>2?f:0,f,f),c.setRenderTarget(i),p&&c.render(h,s),c.render(e,s)}c.toneMapping=u,c.autoClear=a,e.background=_}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===301||e.mapping===302;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ga()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ma());const r=i?this._cubemapMaterial:this._equirectMaterial,s=this._lodMeshes[0];s.material=r;const o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Zn(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(s,yi)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){const i=this._renderer,r=this._pingPongRenderTarget,s=this._ggxMaterial,o=this._lodMeshes[n];o.material=s;const l=s.uniforms,c=n/(this._lodMeshes.length-1),a=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-a*a)*(0+c*1.25),{_lodMax:h}=this,d=this._sizeLods[n],p=3*d*(n>h-hn?n-h+hn:0),_=4*(this._cubeSize-d);l.envMap.value=e.texture,l.roughness.value=u,l.mipInt.value=h-t,Zn(r,p,_,3*d,2*d),i.setRenderTarget(r),i.render(o,yi),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=h-n,Zn(e,p,_,3*d,2*d),i.setRenderTarget(e),i.render(o,yi)}_blur(e,t,n,i,r){const s=this._pingPongRenderTarget;this._halfBlur(e,s,t,n,i,"latitudinal",r),this._halfBlur(s,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,s,o){const l=this._renderer,c=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&Pe("blur direction must be either latitudinal or longitudinal!");const a=3,u=this._lodMeshes[i];u.material=c;const h=c.uniforms,d=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*wn-1),_=r/p,g=isFinite(r)?1+Math.floor(a*_):wn;g>wn&&we(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${wn}`);const m=[];let f=0;for(let x=0;x<wn;++x){const C=x/_,T=Math.exp(-C*C/2);m.push(T),x===0?f+=T:x<g&&(f+=2*T)}for(let x=0;x<m.length;x++)m[x]=m[x]/f;h.envMap.value=e.texture,h.samples.value=g,h.weights.value=m,h.latitudinal.value=s==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:S}=this;h.dTheta.value=p,h.mipInt.value=S-n;const y=this._sizeLods[i];Zn(t,3*y*(i>S-hn?i-S+hn:0),4*(this._cubeSize-y),3*y,2*y),l.setRenderTarget(t),l.render(u,yi)}};function Uc(e){const t=[],n=[],i=[];let r=e;const s=e-hn+1+ua.length;for(let o=0;o<s;o++){const l=Math.pow(2,r);t.push(l);let c=1/l;o>e-hn?c=ua[o-e+hn-1]:o===0&&(c=0),n.push(c);const a=1/(l-2),u=-a,h=1+a,d=[u,u,h,u,h,h,u,u,h,h,u,h],p=6,_=6,g=3,m=2,f=1,S=new Float32Array(g*_*p),y=new Float32Array(m*_*p),x=new Float32Array(f*_*p);for(let T=0;T<p;T++){const A=T%3*2/3-1,v=T>2?0:-1,M=[A,v,0,A+2/3,v,0,A+2/3,v+1,0,A,v,0,A+2/3,v+1,0,A,v+1,0];S.set(M,g*_*T),y.set(d,m*_*T);const X=[T,T,T,T,T,T];x.set(X,f*_*T)}const C=new cn;C.setAttribute("position",new Ht(S,g)),C.setAttribute("uv",new Ht(y,m)),C.setAttribute("faceIndex",new Ht(x,f)),i.push(new Vt(C,null)),r>hn&&r--}return{lodMeshes:i,sizeLods:t,sigmas:n}}function pa(e,t,n){const i=new kt(e,t,n);return i.texture.mapping=306,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Zn(e,t,n,i,r){e.viewport.set(t,n,i,r),e.scissor.set(t,n,i,r)}function Oc(e,t,n){return new Gt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Dc,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:$i(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Fc(e,t,n){const i=new Float32Array(wn),r=new k(0,1,0);return new Gt({name:"SphericalGaussianBlur",defines:{n:wn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ma(){return new Gt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ga(){return new Gt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$i(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function $i(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var va=class extends kt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Js(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Gr(5,5,5),r=new Gt({name:"CubemapFromEquirect",uniforms:Xn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=t;const s=new Vt(i,r),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Et),new fc(1,10,this).update(e,s),t.minFilter=o,s.geometry.dispose(),s.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){const r=e.getRenderTarget();for(let s=0;s<6;s++)e.setRenderTarget(this,s),e.clear(t,n,i);e.setRenderTarget(r)}};function Bc(e){let t=new WeakMap,n=new WeakMap,i=null;function r(d,p=!1){return d==null?null:p?o(d):s(d)}function s(d){if(d&&d.isTexture){const p=d.mapping;if(p===303||p===304)if(t.has(d)){const _=t.get(d).texture;return l(_,d.mapping)}else{const _=d.image;if(_&&_.height>0){const g=new va(_.height);return g.fromEquirectangularTexture(e,d),t.set(d,g),d.addEventListener("dispose",a),l(g.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture){const p=d.mapping,_=p===303||p===304,g=p===301||p===302;if(_||g){let m=n.get(d);const f=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==f)return i===null&&(i=new fa(e)),m=_?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,n.set(d,m),m.texture;if(m!==void 0)return m.texture;{const S=d.image;return _&&S&&S.height>0||g&&S&&c(S)?(i===null&&(i=new fa(e)),m=_?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,n.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function l(d,p){return p===303?d.mapping=301:p===304&&(d.mapping=302),d}function c(d){let p=0;const _=6;for(let g=0;g<_;g++)d[g]!==void 0&&p++;return p===_}function a(d){const p=d.target;p.removeEventListener("dispose",a);const _=t.get(p);_!==void 0&&(t.delete(p),_.dispose())}function u(d){const p=d.target;p.removeEventListener("dispose",u);const _=n.get(p);_!==void 0&&(n.delete(p),_.dispose())}function h(){t=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:h}}function zc(e){const t={};function n(i){if(t[i]!==void 0)return t[i];const r=e.getExtension(i);return t[i]=r,r}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){const r=n(i);return r===null&&gr("WebGLRenderer: "+i+" extension not supported."),r}}}function kc(e,t,n,i){const r={},s=new WeakMap;function o(h){const d=h.target;d.index!==null&&t.remove(d.index);for(const _ in d.attributes)t.remove(d.attributes[_]);d.removeEventListener("dispose",o),delete r[d.id];const p=s.get(d);p&&(t.remove(p),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,n.memory.geometries--}function l(h,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,n.memory.geometries++),d}function c(h){const d=h.attributes;for(const p in d)t.update(d[p],e.ARRAY_BUFFER)}function a(h){const d=[],p=h.index,_=h.attributes.position;let g=0;if(_===void 0)return;if(p!==null){const S=p.array;g=p.version;for(let y=0,x=S.length;y<x;y+=3){const C=S[y+0],T=S[y+1],A=S[y+2];d.push(C,T,T,A,A,C)}}else{const S=_.array;g=_.version;for(let y=0,x=S.length/3-1;y<x;y+=3){const C=y+0,T=y+1,A=y+2;d.push(C,T,T,A,A,C)}}const m=new(_.count>=65535?qs:Xs)(d,1);m.version=g;const f=s.get(h);f&&t.remove(f),s.set(h,m)}function u(h){const d=s.get(h);if(d){const p=h.index;p!==null&&d.version<p.version&&a(h)}else a(h);return s.get(h)}return{get:l,update:c,getWireframeAttribute:u}}function Hc(e,t,n){let i;function r(h){i=h}let s,o;function l(h){s=h.type,o=h.bytesPerElement}function c(h,d){e.drawElements(i,d,s,h*o),n.update(d,i,1)}function a(h,d,p){p!==0&&(e.drawElementsInstanced(i,d,s,h*o,p),n.update(d,i,p))}function u(h,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,h,0,p);let _=0;for(let g=0;g<p;g++)_+=d[g];n.update(_,i,1)}this.setMode=r,this.setIndex=l,this.render=c,this.renderInstances=a,this.renderMultiDraw=u}function Vc(e){const t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,l){switch(n.calls++,o){case e.TRIANGLES:n.triangles+=l*(s/3);break;case e.LINES:n.lines+=l*(s/2);break;case e.LINE_STRIP:n.lines+=l*(s-1);break;case e.LINE_LOOP:n.lines+=l*s;break;case e.POINTS:n.points+=l*s;break;default:Pe("WebGLInfo: Unknown draw mode:",o);break}}function r(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:r,update:i}}function Gc(e,t,n){const i=new WeakMap,r=new lt;function s(o,l,c){const a=o.morphTargetInfluences,u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(l);if(d===void 0||d.count!==h){let X=function(){v.dispose(),i.delete(l),l.removeEventListener("dispose",X)};var p=X;d!==void 0&&d.texture.dispose();const _=l.morphAttributes.position!==void 0,g=l.morphAttributes.normal!==void 0,m=l.morphAttributes.color!==void 0,f=l.morphAttributes.position||[],S=l.morphAttributes.normal||[],y=l.morphAttributes.color||[];let x=0;_===!0&&(x=1),g===!0&&(x=2),m===!0&&(x=3);let C=l.attributes.position.count*x,T=1;C>t.maxTextureSize&&(T=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const A=new Float32Array(C*T*4*h),v=new Ns(A,C,T,h);v.type=Ei,v.needsUpdate=!0;const M=x*4;for(let R=0;R<h;R++){const H=f[R],q=S[R],B=y[R],U=C*T*4*R;for(let V=0;V<H.count;V++){const I=V*M;_===!0&&(r.fromBufferAttribute(H,V),A[U+I+0]=r.x,A[U+I+1]=r.y,A[U+I+2]=r.z,A[U+I+3]=0),g===!0&&(r.fromBufferAttribute(q,V),A[U+I+4]=r.x,A[U+I+5]=r.y,A[U+I+6]=r.z,A[U+I+7]=0),m===!0&&(r.fromBufferAttribute(B,V),A[U+I+8]=r.x,A[U+I+9]=r.y,A[U+I+10]=r.z,A[U+I+11]=B.itemSize===4?r.w:1)}}d={count:h,texture:v,size:new Je(C,T)},i.set(l,d),l.addEventListener("dispose",X)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(e,"morphTexture",o.morphTexture,n);else{let _=0;for(let m=0;m<a.length;m++)_+=a[m];const g=l.morphTargetsRelative?1:1-_;c.getUniforms().setValue(e,"morphTargetBaseInfluence",g),c.getUniforms().setValue(e,"morphTargetInfluences",a)}c.getUniforms().setValue(e,"morphTargetsTexture",d.texture,n),c.getUniforms().setValue(e,"morphTargetsTextureSize",d.size)}return{update:s}}function Wc(e,t,n,i,r){let s=new WeakMap;function o(a){const u=r.render.frame,h=a.geometry,d=t.get(a,h);if(s.get(d)!==u&&(t.update(d),s.set(d,u)),a.isInstancedMesh&&(a.hasEventListener("dispose",c)===!1&&a.addEventListener("dispose",c),s.get(a)!==u&&(n.update(a.instanceMatrix,e.ARRAY_BUFFER),a.instanceColor!==null&&n.update(a.instanceColor,e.ARRAY_BUFFER),s.set(a,u))),a.isSkinnedMesh){const p=a.skeleton;s.get(p)!==u&&(p.update(),s.set(p,u))}return d}function l(){s=new WeakMap}function c(a){const u=a.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),n.remove(u.instanceMatrix),u.instanceColor!==null&&n.remove(u.instanceColor)}return{update:o,dispose:l}}var Xc={1:"LINEAR_TONE_MAPPING",2:"REINHARD_TONE_MAPPING",3:"CINEON_TONE_MAPPING",4:"ACES_FILMIC_TONE_MAPPING",6:"AGX_TONE_MAPPING",7:"NEUTRAL_TONE_MAPPING",5:"CUSTOM_TONE_MAPPING"};function qc(e,t,n,i,r){const s=new kt(t,n,{type:e,depthBuffer:i,stencilBuffer:r,depthTexture:i?new Wn(t,n):void 0}),o=new kt(t,n,{type:yn,depthBuffer:!1,stencilBuffer:!1}),l=new cn;l.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Rt([0,2,0,0,2,0],2));const c=new Ql({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),a=new Vt(l,c),u=new oa(-1,1,1,-1,0,1);let h=null,d=null,p=!1,_,g=null,m=[],f=!1;this.setSize=function(S,y){s.setSize(S,y),o.setSize(S,y);for(let x=0;x<m.length;x++){const C=m[x];C.setSize&&C.setSize(S,y)}},this.setEffects=function(S){m=S,f=m.length>0&&m[0].isRenderPass===!0;const y=s.width,x=s.height;for(let C=0;C<m.length;C++){const T=m[C];T.setSize&&T.setSize(y,x)}},this.begin=function(S,y){if(p||S.toneMapping===0&&m.length===0)return!1;if(g=y,y!==null){const x=y.width,C=y.height;(s.width!==x||s.height!==C)&&this.setSize(x,C)}return f===!1&&S.setRenderTarget(s),_=S.toneMapping,S.toneMapping=0,!0},this.hasRenderPass=function(){return f},this.end=function(S,y){S.toneMapping=_,p=!0;let x=s,C=o;for(let T=0;T<m.length;T++){const A=m[T];if(A.enabled!==!1&&(A.render(S,C,x,y),A.needsSwap!==!1)){const v=x;x=C,C=v}}if(h!==S.outputColorSpace||d!==S.toneMapping){h=S.outputColorSpace,d=S.toneMapping,c.defines={},Ge.getTransfer(h)==="srgb"&&(c.defines.SRGB_TRANSFER="");const T=Xc[d];T&&(c.defines[T]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=x.texture,S.setRenderTarget(g),S.render(a,u),g=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){s.depthTexture&&s.depthTexture.dispose(),s.dispose(),o.dispose(),l.dispose(),c.dispose()}}var _a=new Ct,Qr=new Wn(1,1),ya=new Ns,xa=new wl,Sa=new Js,ba=[],Ma=[],Ea=new Float32Array(16),Ta=new Float32Array(9),Aa=new Float32Array(4);function Kn(e,t,n){const i=e[0];if(i<=0||i>0)return e;const r=t*n;let s=ba[r];if(s===void 0&&(s=new Float32Array(r),ba[r]=s),t!==0){i.toArray(s,0);for(let o=1,l=0;o!==t;++o)l+=n,e[o].toArray(s,l)}return s}function ut(e,t){if(e.length!==t.length)return!1;for(let n=0,i=e.length;n<i;n++)if(e[n]!==t[n])return!1;return!0}function ht(e,t){for(let n=0,i=t.length;n<i;n++)e[n]=t[n]}function er(e,t){let n=Ma[t];n===void 0&&(n=new Int32Array(t),Ma[t]=n);for(let i=0;i!==t;++i)n[i]=e.allocateTextureUnit();return n}function Yc(e,t){const n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function jc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ut(n,t))return;e.uniform2fv(this.addr,t),ht(n,t)}}function Zc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ut(n,t))return;e.uniform3fv(this.addr,t),ht(n,t)}}function Kc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ut(n,t))return;e.uniform4fv(this.addr,t),ht(n,t)}}function Jc(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(ut(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ht(n,t)}else{if(ut(n,i))return;Aa.set(i),e.uniformMatrix2fv(this.addr,!1,Aa),ht(n,i)}}function Qc(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(ut(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ht(n,t)}else{if(ut(n,i))return;Ta.set(i),e.uniformMatrix3fv(this.addr,!1,Ta),ht(n,i)}}function $c(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(ut(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ht(n,t)}else{if(ut(n,i))return;Ea.set(i),e.uniformMatrix4fv(this.addr,!1,Ea),ht(n,i)}}function ed(e,t){const n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function td(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ut(n,t))return;e.uniform2iv(this.addr,t),ht(n,t)}}function nd(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ut(n,t))return;e.uniform3iv(this.addr,t),ht(n,t)}}function id(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ut(n,t))return;e.uniform4iv(this.addr,t),ht(n,t)}}function rd(e,t){const n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function sd(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ut(n,t))return;e.uniform2uiv(this.addr,t),ht(n,t)}}function ad(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ut(n,t))return;e.uniform3uiv(this.addr,t),ht(n,t)}}function od(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ut(n,t))return;e.uniform4uiv(this.addr,t),ht(n,t)}}function ld(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let s;this.type===e.SAMPLER_2D_SHADOW?(Qr.compareFunction=n.isReversedDepthBuffer()?518:515,s=Qr):s=_a,n.setTexture2D(t||s,r)}function cd(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTexture3D(t||xa,r)}function dd(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTextureCube(t||Sa,r)}function ud(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTexture2DArray(t||ya,r)}function hd(e){switch(e){case 5126:return Yc;case 35664:return jc;case 35665:return Zc;case 35666:return Kc;case 35674:return Jc;case 35675:return Qc;case 35676:return $c;case 5124:case 35670:return ed;case 35667:case 35671:return td;case 35668:case 35672:return nd;case 35669:case 35673:return id;case 5125:return rd;case 36294:return sd;case 36295:return ad;case 36296:return od;case 35678:case 36198:case 36298:case 36306:case 35682:return ld;case 35679:case 36299:case 36307:return cd;case 35680:case 36300:case 36308:case 36293:return dd;case 36289:case 36303:case 36311:case 36292:return ud}}function fd(e,t){e.uniform1fv(this.addr,t)}function pd(e,t){const n=Kn(t,this.size,2);e.uniform2fv(this.addr,n)}function md(e,t){const n=Kn(t,this.size,3);e.uniform3fv(this.addr,n)}function gd(e,t){const n=Kn(t,this.size,4);e.uniform4fv(this.addr,n)}function vd(e,t){const n=Kn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function _d(e,t){const n=Kn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function yd(e,t){const n=Kn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function xd(e,t){e.uniform1iv(this.addr,t)}function Sd(e,t){e.uniform2iv(this.addr,t)}function bd(e,t){e.uniform3iv(this.addr,t)}function Md(e,t){e.uniform4iv(this.addr,t)}function Ed(e,t){e.uniform1uiv(this.addr,t)}function Td(e,t){e.uniform2uiv(this.addr,t)}function Ad(e,t){e.uniform3uiv(this.addr,t)}function wd(e,t){e.uniform4uiv(this.addr,t)}function Cd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);ut(i,s)||(e.uniform1iv(this.addr,s),ht(i,s));let o;this.type===e.SAMPLER_2D_SHADOW?o=Qr:o=_a;for(let l=0;l!==r;++l)n.setTexture2D(t[l]||o,s[l])}function Rd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);ut(i,s)||(e.uniform1iv(this.addr,s),ht(i,s));for(let o=0;o!==r;++o)n.setTexture3D(t[o]||xa,s[o])}function Pd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);ut(i,s)||(e.uniform1iv(this.addr,s),ht(i,s));for(let o=0;o!==r;++o)n.setTextureCube(t[o]||Sa,s[o])}function Id(e,t,n){const i=this.cache,r=t.length,s=er(n,r);ut(i,s)||(e.uniform1iv(this.addr,s),ht(i,s));for(let o=0;o!==r;++o)n.setTexture2DArray(t[o]||ya,s[o])}function Ld(e){switch(e){case 5126:return fd;case 35664:return pd;case 35665:return md;case 35666:return gd;case 35674:return vd;case 35675:return _d;case 35676:return yd;case 5124:case 35670:return xd;case 35667:case 35671:return Sd;case 35668:case 35672:return bd;case 35669:case 35673:return Md;case 5125:return Ed;case 36294:return Td;case 36295:return Ad;case 36296:return wd;case 35678:case 36198:case 36298:case 36306:case 35682:return Cd;case 35679:case 36299:case 36307:return Rd;case 35680:case 36300:case 36308:case 36293:return Pd;case 36289:case 36303:case 36311:case 36292:return Id}}var Dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=hd(t.type)}},Nd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ld(t.type)}},Ud=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,s=i.length;r!==s;++r){const o=i[r];o.setValue(e,t[o.id],n)}}},$r=/(\w+)(\])?(\[|\.)?/g;function wa(e,t){e.seq.push(t),e.map[t.id]=t}function Od(e,t,n){const i=e.name,r=i.length;for($r.lastIndex=0;;){const s=$r.exec(i),o=$r.lastIndex;let l=s[1];const c=s[2]==="]",a=s[3];if(c&&(l=l|0),a===void 0||a==="["&&o+2===r){wa(n,a===void 0?new Dd(l,e,t):new Nd(l,e,t));break}else{let u=n.map[l];u===void 0&&(u=new Ud(l),wa(n,u)),n=u}}}var tr=class{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const o=e.getActiveUniform(t,s);Od(o,e.getUniformLocation(t,o.name),this)}const i=[],r=[];for(const s of this.seq)s.type===e.SAMPLER_2D_SHADOW||s.type===e.SAMPLER_CUBE_SHADOW||s.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(s):r.push(s);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,s=t.length;r!==s;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const s=e[i];s.id in t&&n.push(s)}return n}};function Ca(e,t,n){const i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),i}var Fd=37297,Bd=0;function zd(e,t){const n=e.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,n.length);for(let o=r;o<s;o++){const l=o+1;i.push(`${l===t?">":" "} ${l}: ${n[o]}`)}return i.join(`
`)}var Ra=new Oe;function kd(e){Ge._getMatrix(Ra,Ge.workingColorSpace,e);const t=`mat3( ${Ra.elements.map(n=>n.toFixed(4))} )`;switch(Ge.getTransfer(e)){case wi:return[t,"LinearTransferOETF"];case Ci:return[t,"sRGBTransferOETF"];default:return we("WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function Pa(e,t,n){const i=e.getShaderParameter(t,e.COMPILE_STATUS),r=(e.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const o=parseInt(s[1]);return n.toUpperCase()+`

`+r+`

`+zd(e.getShaderSource(t),o)}else return r}function Hd(e,t){const n=kd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,"}"].join(`
`)}var Vd={1:"Linear",2:"Reinhard",3:"Cineon",4:"ACESFilmic",6:"AgX",7:"Neutral",5:"Custom"};function Gd(e,t){const n=Vd[t];return n===void 0?(we("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var nr=new k;function Wd(){return Ge.getLuminanceCoefficients(nr),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${nr.x.toFixed(4)}, ${nr.y.toFixed(4)}, ${nr.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xd(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xi).join(`
`)}function qd(e){const t=[];for(const n in e){const i=e[n];i!==!1&&t.push("#define "+n+" "+i)}return t.join(`
`)}function Yd(e,t){const n={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=e.getActiveAttrib(t,r),o=s.name;let l=1;s.type===e.FLOAT_MAT2&&(l=2),s.type===e.FLOAT_MAT3&&(l=3),s.type===e.FLOAT_MAT4&&(l=4),n[o]={type:s.type,location:e.getAttribLocation(t,o),locationSize:l}}return n}function xi(e){return e!==""}function Ia(e,t){const n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function La(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var jd=/^[ \t]*#include +<([\w\d./]+)>/gm;function es(e){return e.replace(jd,Kd)}var Zd=new Map;function Kd(e,t){let n=Fe[t];if(n===void 0){const i=Zd.get(t);if(i!==void 0)n=Fe[i],we('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return es(n)}var Jd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Da(e){return e.replace(Jd,Qd)}function Qd(e,t,n,i){let r="";for(let s=parseInt(t);s<parseInt(n);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Na(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?t+=`
#define HIGH_PRECISION`:e.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var $d={1:"SHADOWMAP_TYPE_PCF",3:"SHADOWMAP_TYPE_VSM"};function eu(e){return $d[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var tu={301:"ENVMAP_TYPE_CUBE",302:"ENVMAP_TYPE_CUBE",306:"ENVMAP_TYPE_CUBE_UV"};function nu(e){return e.envMap===!1?"ENVMAP_TYPE_CUBE":tu[e.envMapMode]||"ENVMAP_TYPE_CUBE"}var iu={302:"ENVMAP_MODE_REFRACTION"};function ru(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":iu[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}var su={0:"ENVMAP_BLENDING_MULTIPLY",1:"ENVMAP_BLENDING_MIX",2:"ENVMAP_BLENDING_ADD"};function au(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":su[e.combine]||"ENVMAP_BLENDING_NONE"}function ou(e){const t=e.envMapCubeUVHeight;if(t===null)return null;const n=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,n),112)),texelHeight:i,maxMip:n}}function lu(e,t,n,i){const r=e.getContext(),s=n.defines;let o=n.vertexShader,l=n.fragmentShader;const c=eu(n),a=nu(n),u=ru(n),h=au(n),d=ou(n),p=Xd(n),_=qd(s),g=r.createProgram();let m,f,S=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(m=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,_].filter(xi).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,_].filter(xi).join(`
`),f.length>0&&(f+=`
`)):(m=[Na(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,_,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+u:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xi).join(`
`),f=[Na(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,_,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+a:"",n.envMap?"#define "+u:"",n.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==0?"#define TONE_MAPPING":"",n.toneMapping!==0?Fe.tonemapping_pars_fragment:"",n.toneMapping!==0?Gd("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Fe.colorspace_pars_fragment,Hd("linearToOutputTexel",n.outputColorSpace),Wd(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(xi).join(`
`)),o=es(o),o=Ia(o,n),o=La(o,n),l=es(l),l=Ia(l,n),l=La(l,n),o=Da(o),l=Da(l),n.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",n.glslVersion==="300 es"?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion==="300 es"?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const y=S+m+o,x=S+f+l,C=Ca(r,r.VERTEX_SHADER,y),T=Ca(r,r.FRAGMENT_SHADER,x);r.attachShader(g,C),r.attachShader(g,T),n.index0AttributeName!==void 0?r.bindAttribLocation(g,0,n.index0AttributeName):n.morphTargets===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function A(R){if(e.debug.checkShaderErrors){const H=r.getProgramInfoLog(g)||"",q=r.getShaderInfoLog(C)||"",B=r.getShaderInfoLog(T)||"",U=H.trim(),V=q.trim(),I=B.trim();let Y=!0,$=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(Y=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(r,g,C,T);else{const ne=Pa(r,C,"vertex"),pe=Pa(r,T,"fragment");Pe("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+U+`
`+ne+`
`+pe)}else U!==""?we("WebGLProgram: Program Info Log:",U):(V===""||I==="")&&($=!1);$&&(R.diagnostics={runnable:Y,programLog:U,vertexShader:{log:V,prefix:m},fragmentShader:{log:I,prefix:f}})}r.deleteShader(C),r.deleteShader(T),v=new tr(r,g),M=Yd(r,g)}let v;this.getUniforms=function(){return v===void 0&&A(this),v};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let X=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return X===!1&&(X=r.getProgramParameter(g,Fd)),X},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Bd++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=C,this.fragmentShader=T,this}var cu=0,du=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),s=this._getShaderCacheForMaterial(e);return s.has(i)===!1&&(s.add(i),i.usedTimes++),s.has(r)===!1&&(s.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new uu(e),t.set(e,n)),n}},uu=class{constructor(e){this.id=cu++,this.code=e,this.usedTimes=0}};function hu(e){return e===1030||e===37490||e===36285}function fu(e,t,n,i,r,s){const o=new Fs,l=new du,c=new Set,a=[],u=new Map,h=i.logarithmicDepthBuffer;let d=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(v){return c.add(v),v===0?"uv":`uv${v}`}function g(v,M,X,R,H,q){const B=R.fog,U=H.geometry,V=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?R.environment:null,I=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,Y=t.get(v.envMap||V,I),$=Y&&Y.mapping===306?Y.image.height:null,ne=p[v.type];v.precision!==null&&(d=i.getMaxPrecision(v.precision),d!==v.precision&&we("WebGLProgram.getParameters:",v.precision,"not supported, using",d,"instead."));const pe=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,me=pe!==void 0?pe.length:0;let K=0;U.morphAttributes.position!==void 0&&(K=1),U.morphAttributes.normal!==void 0&&(K=2),U.morphAttributes.color!==void 0&&(K=3);let ve,W,ee,ge;if(ne){const Le=qt[ne];ve=Le.vertexShader,W=Le.fragmentShader}else ve=v.vertexShader,W=v.fragmentShader,l.update(v),ee=l.getVertexShaderID(v),ge=l.getFragmentShaderID(v);const ce=e.getRenderTarget(),Ee=e.state.buffers.depth.getReversed(),Ie=H.isInstancedMesh===!0,Ce=H.isBatchedMesh===!0,Be=!!v.map,Ne=!!v.matcap,tt=!!Y,at=!!v.aoMap,wt=!!v.lightMap,vt=!!v.bumpMap,dt=!!v.normalMap,L=!!v.displacementMap,bt=!!v.emissiveMap,We=!!v.metalnessMap,qe=!!v.roughnessMap,he=v.anisotropy>0,nt=v.clearcoat>0,Te=v.dispersion>0,w=v.iridescence>0,b=v.sheen>0,O=v.transmission>0,Z=he&&!!v.anisotropyMap,Q=nt&&!!v.clearcoatMap,re=nt&&!!v.clearcoatNormalMap,de=nt&&!!v.clearcoatRoughnessMap,D=w&&!!v.iridescenceMap,ae=w&&!!v.iridescenceThicknessMap,ue=b&&!!v.sheenColorMap,_e=b&&!!v.sheenRoughnessMap,J=!!v.specularMap,Re=!!v.specularColorMap,Ue=!!v.specularIntensityMap,Xe=O&&!!v.transmissionMap,ze=O&&!!v.thicknessMap,P=!!v.gradientMap,j=!!v.alphaMap,ie=v.alphaTest>0,oe=!!v.alphaHash,be=!!v.extensions;let te=0;v.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(te=e.toneMapping);const Me={shaderID:ne,shaderType:v.type,shaderName:v.name,vertexShader:ve,fragmentShader:W,defines:v.defines,customVertexShaderID:ee,customFragmentShaderID:ge,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:d,batching:Ce,batchingColor:Ce&&H._colorsTexture!==null,instancing:Ie,instancingColor:Ie&&H.instanceColor!==null,instancingMorph:Ie&&H.morphTexture!==null,outputColorSpace:ce===null?e.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:Ge.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Be,matcap:Ne,envMap:tt,envMapMode:tt&&Y.mapping,envMapCubeUVHeight:$,aoMap:at,lightMap:wt,bumpMap:vt,normalMap:dt,displacementMap:L,emissiveMap:bt,normalMapObjectSpace:dt&&v.normalMapType===1,normalMapTangentSpace:dt&&v.normalMapType===0,packedNormalMap:dt&&v.normalMapType===0&&hu(v.normalMap.format),metalnessMap:We,roughnessMap:qe,anisotropy:he,anisotropyMap:Z,clearcoat:nt,clearcoatMap:Q,clearcoatNormalMap:re,clearcoatRoughnessMap:de,dispersion:Te,iridescence:w,iridescenceMap:D,iridescenceThicknessMap:ae,sheen:b,sheenColorMap:ue,sheenRoughnessMap:_e,specularMap:J,specularColorMap:Re,specularIntensityMap:Ue,transmission:O,transmissionMap:Xe,thicknessMap:ze,gradientMap:P,opaque:v.transparent===!1&&v.blending===1&&v.alphaToCoverage===!1,alphaMap:j,alphaTest:ie,alphaHash:oe,combine:v.combine,mapUv:Be&&_(v.map.channel),aoMapUv:at&&_(v.aoMap.channel),lightMapUv:wt&&_(v.lightMap.channel),bumpMapUv:vt&&_(v.bumpMap.channel),normalMapUv:dt&&_(v.normalMap.channel),displacementMapUv:L&&_(v.displacementMap.channel),emissiveMapUv:bt&&_(v.emissiveMap.channel),metalnessMapUv:We&&_(v.metalnessMap.channel),roughnessMapUv:qe&&_(v.roughnessMap.channel),anisotropyMapUv:Z&&_(v.anisotropyMap.channel),clearcoatMapUv:Q&&_(v.clearcoatMap.channel),clearcoatNormalMapUv:re&&_(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:de&&_(v.clearcoatRoughnessMap.channel),iridescenceMapUv:D&&_(v.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&_(v.iridescenceThicknessMap.channel),sheenColorMapUv:ue&&_(v.sheenColorMap.channel),sheenRoughnessMapUv:_e&&_(v.sheenRoughnessMap.channel),specularMapUv:J&&_(v.specularMap.channel),specularColorMapUv:Re&&_(v.specularColorMap.channel),specularIntensityMapUv:Ue&&_(v.specularIntensityMap.channel),transmissionMapUv:Xe&&_(v.transmissionMap.channel),thicknessMapUv:ze&&_(v.thicknessMap.channel),alphaMapUv:j&&_(v.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(dt||he),vertexNormals:!!U.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!U.attributes.uv&&(Be||j),fog:!!B,useFog:v.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||U.attributes.normal===void 0&&dt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Ee,skinning:H.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:K,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:q.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:v.dithering,shadowMapEnabled:e.shadowMap.enabled&&X.length>0,shadowMapType:e.shadowMap.type,toneMapping:te,decodeVideoTexture:Be&&v.map.isVideoTexture===!0&&Ge.getTransfer(v.map.colorSpace)==="srgb",decodeVideoTextureEmissive:bt&&v.emissiveMap.isVideoTexture===!0&&Ge.getTransfer(v.emissiveMap.colorSpace)==="srgb",premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===2,flipSided:v.side===1,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:be&&v.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(be&&v.extensions.multiDraw===!0||Ce)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Me.vertexUv1s=c.has(1),Me.vertexUv2s=c.has(2),Me.vertexUv3s=c.has(3),c.clear(),Me}function m(v){const M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(const X in v.defines)M.push(X),M.push(v.defines[X]);return v.isRawShaderMaterial===!1&&(f(M,v),S(M,v),M.push(e.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function f(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapCubeUVHeight),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.morphAttributeCount),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function S(v,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),v.push(o.mask)}function y(v){const M=p[v.type];let X;if(M){const R=qt[M];X=Zl.clone(R.uniforms)}else X=v.uniforms;return X}function x(v,M){let X=u.get(M);return X!==void 0?++X.usedTimes:(X=new lu(e,M,v,r),a.push(X),u.set(M,X)),X}function C(v){if(--v.usedTimes===0){const M=a.indexOf(v);a[M]=a[a.length-1],a.pop(),u.delete(v.cacheKey),v.destroy()}}function T(v){l.remove(v)}function A(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:y,acquireProgram:x,releaseProgram:C,releaseShaderCache:T,programs:a,dispose:A}}function pu(){let e=new WeakMap;function t(o){return e.has(o)}function n(o){let l=e.get(o);return l===void 0&&(l={},e.set(o,l)),l}function i(o){e.delete(o)}function r(o,l,c){e.get(o)[l]=c}function s(){e=new WeakMap}return{has:t,get:n,remove:i,update:r,dispose:s}}function mu(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.material.id!==t.material.id?e.material.id-t.material.id:e.materialVariant!==t.materialVariant?e.materialVariant-t.materialVariant:e.z!==t.z?e.z-t.z:e.id-t.id}function Ua(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.z!==t.z?t.z-e.z:e.id-t.id}function Oa(){const e=[];let t=0;const n=[],i=[],r=[];function s(){t=0,n.length=0,i.length=0,r.length=0}function o(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function l(d,p,_,g,m,f){let S=e[t];return S===void 0?(S={id:d.id,object:d,geometry:p,material:_,materialVariant:o(d),groupOrder:g,renderOrder:d.renderOrder,z:m,group:f},e[t]=S):(S.id=d.id,S.object=d,S.geometry=p,S.material=_,S.materialVariant=o(d),S.groupOrder=g,S.renderOrder=d.renderOrder,S.z=m,S.group=f),t++,S}function c(d,p,_,g,m,f){const S=l(d,p,_,g,m,f);_.transmission>0?i.push(S):_.transparent===!0?r.push(S):n.push(S)}function a(d,p,_,g,m,f){const S=l(d,p,_,g,m,f);_.transmission>0?i.unshift(S):_.transparent===!0?r.unshift(S):n.unshift(S)}function u(d,p){n.length>1&&n.sort(d||mu),i.length>1&&i.sort(p||Ua),r.length>1&&r.sort(p||Ua)}function h(){for(let d=t,p=e.length;d<p;d++){const _=e[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:r,init:s,push:c,unshift:a,finish:h,sort:u}}function gu(){let e=new WeakMap;function t(i,r){const s=e.get(i);let o;return s===void 0?(o=new Oa,e.set(i,[o])):r>=s.length?(o=new Oa,s.push(o)):o=s[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}function vu(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={direction:new k,color:new Ze};break;case"SpotLight":n={position:new k,direction:new k,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new k,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":n={direction:new k,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":n={color:new Ze,position:new k,halfWidth:new k,halfHeight:new k};break}return e[t.id]=n,n}}}function _u(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[t.id]=n,n}}}var yu=0;function xu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function Su(e){const t=new vu,n=_u(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let a=0;a<9;a++)i.probe.push(new k);const r=new k,s=new ft,o=new ft;function l(a){let u=0,h=0,d=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let p=0,_=0,g=0,m=0,f=0,S=0,y=0,x=0,C=0,T=0,A=0;a.sort(xu);for(let M=0,X=a.length;M<X;M++){const R=a[M],H=R.color,q=R.intensity,B=R.distance;let U=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===1030?U=R.shadow.map.texture:U=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)u+=H.r*q,h+=H.g*q,d+=H.b*q;else if(R.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(R.sh.coefficients[V],q);A++}else if(R.isDirectionalLight){const V=t.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const I=R.shadow,Y=n.get(R);Y.shadowIntensity=I.intensity,Y.shadowBias=I.bias,Y.shadowNormalBias=I.normalBias,Y.shadowRadius=I.radius,Y.shadowMapSize=I.mapSize,i.directionalShadow[p]=Y,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=R.shadow.matrix,S++}i.directional[p]=V,p++}else if(R.isSpotLight){const V=t.get(R);V.position.setFromMatrixPosition(R.matrixWorld),V.color.copy(H).multiplyScalar(q),V.distance=B,V.coneCos=Math.cos(R.angle),V.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),V.decay=R.decay,i.spot[g]=V;const I=R.shadow;if(R.map&&(i.spotLightMap[C]=R.map,C++,I.updateMatrices(R),R.castShadow&&T++),i.spotLightMatrix[g]=I.matrix,R.castShadow){const Y=n.get(R);Y.shadowIntensity=I.intensity,Y.shadowBias=I.bias,Y.shadowNormalBias=I.normalBias,Y.shadowRadius=I.radius,Y.shadowMapSize=I.mapSize,i.spotShadow[g]=Y,i.spotShadowMap[g]=U,x++}g++}else if(R.isRectAreaLight){const V=t.get(R);V.color.copy(H).multiplyScalar(q),V.halfWidth.set(R.width*.5,0,0),V.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=V,m++}else if(R.isPointLight){const V=t.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),V.distance=R.distance,V.decay=R.decay,R.castShadow){const I=R.shadow,Y=n.get(R);Y.shadowIntensity=I.intensity,Y.shadowBias=I.bias,Y.shadowNormalBias=I.normalBias,Y.shadowRadius=I.radius,Y.shadowMapSize=I.mapSize,Y.shadowCameraNear=I.camera.near,Y.shadowCameraFar=I.camera.far,i.pointShadow[_]=Y,i.pointShadowMap[_]=U,i.pointShadowMatrix[_]=R.shadow.matrix,y++}i.point[_]=V,_++}else if(R.isHemisphereLight){const V=t.get(R);V.skyColor.copy(R.color).multiplyScalar(q),V.groundColor.copy(R.groundColor).multiplyScalar(q),i.hemi[f]=V,f++}}m>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=le.LTC_FLOAT_1,i.rectAreaLTC2=le.LTC_FLOAT_2):(i.rectAreaLTC1=le.LTC_HALF_1,i.rectAreaLTC2=le.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const v=i.hash;(v.directionalLength!==p||v.pointLength!==_||v.spotLength!==g||v.rectAreaLength!==m||v.hemiLength!==f||v.numDirectionalShadows!==S||v.numPointShadows!==y||v.numSpotShadows!==x||v.numSpotMaps!==C||v.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=g,i.rectArea.length=m,i.point.length=_,i.hemi.length=f,i.directionalShadow.length=S,i.directionalShadowMap.length=S,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=S,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=x+C-T,i.spotLightMap.length=C,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=A,v.directionalLength=p,v.pointLength=_,v.spotLength=g,v.rectAreaLength=m,v.hemiLength=f,v.numDirectionalShadows=S,v.numPointShadows=y,v.numSpotShadows=x,v.numSpotMaps=C,v.numLightProbes=A,i.version=yu++)}function c(a,u){let h=0,d=0,p=0,_=0,g=0;const m=u.matrixWorldInverse;for(let f=0,S=a.length;f<S;f++){const y=a[f];if(y.isDirectionalLight){const x=i.directional[h];x.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(r),x.direction.transformDirection(m),h++}else if(y.isSpotLight){const x=i.spot[p];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(r),x.direction.transformDirection(m),p++}else if(y.isRectAreaLight){const x=i.rectArea[_];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),o.identity(),s.copy(y.matrixWorld),s.premultiply(m),o.extractRotation(s),x.halfWidth.set(y.width*.5,0,0),x.halfHeight.set(0,y.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),_++}else if(y.isPointLight){const x=i.point[d];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){const x=i.hemi[g];x.direction.setFromMatrixPosition(y.matrixWorld),x.direction.transformDirection(m),g++}}}return{setup:l,setupView:c,state:i}}function Fa(e){const t=new Su(e),n=[],i=[],r=[];function s(d){h.camera=d,n.length=0,i.length=0,r.length=0}function o(d){n.push(d)}function l(d){i.push(d)}function c(d){r.push(d)}function a(){t.setup(n)}function u(d){t.setupView(n,d)}const h={lightsArray:n,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:a,setupLightsView:u,pushLight:o,pushShadow:l,pushLightProbeGrid:c}}function bu(e){let t=new WeakMap;function n(r,s=0){const o=t.get(r);let l;return o===void 0?(l=new Fa(e),t.set(r,[l])):s>=o.length?(l=new Fa(e),o.push(l)):l=o[s],l}function i(){t=new WeakMap}return{get:n,dispose:i}}var Mu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Eu=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Tu=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],Au=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],Ba=new ft,Si=new k,ts=new k;function wu(e,t,n){let i=new Ks;const r=new Je,s=new Je,o=new lt,l=new $l,c=new ec,a={},u=n.maxTextureSize,h={0:1,1:0,2:2},d=new Gt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:Mu,fragmentShader:Eu}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const _=new cn;_.setAttribute("position",new Ht(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Vt(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let f=this.type;this.render=function(T,A,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===2&&(we("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=1);const M=e.getRenderTarget(),X=e.getActiveCubeFace(),R=e.getActiveMipmapLevel(),H=e.state;H.setBlending(0),H.buffers.depth.getReversed()===!0?H.buffers.color.setClear(0,0,0,0):H.buffers.color.setClear(1,1,1,1),H.buffers.depth.setTest(!0),H.setScissorTest(!1);const q=f!==this.type;q&&A.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(U=>U.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,U=T.length;B<U;B++){const V=T[B],I=V.shadow;if(I===void 0){we("WebGLShadowMap:",V,"has no shadow.");continue}if(I.autoUpdate===!1&&I.needsUpdate===!1)continue;r.copy(I.mapSize);const Y=I.getFrameExtents();r.multiply(Y),s.copy(I.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/Y.x),r.x=s.x*Y.x,I.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/Y.y),r.y=s.y*Y.y,I.mapSize.y=s.y));const $=e.state.buffers.depth.getReversed();if(I.camera._reversedDepth=$,I.map===null||q===!0){if(I.map!==null&&(I.map.depthTexture!==null&&(I.map.depthTexture.dispose(),I.map.depthTexture=null),I.map.dispose()),this.type===3){if(V.isPointLight){we("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}I.map=new kt(r.x,r.y,{format:Ti,type:yn,minFilter:Et,magFilter:Et,generateMipmaps:!1}),I.map.texture.name=V.name+".shadowMap",I.map.depthTexture=new Wn(r.x,r.y,Ei),I.map.depthTexture.name=V.name+".shadowMapDepth",I.map.depthTexture.format=ri,I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=yt,I.map.depthTexture.magFilter=yt}else V.isPointLight?(I.map=new va(r.x),I.map.depthTexture=new ql(r.x,_n)):(I.map=new kt(r.x,r.y),I.map.depthTexture=new Wn(r.x,r.y,_n)),I.map.depthTexture.name=V.name+".shadowMap",I.map.depthTexture.format=ri,this.type===1?(I.map.depthTexture.compareFunction=$?518:515,I.map.depthTexture.minFilter=Et,I.map.depthTexture.magFilter=Et):(I.map.depthTexture.compareFunction=null,I.map.depthTexture.minFilter=yt,I.map.depthTexture.magFilter=yt);I.camera.updateProjectionMatrix()}const ne=I.map.isWebGLCubeRenderTarget?6:1;for(let pe=0;pe<ne;pe++){if(I.map.isWebGLCubeRenderTarget)e.setRenderTarget(I.map,pe),e.clear();else{pe===0&&(e.setRenderTarget(I.map),e.clear());const me=I.getViewport(pe);o.set(s.x*me.x,s.y*me.y,s.x*me.z,s.y*me.w),H.viewport(o)}if(V.isPointLight){const me=I.camera,K=I.matrix,ve=V.distance||me.far;ve!==me.far&&(me.far=ve,me.updateProjectionMatrix()),Si.setFromMatrixPosition(V.matrixWorld),me.position.copy(Si),ts.copy(me.position),ts.add(Tu[pe]),me.up.copy(Au[pe]),me.lookAt(ts),me.updateMatrixWorld(),K.makeTranslation(-Si.x,-Si.y,-Si.z),Ba.multiplyMatrices(me.projectionMatrix,me.matrixWorldInverse),I._frustum.setFromProjectionMatrix(Ba,me.coordinateSystem,me.reversedDepth)}else I.updateMatrices(V);i=I.getFrustum(),x(A,v,I.camera,V,this.type)}I.isPointLightShadow!==!0&&this.type===3&&S(I,v),I.needsUpdate=!1}f=this.type,m.needsUpdate=!1,e.setRenderTarget(M,X,R)};function S(T,A){const v=t.update(g);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new kt(r.x,r.y,{format:Ti,type:yn})),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,e.setRenderTarget(T.mapPass),e.clear(),e.renderBufferDirect(A,null,v,d,g,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,e.setRenderTarget(T.map),e.clear(),e.renderBufferDirect(A,null,v,p,g,null)}function y(T,A,v,M){let X=null;const R=v.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(R!==void 0)X=R;else if(X=v.isPointLight===!0?c:l,e.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){const H=X.uuid,q=A.uuid;let B=a[H];B===void 0&&(B={},a[H]=B);let U=B[q];U===void 0&&(U=X.clone(),B[q]=U,A.addEventListener("dispose",C)),X=U}if(X.visible=A.visible,X.wireframe=A.wireframe,M===3?X.side=A.shadowSide!==null?A.shadowSide:A.side:X.side=A.shadowSide!==null?A.shadowSide:h[A.side],X.alphaMap=A.alphaMap,X.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,X.map=A.map,X.clipShadows=A.clipShadows,X.clippingPlanes=A.clippingPlanes,X.clipIntersection=A.clipIntersection,X.displacementMap=A.displacementMap,X.displacementScale=A.displacementScale,X.displacementBias=A.displacementBias,X.wireframeLinewidth=A.wireframeLinewidth,X.linewidth=A.linewidth,v.isPointLight===!0&&X.isMeshDistanceMaterial===!0){const H=e.properties.get(X);H.light=v}return X}function x(T,A,v,M,X){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&X===3)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,T.matrixWorld);const H=t.update(T),q=T.material;if(Array.isArray(q)){const B=H.groups;for(let U=0,V=B.length;U<V;U++){const I=B[U],Y=q[I.materialIndex];if(Y&&Y.visible){const $=y(T,Y,M,X);T.onBeforeShadow(e,T,A,v,H,$,I),e.renderBufferDirect(v,null,H,$,T,I),T.onAfterShadow(e,T,A,v,H,$,I)}}}else if(q.visible){const B=y(T,q,M,X);T.onBeforeShadow(e,T,A,v,H,B,null),e.renderBufferDirect(v,null,H,B,T,null),T.onAfterShadow(e,T,A,v,H,B,null)}}const R=T.children;for(let H=0,q=R.length;H<q;H++)x(R[H],A,v,M,X)}function C(T){T.target.removeEventListener("dispose",C);for(const A in a){const v=a[A],M=T.target.uuid;M in v&&(v[M].dispose(),delete v[M])}}}function Cu(e,t){function n(){let P=!1;const j=new lt;let ie=null;const oe=new lt(0,0,0,0);return{setMask:function(be){ie!==be&&!P&&(e.colorMask(be,be,be,be),ie=be)},setLocked:function(be){P=be},setClear:function(be,te,Me,Le,Mt){Mt===!0&&(be*=Le,te*=Le,Me*=Le),j.set(be,te,Me,Le),oe.equals(j)===!1&&(e.clearColor(be,te,Me,Le),oe.copy(j))},reset:function(){P=!1,ie=null,oe.set(-1,0,0,0)}}}function i(){let P=!1,j=!1,ie=null,oe=null,be=null;return{setReversed:function(te){if(j!==te){const Me=t.get("EXT_clip_control");te?Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.ZERO_TO_ONE_EXT):Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.NEGATIVE_ONE_TO_ONE_EXT),j=te;const Le=be;be=null,this.setClear(Le)}},getReversed:function(){return j},setTest:function(te){te?ce(e.DEPTH_TEST):Ee(e.DEPTH_TEST)},setMask:function(te){ie!==te&&!P&&(e.depthMask(te),ie=te)},setFunc:function(te){if(j&&(te=sl[te]),oe!==te){switch(te){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}oe=te}},setLocked:function(te){P=te},setClear:function(te){be!==te&&(be=te,j&&(te=1-te),e.clearDepth(te))},reset:function(){P=!1,ie=null,oe=null,be=null,j=!1}}}function r(){let P=!1,j=null,ie=null,oe=null,be=null,te=null,Me=null,Le=null,Mt=null;return{setTest:function(et){P||(et?ce(e.STENCIL_TEST):Ee(e.STENCIL_TEST))},setMask:function(et){j!==et&&!P&&(e.stencilMask(et),j=et)},setFunc:function(et,jt,Bt){(ie!==et||oe!==jt||be!==Bt)&&(e.stencilFunc(et,jt,Bt),ie=et,oe=jt,be=Bt)},setOp:function(et,jt,Bt){(te!==et||Me!==jt||Le!==Bt)&&(e.stencilOp(et,jt,Bt),te=et,Me=jt,Le=Bt)},setLocked:function(et){P=et},setClear:function(et){Mt!==et&&(e.clearStencil(et),Mt=et)},reset:function(){P=!1,j=null,ie=null,oe=null,be=null,te=null,Me=null,Le=null,Mt=null}}}const s=new n,o=new i,l=new r,c=new WeakMap,a=new WeakMap;let u={},h={},d={},p=new WeakMap,_=[],g=null,m=!1,f=null,S=null,y=null,x=null,C=null,T=null,A=null,v=new Ze(0,0,0),M=0,X=!1,R=null,H=null,q=null,B=null,U=null;const V=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let I=!1,Y=0;const $=e.getParameter(e.VERSION);$.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec($)[1]),I=Y>=1):$.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),I=Y>=2);let ne=null,pe={};const me=e.getParameter(e.SCISSOR_BOX),K=e.getParameter(e.VIEWPORT),ve=new lt().fromArray(me),W=new lt().fromArray(K);function ee(P,j,ie,oe){const be=new Uint8Array(4),te=e.createTexture();e.bindTexture(P,te),e.texParameteri(P,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(P,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Me=0;Me<ie;Me++)P===e.TEXTURE_3D||P===e.TEXTURE_2D_ARRAY?e.texImage3D(j,0,e.RGBA,1,1,oe,0,e.RGBA,e.UNSIGNED_BYTE,be):e.texImage2D(j+Me,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,be);return te}const ge={};ge[e.TEXTURE_2D]=ee(e.TEXTURE_2D,e.TEXTURE_2D,1),ge[e.TEXTURE_CUBE_MAP]=ee(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ge[e.TEXTURE_2D_ARRAY]=ee(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ge[e.TEXTURE_3D]=ee(e.TEXTURE_3D,e.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),l.setClear(0),ce(e.DEPTH_TEST),o.setFunc(3),vt(!1),dt(1),ce(e.CULL_FACE),at(0);function ce(P){u[P]!==!0&&(e.enable(P),u[P]=!0)}function Ee(P){u[P]!==!1&&(e.disable(P),u[P]=!1)}function Ie(P,j){return d[P]!==j?(e.bindFramebuffer(P,j),d[P]=j,P===e.DRAW_FRAMEBUFFER&&(d[e.FRAMEBUFFER]=j),P===e.FRAMEBUFFER&&(d[e.DRAW_FRAMEBUFFER]=j),!0):!1}function Ce(P,j){let ie=_,oe=!1;if(P){ie=p.get(j),ie===void 0&&(ie=[],p.set(j,ie));const be=P.textures;if(ie.length!==be.length||ie[0]!==e.COLOR_ATTACHMENT0){for(let te=0,Me=be.length;te<Me;te++)ie[te]=e.COLOR_ATTACHMENT0+te;ie.length=be.length,oe=!0}}else ie[0]!==e.BACK&&(ie[0]=e.BACK,oe=!0);oe&&e.drawBuffers(ie)}function Be(P){return g!==P?(e.useProgram(P),g=P,!0):!1}const Ne={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};Ne[103]=e.MIN,Ne[104]=e.MAX;const tt={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function at(P,j,ie,oe,be,te,Me,Le,Mt,et){if(P===0){m===!0&&(Ee(e.BLEND),m=!1);return}if(m===!1&&(ce(e.BLEND),m=!0),P!==5){if(P!==f||et!==X){if((S!==100||C!==100)&&(e.blendEquation(e.FUNC_ADD),S=100,C=100),et)switch(P){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Pe("WebGLState: Invalid blending: ",P);break}else switch(P){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Pe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:Pe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Pe("WebGLState: Invalid blending: ",P);break}y=null,x=null,T=null,A=null,v.set(0,0,0),M=0,f=P,X=et}return}be=be||j,te=te||ie,Me=Me||oe,(j!==S||be!==C)&&(e.blendEquationSeparate(Ne[j],Ne[be]),S=j,C=be),(ie!==y||oe!==x||te!==T||Me!==A)&&(e.blendFuncSeparate(tt[ie],tt[oe],tt[te],tt[Me]),y=ie,x=oe,T=te,A=Me),(Le.equals(v)===!1||Mt!==M)&&(e.blendColor(Le.r,Le.g,Le.b,Mt),v.copy(Le),M=Mt),f=P,X=!1}function wt(P,j){P.side===2?Ee(e.CULL_FACE):ce(e.CULL_FACE);let ie=P.side===1;j&&(ie=!ie),vt(ie),P.blending===1&&P.transparent===!1?at(0):at(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),s.setMask(P.colorWrite);const oe=P.stencilWrite;l.setTest(oe),oe&&(l.setMask(P.stencilWriteMask),l.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),l.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),bt(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):Ee(e.SAMPLE_ALPHA_TO_COVERAGE)}function vt(P){R!==P&&(P?e.frontFace(e.CW):e.frontFace(e.CCW),R=P)}function dt(P){P!==0?(ce(e.CULL_FACE),P!==H&&(P===1?e.cullFace(e.BACK):P===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):Ee(e.CULL_FACE),H=P}function L(P){P!==q&&(I&&e.lineWidth(P),q=P)}function bt(P,j,ie){P?(ce(e.POLYGON_OFFSET_FILL),(B!==j||U!==ie)&&(B=j,U=ie,o.getReversed()&&(j=-j),e.polygonOffset(j,ie))):Ee(e.POLYGON_OFFSET_FILL)}function We(P){P?ce(e.SCISSOR_TEST):Ee(e.SCISSOR_TEST)}function qe(P){P===void 0&&(P=e.TEXTURE0+V-1),ne!==P&&(e.activeTexture(P),ne=P)}function he(P,j,ie){ie===void 0&&(ne===null?ie=e.TEXTURE0+V-1:ie=ne);let oe=pe[ie];oe===void 0&&(oe={type:void 0,texture:void 0},pe[ie]=oe),(oe.type!==P||oe.texture!==j)&&(ne!==ie&&(e.activeTexture(ie),ne=ie),e.bindTexture(P,j||ge[P]),oe.type=P,oe.texture=j)}function nt(){const P=pe[ne];P!==void 0&&P.type!==void 0&&(e.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function Te(){try{e.compressedTexImage2D(...arguments)}catch(P){Pe("WebGLState:",P)}}function w(){try{e.compressedTexImage3D(...arguments)}catch(P){Pe("WebGLState:",P)}}function b(){try{e.texSubImage2D(...arguments)}catch(P){Pe("WebGLState:",P)}}function O(){try{e.texSubImage3D(...arguments)}catch(P){Pe("WebGLState:",P)}}function Z(){try{e.compressedTexSubImage2D(...arguments)}catch(P){Pe("WebGLState:",P)}}function Q(){try{e.compressedTexSubImage3D(...arguments)}catch(P){Pe("WebGLState:",P)}}function re(){try{e.texStorage2D(...arguments)}catch(P){Pe("WebGLState:",P)}}function de(){try{e.texStorage3D(...arguments)}catch(P){Pe("WebGLState:",P)}}function D(){try{e.texImage2D(...arguments)}catch(P){Pe("WebGLState:",P)}}function ae(){try{e.texImage3D(...arguments)}catch(P){Pe("WebGLState:",P)}}function ue(P){return h[P]!==void 0?h[P]:e.getParameter(P)}function _e(P,j){h[P]!==j&&(e.pixelStorei(P,j),h[P]=j)}function J(P){ve.equals(P)===!1&&(e.scissor(P.x,P.y,P.z,P.w),ve.copy(P))}function Re(P){W.equals(P)===!1&&(e.viewport(P.x,P.y,P.z,P.w),W.copy(P))}function Ue(P,j){let ie=a.get(j);ie===void 0&&(ie=new WeakMap,a.set(j,ie));let oe=ie.get(P);oe===void 0&&(oe=e.getUniformBlockIndex(j,P.name),ie.set(P,oe))}function Xe(P,j){const ie=a.get(j).get(P);c.get(j)!==ie&&(e.uniformBlockBinding(j,ie,P.__bindingPointIndex),c.set(j,ie))}function ze(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},h={},ne=null,pe={},d={},p=new WeakMap,_=[],g=null,m=!1,f=null,S=null,y=null,x=null,C=null,T=null,A=null,v=new Ze(0,0,0),M=0,X=!1,R=null,H=null,q=null,B=null,U=null,ve.set(0,0,e.canvas.width,e.canvas.height),W.set(0,0,e.canvas.width,e.canvas.height),s.reset(),o.reset(),l.reset()}return{buffers:{color:s,depth:o,stencil:l},enable:ce,disable:Ee,bindFramebuffer:Ie,drawBuffers:Ce,useProgram:Be,setBlending:at,setMaterial:wt,setFlipSided:vt,setCullFace:dt,setLineWidth:L,setPolygonOffset:bt,setScissorTest:We,activeTexture:qe,bindTexture:he,unbindTexture:nt,compressedTexImage2D:Te,compressedTexImage3D:w,texImage2D:D,texImage3D:ae,pixelStorei:_e,getParameter:ue,updateUBOMapping:Ue,uniformBlockBinding:Xe,texStorage2D:re,texStorage3D:de,texSubImage2D:b,texSubImage3D:O,compressedTexSubImage2D:Z,compressedTexSubImage3D:Q,scissor:J,viewport:Re,reset:ze}}function Ru(e,t,n,i,r,s,o){const l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),a=new Je,u=new WeakMap,h=new Set;let d;const p=new WeakMap;let _=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,b){return _?new OffscreenCanvas(w,b):si("canvas")}function m(w,b,O){let Z=1;const Q=Te(w);if((Q.width>O||Q.height>O)&&(Z=O/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const re=Math.floor(Z*Q.width),de=Math.floor(Z*Q.height);d===void 0&&(d=g(re,de));const D=b?g(re,de):d;return D.width=re,D.height=de,D.getContext("2d").drawImage(w,0,0,re,de),we("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+re+"x"+de+")."),D}else return"data"in w&&we("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),w;return w}function f(w){return w.generateMipmaps}function S(w){e.generateMipmap(w)}function y(w){return w.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?e.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function x(w,b,O,Z,Q,re=!1){if(w!==null){if(e[w]!==void 0)return e[w];we("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let de;Z&&(de=t.get("EXT_texture_norm16"),de||we("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let D=b;if(b===e.RED&&(O===e.FLOAT&&(D=e.R32F),O===e.HALF_FLOAT&&(D=e.R16F),O===e.UNSIGNED_BYTE&&(D=e.R8),O===e.UNSIGNED_SHORT&&de&&(D=de.R16_EXT),O===e.SHORT&&de&&(D=de.R16_SNORM_EXT)),b===e.RED_INTEGER&&(O===e.UNSIGNED_BYTE&&(D=e.R8UI),O===e.UNSIGNED_SHORT&&(D=e.R16UI),O===e.UNSIGNED_INT&&(D=e.R32UI),O===e.BYTE&&(D=e.R8I),O===e.SHORT&&(D=e.R16I),O===e.INT&&(D=e.R32I)),b===e.RG&&(O===e.FLOAT&&(D=e.RG32F),O===e.HALF_FLOAT&&(D=e.RG16F),O===e.UNSIGNED_BYTE&&(D=e.RG8),O===e.UNSIGNED_SHORT&&de&&(D=de.RG16_EXT),O===e.SHORT&&de&&(D=de.RG16_SNORM_EXT)),b===e.RG_INTEGER&&(O===e.UNSIGNED_BYTE&&(D=e.RG8UI),O===e.UNSIGNED_SHORT&&(D=e.RG16UI),O===e.UNSIGNED_INT&&(D=e.RG32UI),O===e.BYTE&&(D=e.RG8I),O===e.SHORT&&(D=e.RG16I),O===e.INT&&(D=e.RG32I)),b===e.RGB_INTEGER&&(O===e.UNSIGNED_BYTE&&(D=e.RGB8UI),O===e.UNSIGNED_SHORT&&(D=e.RGB16UI),O===e.UNSIGNED_INT&&(D=e.RGB32UI),O===e.BYTE&&(D=e.RGB8I),O===e.SHORT&&(D=e.RGB16I),O===e.INT&&(D=e.RGB32I)),b===e.RGBA_INTEGER&&(O===e.UNSIGNED_BYTE&&(D=e.RGBA8UI),O===e.UNSIGNED_SHORT&&(D=e.RGBA16UI),O===e.UNSIGNED_INT&&(D=e.RGBA32UI),O===e.BYTE&&(D=e.RGBA8I),O===e.SHORT&&(D=e.RGBA16I),O===e.INT&&(D=e.RGBA32I)),b===e.RGB&&(O===e.UNSIGNED_SHORT&&de&&(D=de.RGB16_EXT),O===e.SHORT&&de&&(D=de.RGB16_SNORM_EXT),O===e.UNSIGNED_INT_5_9_9_9_REV&&(D=e.RGB9_E5),O===e.UNSIGNED_INT_10F_11F_11F_REV&&(D=e.R11F_G11F_B10F)),b===e.RGBA){const ae=re?wi:Ge.getTransfer(Q);O===e.FLOAT&&(D=e.RGBA32F),O===e.HALF_FLOAT&&(D=e.RGBA16F),O===e.UNSIGNED_BYTE&&(D=ae==="srgb"?e.SRGB8_ALPHA8:e.RGBA8),O===e.UNSIGNED_SHORT&&de&&(D=de.RGBA16_EXT),O===e.SHORT&&de&&(D=de.RGBA16_SNORM_EXT),O===e.UNSIGNED_SHORT_4_4_4_4&&(D=e.RGBA4),O===e.UNSIGNED_SHORT_5_5_5_1&&(D=e.RGB5_A1)}return(D===e.R16F||D===e.R32F||D===e.RG16F||D===e.RG32F||D===e.RGBA16F||D===e.RGBA32F)&&t.get("EXT_color_buffer_float"),D}function C(w,b){let O;return w?b===null||b===1014||b===1020?O=e.DEPTH24_STENCIL8:b===1015?O=e.DEPTH32F_STENCIL8:b===1012&&(O=e.DEPTH24_STENCIL8,we("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===1014||b===1020?O=e.DEPTH_COMPONENT24:b===1015?O=e.DEPTH_COMPONENT32F:b===1012&&(O=e.DEPTH_COMPONENT16),O}function T(w,b){return f(w)===!0||w.isFramebufferTexture&&w.minFilter!==1003&&w.minFilter!==1006?Math.log2(Math.max(b.width,b.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?b.mipmaps.length:1}function A(w){const b=w.target;b.removeEventListener("dispose",A),M(b),b.isVideoTexture&&u.delete(b),b.isHTMLTexture&&h.delete(b)}function v(w){const b=w.target;b.removeEventListener("dispose",v),R(b)}function M(w){const b=i.get(w);if(b.__webglInit===void 0)return;const O=w.source,Z=p.get(O);if(Z){const Q=Z[b.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&X(w),Object.keys(Z).length===0&&p.delete(O)}i.remove(w)}function X(w){const b=i.get(w);e.deleteTexture(b.__webglTexture);const O=w.source,Z=p.get(O);delete Z[b.__cacheKey],o.memory.textures--}function R(w){const b=i.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),i.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(b.__webglFramebuffer[Z]))for(let Q=0;Q<b.__webglFramebuffer[Z].length;Q++)e.deleteFramebuffer(b.__webglFramebuffer[Z][Q]);else e.deleteFramebuffer(b.__webglFramebuffer[Z]);b.__webglDepthbuffer&&e.deleteRenderbuffer(b.__webglDepthbuffer[Z])}else{if(Array.isArray(b.__webglFramebuffer))for(let Z=0;Z<b.__webglFramebuffer.length;Z++)e.deleteFramebuffer(b.__webglFramebuffer[Z]);else e.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&e.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&e.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Z=0;Z<b.__webglColorRenderbuffer.length;Z++)b.__webglColorRenderbuffer[Z]&&e.deleteRenderbuffer(b.__webglColorRenderbuffer[Z]);b.__webglDepthRenderbuffer&&e.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const O=w.textures;for(let Z=0,Q=O.length;Z<Q;Z++){const re=i.get(O[Z]);re.__webglTexture&&(e.deleteTexture(re.__webglTexture),o.memory.textures--),i.remove(O[Z])}i.remove(w)}let H=0;function q(){H=0}function B(){return H}function U(w){H=w}function V(){const w=H;return w>=r.maxTextures&&we("WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+r.maxTextures),H+=1,w}function I(w){const b=[];return b.push(w.wrapS),b.push(w.wrapT),b.push(w.wrapR||0),b.push(w.magFilter),b.push(w.minFilter),b.push(w.anisotropy),b.push(w.internalFormat),b.push(w.format),b.push(w.type),b.push(w.generateMipmaps),b.push(w.premultiplyAlpha),b.push(w.flipY),b.push(w.unpackAlignment),b.push(w.colorSpace),b.join()}function Y(w,b){const O=i.get(w);if(w.isVideoTexture&&he(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&O.__version!==w.version){const Z=w.image;if(Z===null)we("WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)we("WebGLRenderer: Texture marked for update but image is incomplete");else{Ee(O,w,b);return}}else w.isExternalTexture&&(O.__webglTexture=w.sourceTexture?w.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,O.__webglTexture,e.TEXTURE0+b)}function $(w,b){const O=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){Ee(O,w,b);return}else w.isExternalTexture&&(O.__webglTexture=w.sourceTexture?w.sourceTexture:null);n.bindTexture(e.TEXTURE_2D_ARRAY,O.__webglTexture,e.TEXTURE0+b)}function ne(w,b){const O=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){Ee(O,w,b);return}n.bindTexture(e.TEXTURE_3D,O.__webglTexture,e.TEXTURE0+b)}function pe(w,b){const O=i.get(w);if(w.isCubeDepthTexture!==!0&&w.version>0&&O.__version!==w.version){Ie(O,w,b);return}n.bindTexture(e.TEXTURE_CUBE_MAP,O.__webglTexture,e.TEXTURE0+b)}const me={[cr]:e.REPEAT,[Kt]:e.CLAMP_TO_EDGE,[dr]:e.MIRRORED_REPEAT},K={[yt]:e.NEAREST,[so]:e.NEAREST_MIPMAP_NEAREST,[ao]:e.NEAREST_MIPMAP_LINEAR,[Et]:e.LINEAR,[oo]:e.LINEAR_MIPMAP_NEAREST,[ur]:e.LINEAR_MIPMAP_LINEAR},ve={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function W(w,b){if(b.type===1015&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===1006||b.magFilter===1007||b.magFilter===1005||b.magFilter===1008||b.minFilter===1006||b.minFilter===1007||b.minFilter===1005||b.minFilter===1008)&&we("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(w,e.TEXTURE_WRAP_S,me[b.wrapS]),e.texParameteri(w,e.TEXTURE_WRAP_T,me[b.wrapT]),(w===e.TEXTURE_3D||w===e.TEXTURE_2D_ARRAY)&&e.texParameteri(w,e.TEXTURE_WRAP_R,me[b.wrapR]),e.texParameteri(w,e.TEXTURE_MAG_FILTER,K[b.magFilter]),e.texParameteri(w,e.TEXTURE_MIN_FILTER,K[b.minFilter]),b.compareFunction&&(e.texParameteri(w,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(w,e.TEXTURE_COMPARE_FUNC,ve[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===1003||b.minFilter!==1005&&b.minFilter!==1008||b.type===1015&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const O=t.get("EXT_texture_filter_anisotropic");e.texParameterf(w,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function ee(w,b){let O=!1;w.__webglInit===void 0&&(w.__webglInit=!0,b.addEventListener("dispose",A));const Z=b.source;let Q=p.get(Z);Q===void 0&&(Q={},p.set(Z,Q));const re=I(b);if(re!==w.__cacheKey){Q[re]===void 0&&(Q[re]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,O=!0),Q[re].usedTimes++;const de=Q[w.__cacheKey];de!==void 0&&(Q[w.__cacheKey].usedTimes--,de.usedTimes===0&&X(b)),w.__cacheKey=re,w.__webglTexture=Q[re].texture}return O}function ge(w,b,O){return Math.floor(Math.floor(w/O)/b)}function ce(w,b,O,Z){const re=w.updateRanges;if(re.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,b.width,b.height,O,Z,b.data);else{re.sort((_e,J)=>_e.start-J.start);let de=0;for(let _e=1;_e<re.length;_e++){const J=re[de],Re=re[_e],Ue=J.start+J.count,Xe=ge(Re.start,b.width,4),ze=ge(J.start,b.width,4);Re.start<=Ue+1&&Xe===ze&&ge(Re.start+Re.count-1,b.width,4)===Xe?J.count=Math.max(J.count,Re.start+Re.count-J.start):(++de,re[de]=Re)}re.length=de+1;const D=n.getParameter(e.UNPACK_ROW_LENGTH),ae=n.getParameter(e.UNPACK_SKIP_PIXELS),ue=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,b.width);for(let _e=0,J=re.length;_e<J;_e++){const Re=re[_e],Ue=Math.floor(Re.start/4),Xe=Math.ceil(Re.count/4),ze=Ue%b.width,P=Math.floor(Ue/b.width),j=Xe,ie=1;n.pixelStorei(e.UNPACK_SKIP_PIXELS,ze),n.pixelStorei(e.UNPACK_SKIP_ROWS,P),n.texSubImage2D(e.TEXTURE_2D,0,ze,P,j,ie,O,Z,b.data)}w.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,D),n.pixelStorei(e.UNPACK_SKIP_PIXELS,ae),n.pixelStorei(e.UNPACK_SKIP_ROWS,ue)}}function Ee(w,b,O){let Z=e.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Z=e.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Z=e.TEXTURE_3D);const Q=ee(w,b),re=b.source;n.bindTexture(Z,w.__webglTexture,e.TEXTURE0+O);const de=i.get(re);if(re.version!==de.__version||Q===!0){if(n.activeTexture(e.TEXTURE0+O),!(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)){const j=Ge.getPrimaries(Ge.workingColorSpace),ie=b.colorSpace===""?null:Ge.getPrimaries(b.colorSpace),oe=b.colorSpace===""||j===ie?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe)}n.pixelStorei(e.UNPACK_ALIGNMENT,b.unpackAlignment);let D=m(b.image,!1,r.maxTextureSize);D=nt(b,D);const ae=s.convert(b.format,b.colorSpace),ue=s.convert(b.type);let _e=x(b.internalFormat,ae,ue,b.normalized,b.colorSpace,b.isVideoTexture);W(Z,b);let J;const Re=b.mipmaps,Ue=b.isVideoTexture!==!0,Xe=de.__version===void 0||Q===!0,ze=re.dataReady,P=T(b,D);if(b.isDepthTexture)_e=C(b.format===ys,b.type),Xe&&(Ue?n.texStorage2D(e.TEXTURE_2D,1,_e,D.width,D.height):n.texImage2D(e.TEXTURE_2D,0,_e,D.width,D.height,0,ae,ue,null));else if(b.isDataTexture)if(Re.length>0){Ue&&Xe&&n.texStorage2D(e.TEXTURE_2D,P,_e,Re[0].width,Re[0].height);for(let j=0,ie=Re.length;j<ie;j++)J=Re[j],Ue?ze&&n.texSubImage2D(e.TEXTURE_2D,j,0,0,J.width,J.height,ae,ue,J.data):n.texImage2D(e.TEXTURE_2D,j,_e,J.width,J.height,0,ae,ue,J.data);b.generateMipmaps=!1}else Ue?(Xe&&n.texStorage2D(e.TEXTURE_2D,P,_e,D.width,D.height),ze&&ce(b,D,ae,ue)):n.texImage2D(e.TEXTURE_2D,0,_e,D.width,D.height,0,ae,ue,D.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Ue&&Xe&&n.texStorage3D(e.TEXTURE_2D_ARRAY,P,_e,Re[0].width,Re[0].height,D.depth);for(let j=0,ie=Re.length;j<ie;j++)if(J=Re[j],b.format!==1023)if(ae!==null)if(Ue){if(ze)if(b.layerUpdates.size>0){const oe=la(J.width,J.height,b.format,b.type);for(const be of b.layerUpdates){const te=J.data.subarray(be*oe/J.data.BYTES_PER_ELEMENT,(be+1)*oe/J.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,be,J.width,J.height,1,ae,te)}b.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,0,J.width,J.height,D.depth,ae,J.data)}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,j,_e,J.width,J.height,D.depth,0,J.data,0,0);else we("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ue?ze&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,0,J.width,J.height,D.depth,ae,ue,J.data):n.texImage3D(e.TEXTURE_2D_ARRAY,j,_e,J.width,J.height,D.depth,0,ae,ue,J.data)}else{Ue&&Xe&&n.texStorage2D(e.TEXTURE_2D,P,_e,Re[0].width,Re[0].height);for(let j=0,ie=Re.length;j<ie;j++)J=Re[j],b.format!==1023?ae!==null?Ue?ze&&n.compressedTexSubImage2D(e.TEXTURE_2D,j,0,0,J.width,J.height,ae,J.data):n.compressedTexImage2D(e.TEXTURE_2D,j,_e,J.width,J.height,0,J.data):we("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ue?ze&&n.texSubImage2D(e.TEXTURE_2D,j,0,0,J.width,J.height,ae,ue,J.data):n.texImage2D(e.TEXTURE_2D,j,_e,J.width,J.height,0,ae,ue,J.data)}else if(b.isDataArrayTexture)if(Ue){if(Xe&&n.texStorage3D(e.TEXTURE_2D_ARRAY,P,_e,D.width,D.height,D.depth),ze)if(b.layerUpdates.size>0){const j=la(D.width,D.height,b.format,b.type);for(const ie of b.layerUpdates){const oe=D.data.subarray(ie*j/D.data.BYTES_PER_ELEMENT,(ie+1)*j/D.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,ie,D.width,D.height,1,ae,ue,oe)}b.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,D.width,D.height,D.depth,ae,ue,D.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,_e,D.width,D.height,D.depth,0,ae,ue,D.data);else if(b.isData3DTexture)Ue?(Xe&&n.texStorage3D(e.TEXTURE_3D,P,_e,D.width,D.height,D.depth),ze&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,D.width,D.height,D.depth,ae,ue,D.data)):n.texImage3D(e.TEXTURE_3D,0,_e,D.width,D.height,D.depth,0,ae,ue,D.data);else if(b.isFramebufferTexture){if(Xe)if(Ue)n.texStorage2D(e.TEXTURE_2D,P,_e,D.width,D.height);else{let j=D.width,ie=D.height;for(let oe=0;oe<P;oe++)n.texImage2D(e.TEXTURE_2D,oe,_e,j,ie,0,ae,ue,null),j>>=1,ie>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in e){const j=e.canvas;if(j.hasAttribute("layoutsubtree")||j.setAttribute("layoutsubtree","true"),D.parentNode!==j){j.appendChild(D),h.add(b),j.onpaint=Me=>{const Le=Me.changedElements;for(const Mt of h)Le.includes(Mt.image)&&(Mt.needsUpdate=!0)},j.requestPaint();return}const ie=0,oe=e.RGBA,be=e.RGBA,te=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,ie,oe,be,te,D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(Re.length>0){if(Ue&&Xe){const j=Te(Re[0]);n.texStorage2D(e.TEXTURE_2D,P,_e,j.width,j.height)}for(let j=0,ie=Re.length;j<ie;j++)J=Re[j],Ue?ze&&n.texSubImage2D(e.TEXTURE_2D,j,0,0,ae,ue,J):n.texImage2D(e.TEXTURE_2D,j,_e,ae,ue,J);b.generateMipmaps=!1}else if(Ue){if(Xe){const j=Te(D);n.texStorage2D(e.TEXTURE_2D,P,_e,j.width,j.height)}ze&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,ae,ue,D)}else n.texImage2D(e.TEXTURE_2D,0,_e,ae,ue,D);f(b)&&S(Z),de.__version=re.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function Ie(w,b,O){if(b.image.length!==6)return;const Z=ee(w,b),Q=b.source;n.bindTexture(e.TEXTURE_CUBE_MAP,w.__webglTexture,e.TEXTURE0+O);const re=i.get(Q);if(Q.version!==re.__version||Z===!0){n.activeTexture(e.TEXTURE0+O);const de=Ge.getPrimaries(Ge.workingColorSpace),D=b.colorSpace===""?null:Ge.getPrimaries(b.colorSpace),ae=b.colorSpace===""||de===D?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae);const ue=b.isCompressedTexture||b.image[0].isCompressedTexture,_e=b.image[0]&&b.image[0].isDataTexture,J=[];for(let te=0;te<6;te++)!ue&&!_e?J[te]=m(b.image[te],!0,r.maxCubemapSize):J[te]=_e?b.image[te].image:b.image[te],J[te]=nt(b,J[te]);const Re=J[0],Ue=s.convert(b.format,b.colorSpace),Xe=s.convert(b.type),ze=x(b.internalFormat,Ue,Xe,b.normalized,b.colorSpace),P=b.isVideoTexture!==!0,j=re.__version===void 0||Z===!0,ie=Q.dataReady;let oe=T(b,Re);W(e.TEXTURE_CUBE_MAP,b);let be;if(ue){P&&j&&n.texStorage2D(e.TEXTURE_CUBE_MAP,oe,ze,Re.width,Re.height);for(let te=0;te<6;te++){be=J[te].mipmaps;for(let Me=0;Me<be.length;Me++){const Le=be[Me];b.format!==1023?Ue!==null?P?ie&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me,0,0,Le.width,Le.height,Ue,Le.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me,ze,Le.width,Le.height,0,Le.data):we("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?ie&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me,0,0,Le.width,Le.height,Ue,Xe,Le.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me,ze,Le.width,Le.height,0,Ue,Xe,Le.data)}}}else{if(be=b.mipmaps,P&&j){be.length>0&&oe++;const te=Te(J[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,oe,ze,te.width,te.height)}for(let te=0;te<6;te++)if(_e){P?ie&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,J[te].width,J[te].height,Ue,Xe,J[te].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,ze,J[te].width,J[te].height,0,Ue,Xe,J[te].data);for(let Me=0;Me<be.length;Me++){const Le=be[Me].image[te].image;P?ie&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me+1,0,0,Le.width,Le.height,Ue,Xe,Le.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me+1,ze,Le.width,Le.height,0,Ue,Xe,Le.data)}}else{P?ie&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,Ue,Xe,J[te]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,ze,Ue,Xe,J[te]);for(let Me=0;Me<be.length;Me++){const Le=be[Me];P?ie&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me+1,0,0,Ue,Xe,Le.image[te]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+te,Me+1,ze,Ue,Xe,Le.image[te])}}}f(b)&&S(e.TEXTURE_CUBE_MAP),re.__version=Q.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function Ce(w,b,O,Z,Q,re){const de=s.convert(O.format,O.colorSpace),D=s.convert(O.type),ae=x(O.internalFormat,de,D,O.normalized,O.colorSpace),ue=i.get(b),_e=i.get(O);if(_e.__renderTarget=b,!ue.__hasExternalTextures){const J=Math.max(1,b.width>>re),Re=Math.max(1,b.height>>re);Q===e.TEXTURE_3D||Q===e.TEXTURE_2D_ARRAY?n.texImage3D(Q,re,ae,J,Re,b.depth,0,de,D,null):n.texImage2D(Q,re,ae,J,Re,0,de,D,null)}n.bindFramebuffer(e.FRAMEBUFFER,w),qe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,Z,Q,_e.__webglTexture,0,We(b)):(Q===e.TEXTURE_2D||Q>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,Z,Q,_e.__webglTexture,re),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Be(w,b,O){if(e.bindRenderbuffer(e.RENDERBUFFER,w),b.depthBuffer){const Z=b.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,re=C(b.stencilBuffer,Q),de=b.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;qe(b)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,We(b),re,b.width,b.height):O?e.renderbufferStorageMultisample(e.RENDERBUFFER,We(b),re,b.width,b.height):e.renderbufferStorage(e.RENDERBUFFER,re,b.width,b.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,de,e.RENDERBUFFER,w)}else{const Z=b.textures;for(let Q=0;Q<Z.length;Q++){const re=Z[Q],de=s.convert(re.format,re.colorSpace),D=s.convert(re.type),ae=x(re.internalFormat,de,D,re.normalized,re.colorSpace);qe(b)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,We(b),ae,b.width,b.height):O?e.renderbufferStorageMultisample(e.RENDERBUFFER,We(b),ae,b.width,b.height):e.renderbufferStorage(e.RENDERBUFFER,ae,b.width,b.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ne(w,b,O){const Z=b.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,w),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=i.get(b.depthTexture);if(Q.__renderTarget=b,(!Q.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),Z){if(Q.__webglInit===void 0&&(Q.__webglInit=!0,b.depthTexture.addEventListener("dispose",A)),Q.__webglTexture===void 0){Q.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,Q.__webglTexture),W(e.TEXTURE_CUBE_MAP,b.depthTexture);const ue=s.convert(b.depthTexture.format),_e=s.convert(b.depthTexture.type);let J;b.depthTexture.format===1026?J=e.DEPTH_COMPONENT24:b.depthTexture.format===1027&&(J=e.DEPTH24_STENCIL8);for(let Re=0;Re<6;Re++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,J,b.width,b.height,0,ue,_e,null)}}else Y(b.depthTexture,0);const re=Q.__webglTexture,de=We(b),D=Z?e.TEXTURE_CUBE_MAP_POSITIVE_X+O:e.TEXTURE_2D,ae=b.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(b.depthTexture.format===1026)qe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ae,D,re,0,de):e.framebufferTexture2D(e.FRAMEBUFFER,ae,D,re,0);else if(b.depthTexture.format===1027)qe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ae,D,re,0,de):e.framebufferTexture2D(e.FRAMEBUFFER,ae,D,re,0);else throw new Error("Unknown depthTexture format")}function tt(w){const b=i.get(w),O=w.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==w.depthTexture){const Z=w.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Z){const Q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),b.__depthDisposeCallback=Q}b.__boundDepthTexture=Z}if(w.depthTexture&&!b.__autoAllocateDepthBuffer)if(O)for(let Z=0;Z<6;Z++)Ne(b.__webglFramebuffer[Z],w,Z);else{const Z=w.texture.mipmaps;Z&&Z.length>0?Ne(b.__webglFramebuffer[0],w,0):Ne(b.__webglFramebuffer,w,0)}else if(O){b.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer[Z]),b.__webglDepthbuffer[Z]===void 0)b.__webglDepthbuffer[Z]=e.createRenderbuffer(),Be(b.__webglDepthbuffer[Z],w,!1);else{const Q=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,re=b.__webglDepthbuffer[Z];e.bindRenderbuffer(e.RENDERBUFFER,re),e.framebufferRenderbuffer(e.FRAMEBUFFER,Q,e.RENDERBUFFER,re)}}else{const Z=w.texture.mipmaps;if(Z&&Z.length>0?n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=e.createRenderbuffer(),Be(b.__webglDepthbuffer,w,!1);else{const Q=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,re=b.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,re),e.framebufferRenderbuffer(e.FRAMEBUFFER,Q,e.RENDERBUFFER,re)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function at(w,b,O){const Z=i.get(w);b!==void 0&&Ce(Z.__webglFramebuffer,w,w.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),O!==void 0&&tt(w)}function wt(w){const b=w.texture,O=i.get(w),Z=i.get(b);w.addEventListener("dispose",v);const Q=w.textures,re=w.isWebGLCubeRenderTarget===!0,de=Q.length>1;if(de||(Z.__webglTexture===void 0&&(Z.__webglTexture=e.createTexture()),Z.__version=b.version,o.memory.textures++),re){O.__webglFramebuffer=[];for(let D=0;D<6;D++)if(b.mipmaps&&b.mipmaps.length>0){O.__webglFramebuffer[D]=[];for(let ae=0;ae<b.mipmaps.length;ae++)O.__webglFramebuffer[D][ae]=e.createFramebuffer()}else O.__webglFramebuffer[D]=e.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){O.__webglFramebuffer=[];for(let D=0;D<b.mipmaps.length;D++)O.__webglFramebuffer[D]=e.createFramebuffer()}else O.__webglFramebuffer=e.createFramebuffer();if(de)for(let D=0,ae=Q.length;D<ae;D++){const ue=i.get(Q[D]);ue.__webglTexture===void 0&&(ue.__webglTexture=e.createTexture(),o.memory.textures++)}if(w.samples>0&&qe(w)===!1){O.__webglMultisampledFramebuffer=e.createFramebuffer(),O.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let D=0;D<Q.length;D++){const ae=Q[D];O.__webglColorRenderbuffer[D]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,O.__webglColorRenderbuffer[D]);const ue=s.convert(ae.format,ae.colorSpace),_e=s.convert(ae.type),J=x(ae.internalFormat,ue,_e,ae.normalized,ae.colorSpace,w.isXRRenderTarget===!0),Re=We(w);e.renderbufferStorageMultisample(e.RENDERBUFFER,Re,J,w.width,w.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+D,e.RENDERBUFFER,O.__webglColorRenderbuffer[D])}e.bindRenderbuffer(e.RENDERBUFFER,null),w.depthBuffer&&(O.__webglDepthRenderbuffer=e.createRenderbuffer(),Be(O.__webglDepthRenderbuffer,w,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(re){n.bindTexture(e.TEXTURE_CUBE_MAP,Z.__webglTexture),W(e.TEXTURE_CUBE_MAP,b);for(let D=0;D<6;D++)if(b.mipmaps&&b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)Ce(O.__webglFramebuffer[D][ae],w,b,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+D,ae);else Ce(O.__webglFramebuffer[D],w,b,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+D,0);f(b)&&S(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(de){for(let D=0,ae=Q.length;D<ae;D++){const ue=Q[D],_e=i.get(ue);let J=e.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(J=w.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(J,_e.__webglTexture),W(J,ue),Ce(O.__webglFramebuffer,w,ue,e.COLOR_ATTACHMENT0+D,J,0),f(ue)&&S(J)}n.unbindTexture()}else{let D=e.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(D=w.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(D,Z.__webglTexture),W(D,b),b.mipmaps&&b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)Ce(O.__webglFramebuffer[ae],w,b,e.COLOR_ATTACHMENT0,D,ae);else Ce(O.__webglFramebuffer,w,b,e.COLOR_ATTACHMENT0,D,0);f(b)&&S(D),n.unbindTexture()}w.depthBuffer&&tt(w)}function vt(w){const b=w.textures;for(let O=0,Z=b.length;O<Z;O++){const Q=b[O];if(f(Q)){const re=y(w),de=i.get(Q).__webglTexture;n.bindTexture(re,de),S(re),n.unbindTexture()}}}const dt=[],L=[];function bt(w){if(w.samples>0){if(qe(w)===!1){const b=w.textures,O=w.width,Z=w.height;let Q=e.COLOR_BUFFER_BIT;const re=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,de=i.get(w),D=b.length>1;if(D)for(let ue=0;ue<b.length;ue++)n.bindFramebuffer(e.FRAMEBUFFER,de.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ue,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,de.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ue,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer);const ae=w.texture.mipmaps;ae&&ae.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,de.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let ue=0;ue<b.length;ue++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(Q|=e.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(Q|=e.STENCIL_BUFFER_BIT)),D){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,de.__webglColorRenderbuffer[ue]);const _e=i.get(b[ue]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,_e,0)}e.blitFramebuffer(0,0,O,Z,0,0,O,Z,Q,e.NEAREST),c===!0&&(dt.length=0,L.length=0,dt.push(e.COLOR_ATTACHMENT0+ue),w.depthBuffer&&w.resolveDepthBuffer===!1&&(dt.push(re),L.push(re),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,L)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,dt))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),D)for(let ue=0;ue<b.length;ue++){n.bindFramebuffer(e.FRAMEBUFFER,de.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ue,e.RENDERBUFFER,de.__webglColorRenderbuffer[ue]);const _e=i.get(b[ue]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,de.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ue,e.TEXTURE_2D,_e,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){const b=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[b])}}}function We(w){return Math.min(r.maxSamples,w.samples)}function qe(w){const b=i.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function he(w){const b=o.render.frame;u.get(w)!==b&&(u.set(w,b),w.update())}function nt(w,b){const O=w.colorSpace,Z=w.format,Q=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||O!=="srgb-linear"&&O!==""&&(Ge.getTransfer(O)==="srgb"?(Z!==1023||Q!==1009)&&we("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Pe("WebGLTextures: Unsupported texture color space:",O)),b}function Te(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(a.width=w.naturalWidth||w.width,a.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(a.width=w.displayWidth,a.height=w.displayHeight):(a.width=w.width,a.height=w.height),a}this.allocateTextureUnit=V,this.resetTextureUnits=q,this.getTextureUnits=B,this.setTextureUnits=U,this.setTexture2D=Y,this.setTexture2DArray=$,this.setTexture3D=ne,this.setTextureCube=pe,this.rebindTextures=at,this.setupRenderTarget=wt,this.updateRenderTargetMipmap=vt,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=tt,this.setupFrameBufferTexture=Ce,this.useMultisampledRTT=qe,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Pu(e,t){function n(i,r=""){let s;const o=Ge.getTransfer(r);if(i===1009)return e.UNSIGNED_BYTE;if(i===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(i===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(i===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===1010)return e.BYTE;if(i===1011)return e.SHORT;if(i===1012)return e.UNSIGNED_SHORT;if(i===1013)return e.INT;if(i===1014)return e.UNSIGNED_INT;if(i===1015)return e.FLOAT;if(i===1016)return e.HALF_FLOAT;if(i===1021)return e.ALPHA;if(i===1022)return e.RGB;if(i===1023)return e.RGBA;if(i===1026)return e.DEPTH_COMPONENT;if(i===1027)return e.DEPTH_STENCIL;if(i===1028)return e.RED;if(i===1029)return e.RED_INTEGER;if(i===1030)return e.RG;if(i===1031)return e.RG_INTEGER;if(i===1033)return e.RGBA_INTEGER;if(i===33776||i===33777||i===33778||i===33779)if(o==="srgb")if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===33776)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===33777)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===33778)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===33779)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===33776)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===33777)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===33778)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===33779)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===35840||i===35841||i===35842||i===35843)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===35840)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===35841)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===35842)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===35843)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===36196||i===37492||i===37496||i===37488||i===37489||i===37490||i===37491)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===36196||i===37492)return o==="srgb"?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===37496)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===37488)return s.COMPRESSED_R11_EAC;if(i===37489)return s.COMPRESSED_SIGNED_R11_EAC;if(i===37490)return s.COMPRESSED_RG11_EAC;if(i===37491)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===37808||i===37809||i===37810||i===37811||i===37812||i===37813||i===37814||i===37815||i===37816||i===37817||i===37818||i===37819||i===37820||i===37821)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===37808)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===37809)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===37810)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===37811)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===37812)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===37813)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===37814)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===37815)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===37816)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===37817)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===37818)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===37819)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===37820)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===37821)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===36492||i===36494||i===36495)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===36492)return o==="srgb"?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===36494)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===36495)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===36283||i===36284||i===36285||i===36286)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===36283)return s.COMPRESSED_RED_RGTC1_EXT;if(i===36284)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===36285)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===36286)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===1020?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:n}}var Iu=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Lu=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Du=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Qs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Gt({vertexShader:Iu,fragmentShader:Lu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Vt(new $s(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Nu=class extends xn{constructor(e,t){super();const n=this;let i=null,r=1,s=null,o="local-floor",l=1,c=null,a=null,u=null,h=null,d=null,p=null;const _=typeof XRWebGLBinding<"u",g=new Du,m={},f=t.getContextAttributes();let S=null,y=null;const x=[],C=[],T=new Je;let A=null;const v=new It;v.viewport=new lt;const M=new It;M.viewport=new lt;const X=[v,M],R=new pc;let H=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let ee=x[W];return ee===void 0&&(ee=new Er,x[W]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(W){let ee=x[W];return ee===void 0&&(ee=new Er,x[W]=ee),ee.getGripSpace()},this.getHand=function(W){let ee=x[W];return ee===void 0&&(ee=new Er,x[W]=ee),ee.getHandSpace()};function B(W){const ee=C.indexOf(W.inputSource);if(ee===-1)return;const ge=x[ee];ge!==void 0&&(ge.update(W.inputSource,W.frame,c||s),ge.dispatchEvent({type:W.type,data:W.inputSource}))}function U(){i.removeEventListener("select",B),i.removeEventListener("selectstart",B),i.removeEventListener("selectend",B),i.removeEventListener("squeeze",B),i.removeEventListener("squeezestart",B),i.removeEventListener("squeezeend",B),i.removeEventListener("end",U),i.removeEventListener("inputsourceschange",V);for(let W=0;W<x.length;W++){const ee=C[W];ee!==null&&(C[W]=null,x[W].disconnect(ee))}H=null,q=null,g.reset();for(const W in m)delete m[W];e.setRenderTarget(S),d=null,h=null,u=null,i=null,y=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,n.isPresenting===!0&&we("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,n.isPresenting===!0&&we("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||s},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(W){if(i=W,i!==null){if(S=e.getRenderTarget(),i.addEventListener("select",B),i.addEventListener("selectstart",B),i.addEventListener("selectend",B),i.addEventListener("squeeze",B),i.addEventListener("squeezestart",B),i.addEventListener("squeezeend",B),i.addEventListener("end",U),i.addEventListener("inputsourceschange",V),f.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(T),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let ee=null,ge=null,ce=null;f.depth&&(ce=f.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ee=f.stencil?ys:ri,ge=f.stencil?_s:_n);const Ee={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:r};u=this.getBinding(),h=u.createProjectionLayer(Ee),i.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),y=new kt(h.textureWidth,h.textureHeight,{format:ii,type:vn,depthTexture:new Wn(h.textureWidth,h.textureHeight,ge,void 0,void 0,void 0,void 0,void 0,void 0,ee),stencilBuffer:f.stencil,colorSpace:e.outputColorSpace,samples:f.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const ee={antialias:f.antialias,alpha:!0,depth:f.depth,stencil:f.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,ee),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new kt(d.framebufferWidth,d.framebufferHeight,{format:ii,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:f.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,s=await i.requestReferenceSpace(o),ve.setContext(i),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function V(W){for(let ee=0;ee<W.removed.length;ee++){const ge=W.removed[ee],ce=C.indexOf(ge);ce>=0&&(C[ce]=null,x[ce].disconnect(ge))}for(let ee=0;ee<W.added.length;ee++){const ge=W.added[ee];let ce=C.indexOf(ge);if(ce===-1){for(let Ie=0;Ie<x.length;Ie++)if(Ie>=C.length){C.push(ge),ce=Ie;break}else if(C[Ie]===null){C[Ie]=ge,ce=Ie;break}if(ce===-1)break}const Ee=x[ce];Ee&&Ee.connect(ge)}}const I=new k,Y=new k;function $(W,ee,ge){I.setFromMatrixPosition(ee.matrixWorld),Y.setFromMatrixPosition(ge.matrixWorld);const ce=I.distanceTo(Y),Ee=ee.projectionMatrix.elements,Ie=ge.projectionMatrix.elements,Ce=Ee[14]/(Ee[10]-1),Be=Ee[14]/(Ee[10]+1),Ne=(Ee[9]+1)/Ee[5],tt=(Ee[9]-1)/Ee[5],at=(Ee[8]-1)/Ee[0],wt=(Ie[8]+1)/Ie[0],vt=Ce*at,dt=Ce*wt,L=ce/(-at+wt),bt=L*-at;if(ee.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(bt),W.translateZ(L),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),Ee[10]===-1)W.projectionMatrix.copy(ee.projectionMatrix),W.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{const We=Ce+L,qe=Be+L,he=vt-bt,nt=dt+(ce-bt),Te=Ne*Be/qe*We,w=tt*Be/qe*We;W.projectionMatrix.makePerspective(he,nt,Te,w,We,qe),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function ne(W,ee){ee===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(ee.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(i===null)return;let ee=W.near,ge=W.far;g.texture!==null&&(g.depthNear>0&&(ee=g.depthNear),g.depthFar>0&&(ge=g.depthFar)),R.near=M.near=v.near=ee,R.far=M.far=v.far=ge,(H!==R.near||q!==R.far)&&(i.updateRenderState({depthNear:R.near,depthFar:R.far}),H=R.near,q=R.far),R.layers.mask=W.layers.mask|6,v.layers.mask=R.layers.mask&-5,M.layers.mask=R.layers.mask&-3;const ce=W.parent,Ee=R.cameras;ne(R,ce);for(let Ie=0;Ie<Ee.length;Ie++)ne(Ee[Ie],ce);Ee.length===2?$(R,v,M):R.projectionMatrix.copy(v.projectionMatrix),pe(W,R,ce)};function pe(W,ee,ge){ge===null?W.matrix.copy(ee.matrixWorld):(W.matrix.copy(ge.matrixWorld),W.matrix.invert(),W.matrix.multiply(ee.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(ee.projectionMatrix),W.projectionMatrixInverse.copy(ee.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=oi*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(W){l=W,h!==null&&(h.fixedFoveation=W),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=W)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(R)},this.getCameraTexture=function(W){return m[W]};let me=null;function K(W,ee){if(a=ee.getViewerPose(c||s),p=ee,a!==null){const ge=a.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let ce=!1;ge.length!==R.cameras.length&&(R.cameras.length=0,ce=!0);for(let Ie=0;Ie<ge.length;Ie++){const Ce=ge[Ie];let Be=null;if(d!==null)Be=d.getViewport(Ce);else{const tt=u.getViewSubImage(h,Ce);Be=tt.viewport,Ie===0&&(e.setRenderTargetTextures(y,tt.colorTexture,tt.depthStencilTexture),e.setRenderTarget(y))}let Ne=X[Ie];Ne===void 0&&(Ne=new It,Ne.layers.enable(Ie),Ne.viewport=new lt,X[Ie]=Ne),Ne.matrix.fromArray(Ce.transform.matrix),Ne.matrix.decompose(Ne.position,Ne.quaternion,Ne.scale),Ne.projectionMatrix.fromArray(Ce.projectionMatrix),Ne.projectionMatrixInverse.copy(Ne.projectionMatrix).invert(),Ne.viewport.set(Be.x,Be.y,Be.width,Be.height),Ie===0&&(R.matrix.copy(Ne.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),ce===!0&&R.cameras.push(Ne)}const Ee=i.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){u=n.getBinding();const Ie=u.getDepthInformation(ge[0]);Ie&&Ie.isValid&&Ie.texture&&g.init(Ie,i.renderState)}if(Ee&&Ee.includes("camera-access")&&_){e.state.unbindTexture(),u=n.getBinding();for(let Ie=0;Ie<ge.length;Ie++){const Ce=ge[Ie].camera;if(Ce){let Be=m[Ce];Be||(Be=new Qs,m[Ce]=Be);const Ne=u.getCameraImage(Ce);Be.sourceTexture=Ne}}}}for(let ge=0;ge<x.length;ge++){const ce=C[ge],Ee=x[ge];ce!==null&&Ee!==void 0&&Ee.update(ce,ee,c||s)}me&&me(W,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),p=null}const ve=new ca;ve.setAnimationLoop(K),this.setAnimationLoop=function(W){me=W},this.dispose=function(){}}},Uu=new ft,za=new Oe;za.set(-1,0,0,0,1,0,0,0,1);function Ou(e,t){function n(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,ta(e)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function r(m,f,S,y,x){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?s(m,f):f.isMeshLambertMaterial?(s(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(s(m,f),h(m,f)):f.isMeshPhongMaterial?(s(m,f),u(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(s(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,x)):f.isMeshMatcapMaterial?(s(m,f),_(m,f)):f.isMeshDepthMaterial?s(m,f):f.isMeshDistanceMaterial?(s(m,f),g(m,f)):f.isMeshNormalMaterial?s(m,f):f.isLineBasicMaterial?(o(m,f),f.isLineDashedMaterial&&l(m,f)):f.isPointsMaterial?c(m,f,S,y):f.isSpriteMaterial?a(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,n(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,n(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,n(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===1&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,n(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===1&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,n(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,n(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,n(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);const S=t.get(f),y=S.envMap,x=S.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(Uu.makeRotationFromEuler(x)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(za),m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,n(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,n(f.aoMap,m.aoMapTransform))}function o(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,n(f.map,m.mapTransform))}function l(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,S,y){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*S,m.scale.value=y*.5,f.map&&(m.map.value=f.map,n(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,n(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,n(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,n(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function u(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,n(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,n(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,S){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,n(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,n(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,n(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,n(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,n(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===1&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,n(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,n(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,n(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,n(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,n(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,n(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,n(f.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,f){f.matcap&&(m.matcap.value=f.matcap)}function g(m,f){const S=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Fu(e,t,n,i){let r={},s={},o=[];const l=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(S,y){const x=y.program;i.uniformBlockBinding(S,x)}function a(S,y){let x=r[S.id];x===void 0&&(_(S),x=u(S),r[S.id]=x,S.addEventListener("dispose",m));const C=y.program;i.updateUBOMapping(S,C);const T=t.render.frame;s[S.id]!==T&&(d(S),s[S.id]=T)}function u(S){const y=h();S.__bindingPointIndex=y;const x=e.createBuffer(),C=S.__size,T=S.usage;return e.bindBuffer(e.UNIFORM_BUFFER,x),e.bufferData(e.UNIFORM_BUFFER,C,T),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,y,x),x}function h(){for(let S=0;S<l;S++)if(o.indexOf(S)===-1)return o.push(S),S;return Pe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){const y=r[S.id],x=S.uniforms,C=S.__cache;e.bindBuffer(e.UNIFORM_BUFFER,y);for(let T=0,A=x.length;T<A;T++){const v=Array.isArray(x[T])?x[T]:[x[T]];for(let M=0,X=v.length;M<X;M++){const R=v[M];if(p(R,T,M,C)===!0){const H=R.__offset,q=Array.isArray(R.value)?R.value:[R.value];let B=0;for(let U=0;U<q.length;U++){const V=q[U],I=g(V);typeof V=="number"||typeof V=="boolean"?(R.__data[0]=V,e.bufferSubData(e.UNIFORM_BUFFER,H+B,R.__data)):V.isMatrix3?(R.__data[0]=V.elements[0],R.__data[1]=V.elements[1],R.__data[2]=V.elements[2],R.__data[3]=0,R.__data[4]=V.elements[3],R.__data[5]=V.elements[4],R.__data[6]=V.elements[5],R.__data[7]=0,R.__data[8]=V.elements[6],R.__data[9]=V.elements[7],R.__data[10]=V.elements[8],R.__data[11]=0):ArrayBuffer.isView(V)?R.__data.set(new V.constructor(V.buffer,V.byteOffset,R.__data.length)):(V.toArray(R.__data,B),B+=I.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,H,R.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(S,y,x,C){const T=S.value,A=y+"_"+x;if(C[A]===void 0)return typeof T=="number"||typeof T=="boolean"?C[A]=T:ArrayBuffer.isView(T)?C[A]=T.slice():C[A]=T.clone(),!0;{const v=C[A];if(typeof T=="number"||typeof T=="boolean"){if(v!==T)return C[A]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(v.equals(T)===!1)return v.copy(T),!0}}return!1}function _(S){const y=S.uniforms;let x=0;const C=16;for(let A=0,v=y.length;A<v;A++){const M=Array.isArray(y[A])?y[A]:[y[A]];for(let X=0,R=M.length;X<R;X++){const H=M[X],q=Array.isArray(H.value)?H.value:[H.value];for(let B=0,U=q.length;B<U;B++){const V=q[B],I=g(V),Y=x%C,$=Y%I.boundary,ne=Y+$;x+=$,ne!==0&&C-ne<I.storage&&(x+=C-ne),H.__data=new Float32Array(I.storage/Float32Array.BYTES_PER_ELEMENT),H.__offset=x,x+=I.storage}}}const T=x%C;return T>0&&(x+=C-T),S.__size=x,S.__cache={},this}function g(S){const y={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(y.boundary=4,y.storage=4):S.isVector2?(y.boundary=8,y.storage=8):S.isVector3||S.isColor?(y.boundary=16,y.storage=12):S.isVector4?(y.boundary=16,y.storage=16):S.isMatrix3?(y.boundary=48,y.storage=48):S.isMatrix4?(y.boundary=64,y.storage=64):S.isTexture?we("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(y.boundary=16,y.storage=S.byteLength):we("WebGLRenderer: Unsupported uniform value type.",S),y}function m(S){const y=S.target;y.removeEventListener("dispose",m);const x=o.indexOf(y.__bindingPointIndex);o.splice(x,1),e.deleteBuffer(r[y.id]),delete r[y.id],delete s[y.id]}function f(){for(const S in r)e.deleteBuffer(r[S]);o=[],r={},s={}}return{bind:c,update:a,dispose:f}}var Bu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Yt=null;function zu(){return Yt===null&&(Yt=new Vl(Bu,16,16,Ti,yn),Yt.name="DFG_LUT",Yt.minFilter=Et,Yt.magFilter=Et,Yt.wrapS=Kt,Yt.wrapT=Kt,Yt.generateMipmaps=!1,Yt.needsUpdate=!0),Yt}var ku=class{constructor(e={}){const{canvas:t=il(),context:n=null,depth:i=!0,stencil:r=!1,alpha:s=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:a="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:h=!1,outputBufferType:d=vn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=s;const _=d,g=new Set([bs,Ss,xs]),m=new Set([vn,_n,ms,_s,gs,vs]),f=new Uint32Array(4),S=new Int32Array(4),y=new k;let x=null,C=null;const T=[],A=[];let v=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const M=this;let X=!1,R=null;this._outputColorSpace=Nt;let H=0,q=0,B=null,U=-1,V=null;const I=new lt,Y=new lt;let $=null;const ne=new Ze(0);let pe=0,me=t.width,K=t.height,ve=1,W=null,ee=null;const ge=new lt(0,0,me,K),ce=new lt(0,0,me,K);let Ee=!1;const Ie=new Ks;let Ce=!1,Be=!1;const Ne=new ft,tt=new k,at=new lt,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let vt=!1;function dt(){return B===null?ve:1}let L=n;function bt(E,N){return t.getContext(E,N)}try{const E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:a,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r184"),t.addEventListener("webglcontextlost",be,!1),t.addEventListener("webglcontextrestored",te,!1),t.addEventListener("webglcontextcreationerror",Me,!1),L===null){const N="webgl2";if(L=bt(N,E),L===null)throw bt(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw Pe("WebGLRenderer: "+E.message),E}let We,qe,he,nt,Te,w,b,O,Z,Q,re,de,D,ae,ue,_e,J,Re,Ue,Xe,ze,P,j;function ie(){We=new zc(L),We.init(),ze=new Pu(L,We),qe=new Ic(L,We,e,ze),he=new Cu(L,We),qe.reversedDepthBuffer&&h&&he.buffers.depth.setReversed(!0),nt=new Vc(L),Te=new pu,w=new Ru(L,We,he,Te,qe,ze,nt),b=new Bc(M),O=new Ac(L),P=new Rc(L,O),Z=new kc(L,O,nt,P),Q=new Wc(L,Z,O,P,nt),Re=new Gc(L,qe,w),ue=new Lc(Te),re=new fu(M,b,We,qe,P,ue),de=new Ou(M,Te),D=new gu,ae=new bu(We),J=new Cc(M,b,he,Q,p,l),_e=new wu(M,Q,qe),j=new Fu(L,nt,qe,he),Ue=new Pc(L,We,nt),Xe=new Hc(L,We,nt),nt.programs=re.programs,M.capabilities=qe,M.extensions=We,M.properties=Te,M.renderLists=D,M.shadowMap=_e,M.state=he,M.info=nt}ie(),_!==1009&&(v=new qc(_,t.width,t.height,i,r));const oe=new Nu(M,L);this.xr=oe,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const E=We.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=We.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(E){E!==void 0&&(ve=E,this.setSize(me,K,!1))},this.getSize=function(E){return E.set(me,K)},this.setSize=function(E,N,G=!0){if(oe.isPresenting){we("WebGLRenderer: Can't change size while VR device is presenting.");return}me=E,K=N,t.width=Math.floor(E*ve),t.height=Math.floor(N*ve),G===!0&&(t.style.width=E+"px",t.style.height=N+"px"),v!==null&&v.setSize(t.width,t.height),this.setViewport(0,0,E,N)},this.getDrawingBufferSize=function(E){return E.set(me*ve,K*ve).floor()},this.setDrawingBufferSize=function(E,N,G){me=E,K=N,ve=G,t.width=Math.floor(E*G),t.height=Math.floor(N*G),this.setViewport(0,0,E,N)},this.setEffects=function(E){if(_===1009){Pe("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let N=0;N<E.length;N++)if(E[N].isOutputPass===!0){we("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}v.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(I)},this.getViewport=function(E){return E.copy(ge)},this.setViewport=function(E,N,G,z){E.isVector4?ge.set(E.x,E.y,E.z,E.w):ge.set(E,N,G,z),he.viewport(I.copy(ge).multiplyScalar(ve).round())},this.getScissor=function(E){return E.copy(ce)},this.setScissor=function(E,N,G,z){E.isVector4?ce.set(E.x,E.y,E.z,E.w):ce.set(E,N,G,z),he.scissor(Y.copy(ce).multiplyScalar(ve).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(E){he.setScissorTest(Ee=E)},this.setOpaqueSort=function(E){W=E},this.setTransparentSort=function(E){ee=E},this.getClearColor=function(E){return E.copy(J.getClearColor())},this.setClearColor=function(){J.setClearColor(...arguments)},this.getClearAlpha=function(){return J.getClearAlpha()},this.setClearAlpha=function(){J.setClearAlpha(...arguments)},this.clear=function(E=!0,N=!0,G=!0){let z=0;if(E){let F=!1;if(B!==null){const se=B.texture.format;F=g.has(se)}if(F){const se=B.texture.type,fe=m.has(se),ye=J.getClearColor(),xe=J.getClearAlpha(),De=ye.r,ke=ye.g,He=ye.b;fe?(f[0]=De,f[1]=ke,f[2]=He,f[3]=xe,L.clearBufferuiv(L.COLOR,0,f)):(S[0]=De,S[1]=ke,S[2]=He,S[3]=xe,L.clearBufferiv(L.COLOR,0,S))}else z|=L.COLOR_BUFFER_BIT}N&&(z|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(z|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&L.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),R=E},this.dispose=function(){t.removeEventListener("webglcontextlost",be,!1),t.removeEventListener("webglcontextrestored",te,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),J.dispose(),D.dispose(),ae.dispose(),Te.dispose(),b.dispose(),Q.dispose(),P.dispose(),j.dispose(),re.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",ka),oe.removeEventListener("sessionend",Ha),Cn.stop()};function be(E){E.preventDefault(),Cs("WebGLRenderer: Context Lost."),X=!0}function te(){Cs("WebGLRenderer: Context Restored."),X=!1;const E=nt.autoReset,N=_e.enabled,G=_e.autoUpdate,z=_e.needsUpdate,F=_e.type;ie(),nt.autoReset=E,_e.enabled=N,_e.autoUpdate=G,_e.needsUpdate=z,_e.type=F}function Me(E){Pe("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Le(E){const N=E.target;N.removeEventListener("dispose",Le),Mt(N)}function Mt(E){et(E),Te.remove(E)}function et(E){const N=Te.get(E).programs;N!==void 0&&(N.forEach(function(G){re.releaseProgram(G)}),E.isShaderMaterial&&re.releaseShaderCache(E))}this.renderBufferDirect=function(E,N,G,z,F,se){N===null&&(N=wt);const fe=F.isMesh&&F.matrixWorld.determinant()<0,ye=uh(E,N,G,z,F);he.setMaterial(z,fe);let xe=G.index,De=1;if(z.wireframe===!0){if(xe=Z.getWireframeAttribute(G),xe===void 0)return;De=2}const ke=G.drawRange,He=G.attributes.position;let Ae=ke.start*De,$e=(ke.start+ke.count)*De;se!==null&&(Ae=Math.max(Ae,se.start*De),$e=Math.min($e,(se.start+se.count)*De)),xe!==null?(Ae=Math.max(Ae,0),$e=Math.min($e,xe.count)):He!=null&&(Ae=Math.max(Ae,0),$e=Math.min($e,He.count));const rt=$e-Ae;if(rt<0||rt===1/0)return;P.setup(F,z,ye,G,xe);let st,Ye=Ue;if(xe!==null&&(st=O.get(xe),Ye=Xe,Ye.setIndex(st)),F.isMesh)z.wireframe===!0?(he.setLineWidth(z.wireframeLinewidth*dt()),Ye.setMode(L.LINES)):Ye.setMode(L.TRIANGLES);else if(F.isLine){let _t=z.linewidth;_t===void 0&&(_t=1),he.setLineWidth(_t*dt()),F.isLineSegments?Ye.setMode(L.LINES):F.isLineLoop?Ye.setMode(L.LINE_LOOP):Ye.setMode(L.LINE_STRIP)}else F.isPoints?Ye.setMode(L.POINTS):F.isSprite&&Ye.setMode(L.TRIANGLES);if(F.isBatchedMesh)if(We.get("WEBGL_multi_draw"))Ye.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{const _t=F._multiDrawStarts,Se=F._multiDrawCounts,zt=F._multiDrawCount,je=xe?O.get(xe).bytesPerElement:1,Dt=Te.get(z).currentProgram.getUniforms();for(let Zt=0;Zt<zt;Zt++)Dt.setValue(L,"_gl_DrawID",Zt),Ye.render(_t[Zt]/je,Se[Zt])}else if(F.isInstancedMesh)Ye.renderInstances(Ae,rt,F.count);else if(G.isInstancedBufferGeometry){const _t=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Se=Math.min(G.instanceCount,_t);Ye.renderInstances(Ae,rt,Se)}else Ye.render(Ae,rt)};function jt(E,N,G){E.transparent===!0&&E.side===2&&E.forceSinglePass===!1?(E.side=1,E.needsUpdate=!0,rr(E,N,G),E.side=0,E.needsUpdate=!0,rr(E,N,G),E.side=2):rr(E,N,G)}this.compile=function(E,N,G=null){G===null&&(G=E),C=ae.get(G),C.init(N),A.push(C),G.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(C.pushLight(F),F.castShadow&&C.pushShadow(F))}),E!==G&&E.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(C.pushLight(F),F.castShadow&&C.pushShadow(F))}),C.setupLights();const z=new Set;return E.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;const se=F.material;if(se)if(Array.isArray(se))for(let fe=0;fe<se.length;fe++){const ye=se[fe];jt(ye,G,F),z.add(ye)}else jt(se,G,F),z.add(se)}),C=A.pop(),z},this.compileAsync=function(E,N,G=null){const z=this.compile(E,N,G);return new Promise(F=>{function se(){if(z.forEach(function(fe){Te.get(fe).currentProgram.isReady()&&z.delete(fe)}),z.size===0){F(E);return}setTimeout(se,10)}We.get("KHR_parallel_shader_compile")!==null?se():setTimeout(se,10)})};let Bt=null;function ch(E){Bt&&Bt(E)}function ka(){Cn.stop()}function Ha(){Cn.start()}const Cn=new ca;Cn.setAnimationLoop(ch),typeof self<"u"&&Cn.setContext(self),this.setAnimationLoop=function(E){Bt=E,oe.setAnimationLoop(E),E===null?Cn.stop():Cn.start()},oe.addEventListener("sessionstart",ka),oe.addEventListener("sessionend",Ha),this.render=function(E,N){if(N!==void 0&&N.isCamera!==!0){Pe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(X===!0)return;R!==null&&R.renderStart(E,N);const G=oe.enabled===!0&&oe.isPresenting===!0,z=v!==null&&(B===null||G)&&v.begin(M,B);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(v===null||v.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(N),N=oe.getCamera()),E.isScene===!0&&E.onBeforeRender(M,E,N,B),C=ae.get(E,A.length),C.init(N),C.state.textureUnits=w.getTextureUnits(),A.push(C),Ne.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),Ie.setFromProjectionMatrix(Ne,Rn,N.reversedDepth),Be=this.localClippingEnabled,Ce=ue.init(this.clippingPlanes,Be),x=D.get(E,T.length),x.init(),T.push(x),oe.enabled===!0&&oe.isPresenting===!0){const se=M.xr.getDepthSensingMesh();se!==null&&rs(se,N,-1/0,M.sortObjects)}rs(E,N,0,M.sortObjects),x.finish(),M.sortObjects===!0&&x.sort(W,ee),vt=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,vt&&J.addToRenderList(x,E),this.info.render.frame++,Ce===!0&&ue.beginShadows();const F=C.state.shadowsArray;if(_e.render(F,E,N),Ce===!0&&ue.endShadows(),this.info.autoReset===!0&&this.info.reset(),(z&&v.hasRenderPass())===!1){const se=x.opaque,fe=x.transmissive;if(C.setupLights(),N.isArrayCamera){const ye=N.cameras;if(fe.length>0)for(let xe=0,De=ye.length;xe<De;xe++){const ke=ye[xe];Ga(se,fe,E,ke)}vt&&J.render(E);for(let xe=0,De=ye.length;xe<De;xe++){const ke=ye[xe];Va(x,E,ke,ke.viewport)}}else fe.length>0&&Ga(se,fe,E,N),vt&&J.render(E),Va(x,E,N)}B!==null&&q===0&&(w.updateMultisampleRenderTarget(B),w.updateRenderTargetMipmap(B)),z&&v.end(M),E.isScene===!0&&E.onAfterRender(M,E,N),P.resetDefaultState(),U=-1,V=null,A.pop(),A.length>0?(C=A[A.length-1],w.setTextureUnits(C.state.textureUnits),Ce===!0&&ue.setGlobalState(M.clippingPlanes,C.state.camera)):C=null,T.pop(),T.length>0?x=T[T.length-1]:x=null,R!==null&&R.renderEnd()};function rs(E,N,G,z){if(E.visible===!1)return;if(E.layers.test(N.layers)){if(E.isGroup)G=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(N);else if(E.isLightProbeGrid)C.pushLightProbeGrid(E);else if(E.isLight)C.pushLight(E),E.castShadow&&C.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Ie.intersectsSprite(E)){z&&at.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ne);const se=Q.update(E),fe=E.material;fe.visible&&x.push(E,se,fe,G,at.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Ie.intersectsObject(E))){const se=Q.update(E),fe=E.material;if(z&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),at.copy(E.boundingSphere.center)):(se.boundingSphere===null&&se.computeBoundingSphere(),at.copy(se.boundingSphere.center)),at.applyMatrix4(E.matrixWorld).applyMatrix4(Ne)),Array.isArray(fe)){const ye=se.groups;for(let xe=0,De=ye.length;xe<De;xe++){const ke=ye[xe],He=fe[ke.materialIndex];He&&He.visible&&x.push(E,se,He,G,at.z,ke)}}else fe.visible&&x.push(E,se,fe,G,at.z,null)}}const F=E.children;for(let se=0,fe=F.length;se<fe;se++)rs(F[se],N,G,z)}function Va(E,N,G,z){const{opaque:F,transmissive:se,transparent:fe}=E;C.setupLightsView(G),Ce===!0&&ue.setGlobalState(M.clippingPlanes,G),z&&he.viewport(I.copy(z)),F.length>0&&ir(F,N,G),se.length>0&&ir(se,N,G),fe.length>0&&ir(fe,N,G),he.buffers.depth.setTest(!0),he.buffers.depth.setMask(!0),he.buffers.color.setMask(!0),he.setPolygonOffset(!1)}function Ga(E,N,G,z){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[z.id]===void 0){const He=We.has("EXT_color_buffer_half_float")||We.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[z.id]=new kt(1,1,{generateMipmaps:!0,type:He?yn:vn,minFilter:ur,samples:Math.max(4,qe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ge.workingColorSpace})}const F=C.state.transmissionRenderTarget[z.id],se=z.viewport||I;F.setSize(se.z*M.transmissionResolutionScale,se.w*M.transmissionResolutionScale);const fe=M.getRenderTarget(),ye=M.getActiveCubeFace(),xe=M.getActiveMipmapLevel();M.setRenderTarget(F),M.getClearColor(ne),pe=M.getClearAlpha(),pe<1&&M.setClearColor(16777215,.5),M.clear(),vt&&J.render(G);const De=M.toneMapping;M.toneMapping=0;const ke=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),C.setupLightsView(z),Ce===!0&&ue.setGlobalState(M.clippingPlanes,z),ir(E,G,z),w.updateMultisampleRenderTarget(F),w.updateRenderTargetMipmap(F),We.has("WEBGL_multisampled_render_to_texture")===!1){let He=!1;for(let Ae=0,$e=N.length;Ae<$e;Ae++){const{object:rt,geometry:st,material:Ye,group:_t}=N[Ae];if(Ye.side===2&&rt.layers.test(z.layers)){const Se=Ye.side;Ye.side=1,Ye.needsUpdate=!0,Wa(rt,G,z,st,Ye,_t),Ye.side=Se,Ye.needsUpdate=!0,He=!0}}He===!0&&(w.updateMultisampleRenderTarget(F),w.updateRenderTargetMipmap(F))}M.setRenderTarget(fe,ye,xe),M.setClearColor(ne,pe),ke!==void 0&&(z.viewport=ke),M.toneMapping=De}function ir(E,N,G){const z=N.isScene===!0?N.overrideMaterial:null;for(let F=0,se=E.length;F<se;F++){const fe=E[F],{object:ye,geometry:xe,group:De}=fe;let ke=fe.material;ke.allowOverride===!0&&z!==null&&(ke=z),ye.layers.test(G.layers)&&Wa(ye,N,G,xe,ke,De)}}function Wa(E,N,G,z,F,se){E.onBeforeRender(M,N,G,z,F,se),E.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),F.onBeforeRender(M,N,G,z,E,se),F.transparent===!0&&F.side===2&&F.forceSinglePass===!1?(F.side=1,F.needsUpdate=!0,M.renderBufferDirect(G,N,z,F,E,se),F.side=0,F.needsUpdate=!0,M.renderBufferDirect(G,N,z,F,E,se),F.side=2):M.renderBufferDirect(G,N,z,F,E,se),E.onAfterRender(M,N,G,z,F,se)}function rr(E,N,G){N.isScene!==!0&&(N=wt);const z=Te.get(E),F=C.state.lights,se=C.state.shadowsArray,fe=F.state.version,ye=re.getParameters(E,F.state,se,N,G,C.state.lightProbeGridArray),xe=re.getProgramCacheKey(ye);let De=z.programs;z.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?N.environment:null,z.fog=N.fog;const ke=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;z.envMap=b.get(E.envMap||z.environment,ke),z.envMapRotation=z.environment!==null&&E.envMap===null?N.environmentRotation:E.envMapRotation,De===void 0&&(E.addEventListener("dispose",Le),De=new Map,z.programs=De);let He=De.get(xe);if(He!==void 0){if(z.currentProgram===He&&z.lightsStateVersion===fe)return qa(E,ye),He}else ye.uniforms=re.getUniforms(E),R!==null&&E.isNodeMaterial&&R.build(E,G,ye),E.onBeforeCompile(ye,M),He=re.acquireProgram(ye,xe),De.set(xe,He),z.uniforms=ye.uniforms;const Ae=z.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ae.clippingPlanes=ue.uniform),qa(E,ye),z.needsLights=fh(E),z.lightsStateVersion=fe,z.needsLights&&(Ae.ambientLightColor.value=F.state.ambient,Ae.lightProbe.value=F.state.probe,Ae.directionalLights.value=F.state.directional,Ae.directionalLightShadows.value=F.state.directionalShadow,Ae.spotLights.value=F.state.spot,Ae.spotLightShadows.value=F.state.spotShadow,Ae.rectAreaLights.value=F.state.rectArea,Ae.ltc_1.value=F.state.rectAreaLTC1,Ae.ltc_2.value=F.state.rectAreaLTC2,Ae.pointLights.value=F.state.point,Ae.pointLightShadows.value=F.state.pointShadow,Ae.hemisphereLights.value=F.state.hemi,Ae.directionalShadowMatrix.value=F.state.directionalShadowMatrix,Ae.spotLightMatrix.value=F.state.spotLightMatrix,Ae.spotLightMap.value=F.state.spotLightMap,Ae.pointShadowMatrix.value=F.state.pointShadowMatrix),z.lightProbeGrid=C.state.lightProbeGridArray.length>0,z.currentProgram=He,z.uniformsList=null,He}function Xa(E){if(E.uniformsList===null){const N=E.currentProgram.getUniforms();E.uniformsList=tr.seqWithValue(N.seq,E.uniforms)}return E.uniformsList}function qa(E,N){const G=Te.get(E);G.outputColorSpace=N.outputColorSpace,G.batching=N.batching,G.batchingColor=N.batchingColor,G.instancing=N.instancing,G.instancingColor=N.instancingColor,G.instancingMorph=N.instancingMorph,G.skinning=N.skinning,G.morphTargets=N.morphTargets,G.morphNormals=N.morphNormals,G.morphColors=N.morphColors,G.morphTargetsCount=N.morphTargetsCount,G.numClippingPlanes=N.numClippingPlanes,G.numIntersection=N.numClipIntersection,G.vertexAlphas=N.vertexAlphas,G.vertexTangents=N.vertexTangents,G.toneMapping=N.toneMapping}function dh(E,N){if(E.length===0)return null;if(E.length===1)return E[0].texture!==null?E[0]:null;y.setFromMatrixPosition(N.matrixWorld);for(let G=0,z=E.length;G<z;G++){const F=E[G];if(F.texture!==null&&F.boundingBox.containsPoint(y))return F}return null}function uh(E,N,G,z,F){N.isScene!==!0&&(N=wt),w.resetTextureUnits();const se=N.fog,fe=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?N.environment:null,ye=B===null?M.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:Ge.workingColorSpace,xe=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,De=b.get(z.envMap||fe,xe),ke=z.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,He=!!G.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Ae=!!G.morphAttributes.position,$e=!!G.morphAttributes.normal,rt=!!G.morphAttributes.color;let st=0;z.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(st=M.toneMapping);const Ye=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,_t=Ye!==void 0?Ye.length:0,Se=Te.get(z),zt=C.state.lights;if(Ce===!0&&(Be===!0||E!==V)){const Ke=E===V&&z.id===U;ue.setState(z,E,Ke)}let je=!1;z.version===Se.__version?(Se.needsLights&&Se.lightsStateVersion!==zt.state.version||Se.outputColorSpace!==ye||F.isBatchedMesh&&Se.batching===!1||!F.isBatchedMesh&&Se.batching===!0||F.isBatchedMesh&&Se.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Se.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Se.instancing===!1||!F.isInstancedMesh&&Se.instancing===!0||F.isSkinnedMesh&&Se.skinning===!1||!F.isSkinnedMesh&&Se.skinning===!0||F.isInstancedMesh&&Se.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Se.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Se.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Se.instancingMorph===!1&&F.morphTexture!==null||Se.envMap!==De||z.fog===!0&&Se.fog!==se||Se.numClippingPlanes!==void 0&&(Se.numClippingPlanes!==ue.numPlanes||Se.numIntersection!==ue.numIntersection)||Se.vertexAlphas!==ke||Se.vertexTangents!==He||Se.morphTargets!==Ae||Se.morphNormals!==$e||Se.morphColors!==rt||Se.toneMapping!==st||Se.morphTargetsCount!==_t||!!Se.lightProbeGrid!=C.state.lightProbeGridArray.length>0)&&(je=!0):(je=!0,Se.__version=z.version);let Dt=Se.currentProgram;je===!0&&(Dt=rr(z,N,F),R&&z.isNodeMaterial&&R.onUpdateProgram(z,Dt,Se));let Zt=!1,mn=!1,$n=!1;const Qe=Dt.getUniforms(),ot=Se.uniforms;if(he.useProgram(Dt.program)&&(Zt=!0,mn=!0,$n=!0),z.id!==U&&(U=z.id,mn=!0),Se.needsLights){const Ke=dh(C.state.lightProbeGridArray,F);Se.lightProbeGrid!==Ke&&(Se.lightProbeGrid=Ke,mn=!0)}if(Zt||V!==E){he.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Qe.setValue(L,"projectionMatrix",E.projectionMatrix),Qe.setValue(L,"viewMatrix",E.matrixWorldInverse);const Ke=Qe.map.cameraPosition;Ke!==void 0&&Ke.setValue(L,tt.setFromMatrixPosition(E.matrixWorld)),qe.logarithmicDepthBuffer&&Qe.setValue(L,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&Qe.setValue(L,"isOrthographic",E.isOrthographicCamera===!0),V!==E&&(V=E,mn=!0,$n=!0)}if(Se.needsLights&&(zt.state.directionalShadowMap.length>0&&Qe.setValue(L,"directionalShadowMap",zt.state.directionalShadowMap,w),zt.state.spotShadowMap.length>0&&Qe.setValue(L,"spotShadowMap",zt.state.spotShadowMap,w),zt.state.pointShadowMap.length>0&&Qe.setValue(L,"pointShadowMap",zt.state.pointShadowMap,w)),F.isSkinnedMesh){Qe.setOptional(L,F,"bindMatrix"),Qe.setOptional(L,F,"bindMatrixInverse");const Ke=F.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),Qe.setValue(L,"boneTexture",Ke.boneTexture,w))}F.isBatchedMesh&&(Qe.setOptional(L,F,"batchingTexture"),Qe.setValue(L,"batchingTexture",F._matricesTexture,w),Qe.setOptional(L,F,"batchingIdTexture"),Qe.setValue(L,"batchingIdTexture",F._indirectTexture,w),Qe.setOptional(L,F,"batchingColorTexture"),F._colorsTexture!==null&&Qe.setValue(L,"batchingColorTexture",F._colorsTexture,w));const gn=G.morphAttributes;if((gn.position!==void 0||gn.normal!==void 0||gn.color!==void 0)&&Re.update(F,G,Dt),(mn||Se.receiveShadow!==F.receiveShadow)&&(Se.receiveShadow=F.receiveShadow,Qe.setValue(L,"receiveShadow",F.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&N.environment!==null&&(ot.envMapIntensity.value=N.environmentIntensity),ot.dfgLUT!==void 0&&(ot.dfgLUT.value=zu()),mn){if(Qe.setValue(L,"toneMappingExposure",M.toneMappingExposure),Se.needsLights&&hh(ot,$n),se&&z.fog===!0&&de.refreshFogUniforms(ot,se),de.refreshMaterialUniforms(ot,z,ve,K,C.state.transmissionRenderTarget[E.id]),Se.needsLights&&Se.lightProbeGrid){const Ke=Se.lightProbeGrid;ot.probesSH.value=Ke.texture,ot.probesMin.value.copy(Ke.boundingBox.min),ot.probesMax.value.copy(Ke.boundingBox.max),ot.probesResolution.value.copy(Ke.resolution)}tr.upload(L,Xa(Se),ot,w)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(tr.upload(L,Xa(Se),ot,w),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&Qe.setValue(L,"center",F.center),Qe.setValue(L,"modelViewMatrix",F.modelViewMatrix),Qe.setValue(L,"normalMatrix",F.normalMatrix),Qe.setValue(L,"modelMatrix",F.matrixWorld),z.uniformsGroups!==void 0){const Ke=z.uniformsGroups;for(let Mi=0,ei=Ke.length;Mi<ei;Mi++){const Ya=Ke[Mi];j.update(Ya,Dt),j.bind(Ya,Dt)}}return Dt}function hh(E,N){E.ambientLightColor.needsUpdate=N,E.lightProbe.needsUpdate=N,E.directionalLights.needsUpdate=N,E.directionalLightShadows.needsUpdate=N,E.pointLights.needsUpdate=N,E.pointLightShadows.needsUpdate=N,E.spotLights.needsUpdate=N,E.spotLightShadows.needsUpdate=N,E.rectAreaLights.needsUpdate=N,E.hemisphereLights.needsUpdate=N}function fh(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return q},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(E,N,G){const z=Te.get(E);z.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Te.get(E.texture).__webglTexture=N,Te.get(E.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:G,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,N){const G=Te.get(E);G.__webglFramebuffer=N,G.__useDefaultFramebuffer=N===void 0};const ph=L.createFramebuffer();this.setRenderTarget=function(E,N=0,G=0){B=E,H=N,q=G;let z=null,F=!1,se=!1;if(E){const fe=Te.get(E);if(fe.__useDefaultFramebuffer!==void 0){he.bindFramebuffer(L.FRAMEBUFFER,fe.__webglFramebuffer),I.copy(E.viewport),Y.copy(E.scissor),$=E.scissorTest,he.viewport(I),he.scissor(Y),he.setScissorTest($),U=-1;return}else if(fe.__webglFramebuffer===void 0)w.setupRenderTarget(E);else if(fe.__hasExternalTextures)w.rebindTextures(E,Te.get(E.texture).__webglTexture,Te.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const De=E.depthTexture;if(fe.__boundDepthTexture!==De){if(De!==null&&Te.has(De)&&(E.width!==De.image.width||E.height!==De.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(E)}}const ye=E.texture;(ye.isData3DTexture||ye.isDataArrayTexture||ye.isCompressedArrayTexture)&&(se=!0);const xe=Te.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(xe[N])?z=xe[N][G]:z=xe[N],F=!0):E.samples>0&&w.useMultisampledRTT(E)===!1?z=Te.get(E).__webglMultisampledFramebuffer:Array.isArray(xe)?z=xe[G]:z=xe,I.copy(E.viewport),Y.copy(E.scissor),$=E.scissorTest}else I.copy(ge).multiplyScalar(ve).floor(),Y.copy(ce).multiplyScalar(ve).floor(),$=Ee;if(G!==0&&(z=ph),he.bindFramebuffer(L.FRAMEBUFFER,z)&&he.drawBuffers(E,z),he.viewport(I),he.scissor(Y),he.setScissorTest($),F){const fe=Te.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+N,fe.__webglTexture,G)}else if(se){const fe=N;for(let ye=0;ye<E.textures.length;ye++){const xe=Te.get(E.textures[ye]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+ye,xe.__webglTexture,G,fe)}}else if(E!==null&&G!==0){const fe=Te.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,fe.__webglTexture,G)}U=-1},this.readRenderTargetPixels=function(E,N,G,z,F,se,fe,ye=0){if(!(E&&E.isWebGLRenderTarget)){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xe=Te.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&fe!==void 0&&(xe=xe[fe]),xe){he.bindFramebuffer(L.FRAMEBUFFER,xe);try{const De=E.textures[ye],ke=De.format,He=De.type;if(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ye),!qe.textureFormatReadable(ke)){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!qe.textureTypeReadable(He)){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=E.width-z&&G>=0&&G<=E.height-F&&L.readPixels(N,G,z,F,ze.convert(ke),ze.convert(He),se)}finally{const De=B!==null?Te.get(B).__webglFramebuffer:null;he.bindFramebuffer(L.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(E,N,G,z,F,se,fe,ye=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xe=Te.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&fe!==void 0&&(xe=xe[fe]),xe)if(N>=0&&N<=E.width-z&&G>=0&&G<=E.height-F){he.bindFramebuffer(L.FRAMEBUFFER,xe);const De=E.textures[ye],ke=De.format,He=De.type;if(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ye),!qe.textureFormatReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!qe.textureTypeReadable(He))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ae=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ae),L.bufferData(L.PIXEL_PACK_BUFFER,se.byteLength,L.STREAM_READ),L.readPixels(N,G,z,F,ze.convert(ke),ze.convert(He),0);const $e=B!==null?Te.get(B).__webglFramebuffer:null;he.bindFramebuffer(L.FRAMEBUFFER,$e);const rt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await rl(L,rt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ae),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,se),L.deleteBuffer(Ae),L.deleteSync(rt),se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,N=null,G=0){const z=Math.pow(2,-G),F=Math.floor(E.image.width*z),se=Math.floor(E.image.height*z),fe=N!==null?N.x:0,ye=N!==null?N.y:0;w.setTexture2D(E,0),L.copyTexSubImage2D(L.TEXTURE_2D,G,0,0,fe,ye,F,se),he.unbindTexture()};const mh=L.createFramebuffer(),gh=L.createFramebuffer();this.copyTextureToTexture=function(E,N,G=null,z=null,F=0,se=0){let fe,ye,xe,De,ke,He,Ae,$e,rt;const st=E.isCompressedTexture?E.mipmaps[se]:E.image;if(G!==null)fe=G.max.x-G.min.x,ye=G.max.y-G.min.y,xe=G.isBox3?G.max.z-G.min.z:1,De=G.min.x,ke=G.min.y,He=G.isBox3?G.min.z:0;else{const ot=Math.pow(2,-F);fe=Math.floor(st.width*ot),ye=Math.floor(st.height*ot),E.isDataArrayTexture?xe=st.depth:E.isData3DTexture?xe=Math.floor(st.depth*ot):xe=1,De=0,ke=0,He=0}z!==null?(Ae=z.x,$e=z.y,rt=z.z):(Ae=0,$e=0,rt=0);const Ye=ze.convert(N.format),_t=ze.convert(N.type);let Se;N.isData3DTexture?(w.setTexture3D(N,0),Se=L.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(w.setTexture2DArray(N,0),Se=L.TEXTURE_2D_ARRAY):(w.setTexture2D(N,0),Se=L.TEXTURE_2D),he.activeTexture(L.TEXTURE0),he.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,N.flipY),he.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),he.pixelStorei(L.UNPACK_ALIGNMENT,N.unpackAlignment);const zt=he.getParameter(L.UNPACK_ROW_LENGTH),je=he.getParameter(L.UNPACK_IMAGE_HEIGHT),Dt=he.getParameter(L.UNPACK_SKIP_PIXELS),Zt=he.getParameter(L.UNPACK_SKIP_ROWS),mn=he.getParameter(L.UNPACK_SKIP_IMAGES);he.pixelStorei(L.UNPACK_ROW_LENGTH,st.width),he.pixelStorei(L.UNPACK_IMAGE_HEIGHT,st.height),he.pixelStorei(L.UNPACK_SKIP_PIXELS,De),he.pixelStorei(L.UNPACK_SKIP_ROWS,ke),he.pixelStorei(L.UNPACK_SKIP_IMAGES,He);const $n=E.isDataArrayTexture||E.isData3DTexture,Qe=N.isDataArrayTexture||N.isData3DTexture;if(E.isDepthTexture){const ot=Te.get(E),gn=Te.get(N),Ke=Te.get(ot.__renderTarget),Mi=Te.get(gn.__renderTarget);he.bindFramebuffer(L.READ_FRAMEBUFFER,Ke.__webglFramebuffer),he.bindFramebuffer(L.DRAW_FRAMEBUFFER,Mi.__webglFramebuffer);for(let ei=0;ei<xe;ei++)$n&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Te.get(E).__webglTexture,F,He+ei),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Te.get(N).__webglTexture,se,rt+ei)),L.blitFramebuffer(De,ke,fe,ye,Ae,$e,fe,ye,L.DEPTH_BUFFER_BIT,L.NEAREST);he.bindFramebuffer(L.READ_FRAMEBUFFER,null),he.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(F!==0||E.isRenderTargetTexture||Te.has(E)){const ot=Te.get(E),gn=Te.get(N);he.bindFramebuffer(L.READ_FRAMEBUFFER,mh),he.bindFramebuffer(L.DRAW_FRAMEBUFFER,gh);for(let Ke=0;Ke<xe;Ke++)$n?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,ot.__webglTexture,F,He+Ke):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,ot.__webglTexture,F),Qe?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,gn.__webglTexture,se,rt+Ke):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,gn.__webglTexture,se),F!==0?L.blitFramebuffer(De,ke,fe,ye,Ae,$e,fe,ye,L.COLOR_BUFFER_BIT,L.NEAREST):Qe?L.copyTexSubImage3D(Se,se,Ae,$e,rt+Ke,De,ke,fe,ye):L.copyTexSubImage2D(Se,se,Ae,$e,De,ke,fe,ye);he.bindFramebuffer(L.READ_FRAMEBUFFER,null),he.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Qe?E.isDataTexture||E.isData3DTexture?L.texSubImage3D(Se,se,Ae,$e,rt,fe,ye,xe,Ye,_t,st.data):N.isCompressedArrayTexture?L.compressedTexSubImage3D(Se,se,Ae,$e,rt,fe,ye,xe,Ye,st.data):L.texSubImage3D(Se,se,Ae,$e,rt,fe,ye,xe,Ye,_t,st):E.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,se,Ae,$e,fe,ye,Ye,_t,st.data):E.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,se,Ae,$e,st.width,st.height,Ye,st.data):L.texSubImage2D(L.TEXTURE_2D,se,Ae,$e,fe,ye,Ye,_t,st);he.pixelStorei(L.UNPACK_ROW_LENGTH,zt),he.pixelStorei(L.UNPACK_IMAGE_HEIGHT,je),he.pixelStorei(L.UNPACK_SKIP_PIXELS,Dt),he.pixelStorei(L.UNPACK_SKIP_ROWS,Zt),he.pixelStorei(L.UNPACK_SKIP_IMAGES,mn),se===0&&N.generateMipmaps&&L.generateMipmap(Se),he.unbindTexture()},this.initRenderTarget=function(E){Te.get(E).__webglFramebuffer===void 0&&w.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?w.setTextureCube(E,0):E.isData3DTexture?w.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?w.setTexture2DArray(E,0):w.setTexture2D(E,0),he.unbindTexture()},this.resetState=function(){H=0,q=0,B=null,he.reset(),P.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ge._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ge._getUnpackColorSpace()}},Hu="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",Vu="data:image/svg+xml;base64,"+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b" /><stop offset="100%" stop-color="#4f46e5" /></linearGradient></defs><rect width="320" height="180" fill="url(#bg)" /><circle cx="260" cy="50" r="15" fill="#ffedd5" opacity="0.9" /><path d="M 0 180 L 80 100 L 160 150 L 240 90 L 320 180 Z" fill="#4338ca" opacity="0.7" /><path d="M 0 180 L 120 120 L 200 160 L 280 110 L 320 180 Z" fill="#3730a3" opacity="0.9" /></svg>'),Gu="data:image/svg+xml;base64,"+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="5" y="5" width="90" height="90" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="6" /><text x="50" y="70" font-family="sans-serif" font-size="62" font-weight="bold" fill="#d97706" text-anchor="middle">?</text></svg>');function Wu(e,t,n,i,r){function s(){if(window.kaboom)o();else{const c=document.createElement("script");c.src="https://unpkg.com/kaboom@3000.1.17/dist/kaboom.js",c.onload=o,c.onerror=()=>{const a=document.getElementById(t);if(a&&a.parentElement){const u=document.createElement("div");u.style.cssText="color:#ef4444;padding:40px 20px;text-align:center;font-family:system-ui,sans-serif;background:#0f172a;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;",u.innerHTML="<div style='font-size:24px;margin-bottom:8px;'>🎮</div><strong>Failed to load game engine (Kaboom.js).</strong><span style='font-size:13px;color:#94a3b8;margin-top:8px;'>Ensure you are online or check your connection to unpkg.com.</span>",a.style.display="none",a.parentElement.appendChild(u)}},document.head.appendChild(c)}}function o(){const c=document.getElementById(t);if(!c)return;const a=window.kaboom({canvas:c,width:800,height:450,letterbox:!0,background:[15,23,42],global:!1});a.loadSprite("background",e.gameBackground||Vu),a.loadSprite("boxIcon",e.boxIcon||Gu),a.loadSprite("player_cat","data:image/png;base64,"+Hu,{sliceX:6,sliceY:1,anims:{idle:{from:3,to:4,loop:!0,speed:3},run:{from:0,to:5,loop:!0,speed:10},jump:{from:5,to:5}}}),a.scene("main",()=>{a.setGravity(1200),a.add([a.sprite("background",{width:800,height:450}),a.pos(0,0),a.fixed()]);const u=e.questions||[];let h=0;a.add([a.rect(600,40),a.pos(0,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),h=600;const d=[{x:100,y:300}];for(let K=0;K<u.length;K++){const ve=u[K];if(!ve)continue;K===0?(a.add([a.rect(380,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(70,20),a.pos(h+380,420),a.color(56,189,248),a.area(),"danger"]),a.add([a.rect(60,40),a.pos(h+450,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(70,20),a.pos(h+510,420),a.color(56,189,248),a.area(),"danger"]),a.add([a.rect(20,40),a.pos(h+580,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.sprite("boxIcon",{width:35,height:35}),a.pos(h+480,280),a.color(217,70,239),a.area(),a.body({isStatic:!0}),a.anchor("center"),"mystery-box"])):a.add([a.rect(600,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),d.push({x:h+250,y:300});const W=ve.options||[],ee="ABCDEFGHIJKLMNOPQRSTUVWXYZ",ge=W.map((Be,Ne)=>`${ee[Ne]||Ne+1}. ${Be||`Option ${Ne+1}`}`).join(`
`);a.add([a.rect(560,172),a.pos(h+20,42),a.color(15,23,42),a.opacity(.86)]),a.add([a.rect(560,4),a.pos(h+20,42),a.color(251,191,36)]),a.add([a.text(`Q${K+1}: ${ve.question||""}`,{size:15,width:520}),a.pos(h+300,60),a.anchor("top"),a.color(251,191,36),"question-text",{qIndex:K}]),a.add([a.text(ge,{size:16,width:520,lineSpacing:6}),a.pos(h+300,108),a.anchor("top"),a.color(255,255,255),"option-text-panel",{qIndex:K}]);const ce=W.length,Ee=K===0?200:260,Ie=K===0?160:220,Ce=Ee/(ce+1);for(let Be=0;Be<ce;Be++){const Ne=h+Ie+Ce*(Be+1),tt=260;a.add([a.sprite("boxIcon",{width:40,height:40}),a.pos(Ne,tt),a.color(255,255,255),a.area(),a.body({isStatic:!0}),a.anchor("center"),"option-block",{qIndex:K,optionIndex:Be,isCorrect:Be===(ve.correctAnswer||0),originalY:tt}]),a.add([a.rect(30,24),a.pos(Ne,tt-36),a.anchor("center"),a.color(15,23,42),a.opacity(.9),"option-label-bg",{qIndex:K}]),a.add([a.text(ee[Be]||String(Be+1),{size:18,width:28}),a.pos(Ne,tt-47),a.anchor("center"),a.color(251,191,36),"option-label",{qIndex:K}])}h+=600}a.add([a.rect(300,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(30,400),a.pos(h+100,0),a.color(245,158,11),a.area(),a.body({isStatic:!0}),"final-gate"]),a.add([a.rect(40,80),a.pos(h+200,320),a.color(16,185,129),a.area(),"finish"]);const p=32,_=40,g=a.add([a.pos(100,300),a.area({shape:new a.Rect(a.vec2(0),p,_)}),a.body(),"player"]),m=40,f=m*1.6,S=g.add([a.sprite("player_cat",{width:f,height:m,anim:"idle"}),a.pos(p/2,_/2),a.anchor("center")]);let y="idle";function x(K){S.flipX=K}function C(K){y!==K&&(y=K,S.play(K))}let T=0,A=0;const v=e.timer?Number(e.timer):0;let M=v,X=500,R=!1,H=!1;const q=a.add([a.text(v>0?`SCORE: 0  |  TIME: ${v}`:"SCORE: 0",{size:16}),a.pos(20,20),a.anchor("topleft"),a.color(251,191,36),a.fixed()]),B=()=>{let K=`SCORE: ${T}`;v>0&&(K+=`  |  TIME: ${Math.ceil(M)}`),H&&(K+="  |  ❤️ EXTRA LIFE"),q.text=K};let U=!1,V=220;a.onKeyDown("left",()=>{U||g.move(-V,0)}),a.onKeyDown("right",()=>{U||g.move(V,0)}),a.onKeyDown("a",()=>{U||g.move(-V,0)}),a.onKeyDown("d",()=>{U||g.move(V,0)});const I=()=>{U||g.isGrounded()&&g.jump(X)};a.onKeyPress("space",I),a.onKeyPress("w",I),a.onKeyPress("up",I);let Y=0;a.onUpdate(()=>{a.camPos(Math.max(400,g.pos.x+100),225),g.pos.y>550&&ne(),U||(g.isGrounded()?a.isKeyDown("left")||a.isKeyDown("right")||a.isKeyDown("a")||a.isKeyDown("d")?C("run"):C("idle"):C("jump")),U||(a.isKeyDown("left")||a.isKeyDown("a")?x(!0):(a.isKeyDown("right")||a.isKeyDown("d"))&&x(!1)),v>0&&!U&&(M-=a.dt(),M<=0?(M=0,B(),pe()):B())}),a.onUpdate("mystery-box",K=>{K.scale=a.vec2(1+Math.sin(a.time()*8)*.1)}),a.onUpdate("option-block",K=>{Math.abs(g.pos.x-K.pos.x)<130?K.pos.y=K.originalY+Math.sin(a.time()*9+K.optionIndex*.9)*5:K.pos.y=K.originalY});function $(){R&&a.get("option-block").forEach(K=>{K.qIndex===Y&&K.isCorrect&&(K.color=a.rgb(34,211,238))})}function ne(){const K=d[Y];g.pos=a.vec2(K.x,K.y),g.vel=a.vec2(0,0),C("idle"),x(!1),X=500,R=!1,H=!1,V=220,a.get("option-block").forEach(ve=>{ve.qIndex===Y&&(ve.color=a.rgb(255,255,255))}),v>0&&(M=v),B()}function pe(){U=!0,g.vel=a.vec2(0,0);const K=a.add([a.text("TIME'S UP!",{size:14}),a.pos(g.pos.x+20,g.pos.y-20),a.color(239,68,68),a.anchor("center")]);K.onUpdate(()=>{K.pos.y-=60*a.dt()}),a.wait(1.5,()=>{a.destroy(K),ne(),U=!1})}g.onCollide("danger",()=>{ne()});function me(){a.get("gate").forEach(K=>{K.qIndex===Y&&a.destroy(K)}),Y===u.length-1&&a.get("final-gate").forEach(K=>{a.destroy(K)}),Y++,R=!1,B()}g.onCollide("option-block",K=>{if(K.qIndex===Y&&!U&&g.pos.y>K.pos.y+5)if(U=!0,g.vel.x=0,K.isCorrect){K.color=a.rgb(16,185,129),A++,T+=10,B();const ve=a.add([a.circle(8),a.pos(K.pos.x,K.pos.y-20),a.color(251,191,36),a.scale(1),a.anchor("center")]);let W=-350;ve.onUpdate(()=>{ve.pos.y+=W*a.dt(),W+=1200*a.dt(),ve.scale.x=Math.sin(a.time()*25),ve.pos.y>K.pos.y-15&&W>0&&a.destroy(ve)});const ee=a.add([a.text("Correct! +10",{size:14}),a.pos(g.pos.x+20,g.pos.y-20),a.color(16,185,129),a.anchor("center")]);ee.onUpdate(()=>{ee.pos.y-=60*a.dt()}),a.get("option-block").forEach(ge=>{ge.qIndex===Y&&ge.optionIndex!==K.optionIndex&&(ge.color=a.rgb(239,68,68))}),a.wait(1,()=>{a.destroy(ee),me(),U=!1})}else if(K.color=a.rgb(239,68,68),T-=5,B(),H){H=!1,B();const ve=a.add([a.text("Extra Life Used! -5",{size:14}),a.pos(g.pos.x+20,g.pos.y-20),a.color(244,63,94),a.anchor("center")]);ve.onUpdate(()=>{ve.pos.y-=60*a.dt()}),a.wait(1,()=>{a.destroy(ve),me(),U=!1})}else{const ve=a.add([a.text("Incorrect! -5",{size:14}),a.pos(g.pos.x+20,g.pos.y-20),a.color(239,68,68),a.anchor("center")]);ve.onUpdate(()=>{ve.pos.y-=60*a.dt()}),a.wait(1,()=>{a.destroy(ve),me(),U=!1})}}),g.onCollide("mystery-box",K=>{a.destroy(K);const ve=a.randi(1,6);let W="",ee=a.rgb(255,255,255);ve===1?(V=V*1.5,W="Speed Boost +50%!",ee=a.rgb(251,191,36)):ve===2?(X=650,W="Jump Boost Active!",ee=a.rgb(34,211,238)):ve===3?(v>0?(M=Math.min(v,M+10),W="+10 Seconds!"):(V=V*1.5,W="Speed Boost +50%!",ee=a.rgb(251,191,36)),ee=a.rgb(74,222,128)):ve===4?(R=!0,W="X-Ray Vision!",ee=a.rgb(34,211,238),$()):ve===5&&(H=!0,W="Extra Life Shield Active!",ee=a.rgb(244,63,94)),B();const ge=a.add([a.text(W,{size:12}),a.pos(g.pos.x,g.pos.y-40),a.color(ee),a.anchor("center")]);ge.onUpdate(()=>{ge.pos.y-=50*a.dt()}),a.wait(2,()=>{a.destroy(ge)})}),g.onCollide("finish",()=>{a.go("win",{score:T,correctAnswers:A,total:u.length})})}),a.scene("win",u=>{const h=u?.score||0,d=Math.max(1,u?.total||1),p=u?.correctAnswers||0,_=p/d,g=_>=1?3:_>=.6?2:1;setTimeout(()=>{i()},4e3),a.add([a.text("Level Cleared!",{size:36}),a.pos(400,80),a.anchor("center"),a.color(16,185,129)]);const m=[300,400,500];for(let f=0;f<3;f++){const S=f<g,y=a.add([a.text(S?"★":"☆",{size:64}),a.pos(m[f],185),a.anchor("center"),a.color(S?a.rgb(251,191,36):a.rgb(80,80,80))]);S&&y.onUpdate(()=>{y.scale=a.vec2(1+Math.sin(a.time()*4+f)*.06)})}a.add([a.text(["","Keep practising!","Well done!","Perfect score!"][g],{size:16}),a.pos(400,260),a.anchor("center"),a.color(255,220,100)]),a.add([a.text(`Score: ${h}   |   Correct: ${p} / ${d}`,{size:18}),a.pos(400,310),a.anchor("center"),a.color(255,255,255)]),a.add([a.text("Returning to course…",{size:13}),a.pos(400,380),a.anchor("center"),a.color(148,163,184)]),r(Math.round(p/d*100))}),a.go("main")}n.style.display="flex",n.style.flexDirection="column",n.style.justifyContent="center",n.style.alignItems="center",n.style.position="absolute",n.style.top="0",n.style.left="0",n.style.width="100%",n.style.height="100%",n.style.background="rgba(15, 23, 42, 0.95)",n.style.color="#f8fafc",n.style.fontFamily="system-ui, sans-serif",n.style.padding="20px",n.style.boxSizing="border-box",n.style.textAlign="center",n.style.zIndex="10",n.innerHTML=`
    <div style="max-width: 500px; display: flex; flex-direction: column; align-items: center; gap: 16px;">
      <div style="font-size: 48px; filter: drop-shadow(0 0 8px rgba(251,191,36,0.3));">🎮</div>
      <h2 style="font-size: 24px; margin: 0; color: #fbbf24; font-weight: 700; letter-spacing: 0.05em;">2D PLATFORMER QUIZ</h2>
      <p style="font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0;">
        Use <b>Arrow Keys</b> or <b>A/D</b> to move left/right.<br>
        Press <b>Spacebar</b> or <b>W</b> to jump.<br>
        Jump and hit the answer blocks from below to answer!
      </p>
      <button id="start-game-btn" style="
        margin-top: 8px;
        background: linear-gradient(135deg, #fbbf24, #d97706);
        color: #0f172a;
        border: none;
        border-radius: 8px;
        padding: 12px 28px;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;
        box-shadow: 0 4px 14px rgba(217, 119, 6, 0.4);
      ">START GAME</button>
    </div>
  `;const l=n.querySelector("#start-game-btn");l&&(l.addEventListener("mouseenter",()=>{l.style.transform="scale(1.05)",l.style.boxShadow="0 6px 20px rgba(217, 119, 6, 0.6)"}),l.addEventListener("mouseleave",()=>{l.style.transform="scale(1)",l.style.boxShadow="0 4px 14px rgba(217, 119, 6, 0.4)"}),l.addEventListener("click",()=>{i(),n.style.display="none",setTimeout(s,100)}))}var Xu=eo(((e,t)=>{var n=(function(){var i=String.fromCharCode,r="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",s="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$",o={};function l(a,u){if(!o[a]){o[a]={};for(var h=0;h<a.length;h++)o[a][a.charAt(h)]=h}return o[a][u]}var c={compressToBase64:function(a){if(a==null)return"";var u=c._compress(a,6,function(h){return r.charAt(h)});switch(u.length%4){default:case 0:return u;case 1:return u+"===";case 2:return u+"==";case 3:return u+"="}},decompressFromBase64:function(a){return a==null?"":a==""?null:c._decompress(a.length,32,function(u){return l(r,a.charAt(u))})},compressToUTF16:function(a){return a==null?"":c._compress(a,15,function(u){return i(u+32)})+" "},decompressFromUTF16:function(a){return a==null?"":a==""?null:c._decompress(a.length,16384,function(u){return a.charCodeAt(u)-32})},compressToUint8Array:function(a){for(var u=c.compress(a),h=new Uint8Array(u.length*2),d=0,p=u.length;d<p;d++){var _=u.charCodeAt(d);h[d*2]=_>>>8,h[d*2+1]=_%256}return h},decompressFromUint8Array:function(a){if(a==null)return c.decompress(a);for(var u=new Array(a.length/2),h=0,d=u.length;h<d;h++)u[h]=a[h*2]*256+a[h*2+1];var p=[];return u.forEach(function(_){p.push(i(_))}),c.decompress(p.join(""))},compressToEncodedURIComponent:function(a){return a==null?"":c._compress(a,6,function(u){return s.charAt(u)})},decompressFromEncodedURIComponent:function(a){return a==null?"":a==""?null:(a=a.replace(/ /g,"+"),c._decompress(a.length,32,function(u){return l(s,a.charAt(u))}))},compress:function(a){return c._compress(a,16,function(u){return i(u)})},_compress:function(a,u,h){if(a==null)return"";var d,p,_={},g={},m="",f="",S="",y=2,x=3,C=2,T=[],A=0,v=0,M;for(M=0;M<a.length;M+=1)if(m=a.charAt(M),Object.prototype.hasOwnProperty.call(_,m)||(_[m]=x++,g[m]=!0),f=S+m,Object.prototype.hasOwnProperty.call(_,f))S=f;else{if(Object.prototype.hasOwnProperty.call(g,S)){if(S.charCodeAt(0)<256){for(d=0;d<C;d++)A=A<<1,v==u-1?(v=0,T.push(h(A)),A=0):v++;for(p=S.charCodeAt(0),d=0;d<8;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1}else{for(p=1,d=0;d<C;d++)A=A<<1|p,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=0;for(p=S.charCodeAt(0),d=0;d<16;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1}y--,y==0&&(y=Math.pow(2,C),C++),delete g[S]}else for(p=_[S],d=0;d<C;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1;y--,y==0&&(y=Math.pow(2,C),C++),_[f]=x++,S=String(m)}if(S!==""){if(Object.prototype.hasOwnProperty.call(g,S)){if(S.charCodeAt(0)<256){for(d=0;d<C;d++)A=A<<1,v==u-1?(v=0,T.push(h(A)),A=0):v++;for(p=S.charCodeAt(0),d=0;d<8;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1}else{for(p=1,d=0;d<C;d++)A=A<<1|p,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=0;for(p=S.charCodeAt(0),d=0;d<16;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1}y--,y==0&&(y=Math.pow(2,C),C++),delete g[S]}else for(p=_[S],d=0;d<C;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1;y--,y==0&&(y=Math.pow(2,C),C++)}for(p=2,d=0;d<C;d++)A=A<<1|p&1,v==u-1?(v=0,T.push(h(A)),A=0):v++,p=p>>1;for(;;)if(A=A<<1,v==u-1){T.push(h(A));break}else v++;return T.join("")},decompress:function(a){return a==null?"":a==""?null:c._decompress(a.length,32768,function(u){return a.charCodeAt(u)})},_decompress:function(a,u,h){var d=[],p=4,_=4,g=3,m="",f=[],S,y,x,C,T,A,v,M={val:h(0),position:u,index:1};for(S=0;S<3;S+=1)d[S]=S;for(x=0,T=Math.pow(2,2),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;switch(x){case 0:for(x=0,T=Math.pow(2,8),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;v=i(x);break;case 1:for(x=0,T=Math.pow(2,16),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;v=i(x);break;case 2:return""}for(d[3]=v,y=v,f.push(v);;){if(M.index>a)return"";for(x=0,T=Math.pow(2,g),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;switch(v=x){case 0:for(x=0,T=Math.pow(2,8),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;d[_++]=i(x),v=_-1,p--;break;case 1:for(x=0,T=Math.pow(2,16),A=1;A!=T;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),x|=(C>0?1:0)*A,A<<=1;d[_++]=i(x),v=_-1,p--;break;case 2:return f.join("")}if(p==0&&(p=Math.pow(2,g),g++),d[v])m=d[v];else if(v===_)m=y+y.charAt(0);else return null;f.push(m),d[_++]=y+m.charAt(0),p--,y=m,p==0&&(p=Math.pow(2,g),g++)}}};return c})();typeof define=="function"&&define.amd?define(function(){return n}):typeof t<"u"&&t!=null?t.exports=n:typeof angular<"u"&&angular!=null&&angular.module("LZString",[]).factory("LZString",function(){return n})})),Jn=Xu(),fn=4096,ns=1;function qu(e){const t=Math.ceil(e.length/8),n=new Uint8Array(t);for(let r=0;r<e.length;r++)e[r]&&(n[r>>3]|=1<<7-(r&7));let i="";for(let r=0;r<n.length;r++)i+=String.fromCharCode(n[r]);return btoa(i)}function Yu(e,t){let n;try{n=atob(e)}catch{return new Array(t).fill(!1)}const i=[];for(let r=0;r<t;r++){const s=r>>3,o=7-(r&7);s<n.length?i.push((n.charCodeAt(s)&1<<o)!==0):i.push(!1)}return i}function ju(e,t=[]){const n=new Map;for(const o of t)n.set(o.name,o.defaultValue);const i={v:ns,vs:qu(e.visitedSlides),n:e.visitedSlides.length,cs:e.currentSlide,qs:Ku(e.quizScores),vr:Ju(e.variables,n),tf:e.triggersFired,lv:Qu(e.layerVisibility),et:Math.round(e.elapsedTime),mc:e.mandatoryCompleted||[]};let r=JSON.stringify(i),s=(0,Jn.compressToEncodedURIComponent)(r);if(s.length<=fn||(console.warn(`[StateCompressor] Budget exceeded (${s.length}/${fn}). Dropping triggersFired.`),i.tf=[],r=JSON.stringify(i),s=(0,Jn.compressToEncodedURIComponent)(r),s.length<=fn))return s;console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping quiz attempt counts.`);for(const o of Object.keys(i.qs))i.qs[o][2]=0;return r=JSON.stringify(i),s=(0,Jn.compressToEncodedURIComponent)(r),s.length<=fn||(console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping layer visibility.`),i.lv={},r=JSON.stringify(i),s=(0,Jn.compressToEncodedURIComponent)(r),s.length<=fn)||(console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping all custom variables. This may cause data loss.`),i.vr={},r=JSON.stringify(i),s=(0,Jn.compressToEncodedURIComponent)(r),s.length<=fn)?s:(console.error(`[StateCompressor] Cannot fit state within ${fn} chars even after full degradation (${s.length}). Truncating.`),s.slice(0,fn))}function Zu(e,t,n=[]){if(!e||e.trim()==="")return null;try{const i=(0,Jn.decompressFromEncodedURIComponent)(e);if(!i)return null;const r=JSON.parse(i);r.v!==ns&&console.warn(`[StateCompressor] State version mismatch: expected ${ns}, got ${r.v}. Attempting best-effort parse.`);const s={};for(const l of n)s[l.name]=l.defaultValue;for(const[l,c]of Object.entries(r.vr||{}))s[l]=c;const o={};for(const[l,c]of Object.entries(r.qs||{}))o[l]={score:c[0],maxScore:c[1],attempts:c[2]};return{visitedSlides:Yu(r.vs,r.n||t),currentSlide:r.cs||0,quizScores:o,variables:s,triggersFired:r.tf||[],layerVisibility:r.lv||{},elapsedTime:r.et||0,mandatoryCompleted:r.mc||[]}}catch(i){return console.error("[StateCompressor] Failed to decompress state:",i),null}}function is(e,t=[]){const n={};for(const i of t)n[i.name]=i.defaultValue;return{visitedSlides:new Array(e).fill(!1),currentSlide:0,quizScores:{},variables:n,triggersFired:[],layerVisibility:{},elapsedTime:0,mandatoryCompleted:[]}}function Ku(e){const t={};for(const[n,i]of Object.entries(e))(i.attempts>0||i.score>0)&&(t[n]=[i.score,i.maxScore,i.attempts]);return t}function Ju(e,t){const n={};for(const[i,r]of Object.entries(e)){const s=t.get(i);(s===void 0||r!==s)&&(n[i]=r)}return n}function Qu(e){const t={};for(const[n,i]of Object.entries(e))i&&(t[n]=i);return t}function bi(e){switch(e.type){case"slideEnter":return`slideEnter:${e.slideId}`;case"slideExit":return`slideExit:${e.slideId}`;case"quizSubmit":return`quizSubmit:${e.quizId}`;case"click":return`click:${e.targetId}`;case"variableChange":return`variableChange:${e.varName}`;case"timerElapsed":return`timerElapsed:${e.seconds}`;case"courseStart":return"courseStart";case"layerShown":return`layerShown:${e.layerId}`;case"layerHidden":return`layerHidden:${e.layerId}`}}function Lt(e,t){switch(e.kind){case"literal":return e.value;case"variable":return t.variables[e.varName]??"";case"quizScore":return t.quizScores[e.quizId]?.score??0;case"quizMaxScore":return t.quizScores[e.quizId]?.maxScore??0;case"quizAttempts":return t.quizScores[e.quizId]?.attempts??0}}function pn(e){if(typeof e=="number")return e;if(typeof e=="boolean")return e?1:0;const t=Number(e);return isNaN(t)?0:t}function Qn(e,t){switch(e.op){case"eq":return Lt(e.left,t)==Lt(e.right,t);case"neq":return Lt(e.left,t)!=Lt(e.right,t);case"gt":return pn(Lt(e.left,t))>pn(Lt(e.right,t));case"gte":return pn(Lt(e.left,t))>=pn(Lt(e.right,t));case"lt":return pn(Lt(e.left,t))<pn(Lt(e.right,t));case"lte":return pn(Lt(e.left,t))<=pn(Lt(e.right,t));case"and":return e.conditions.every(n=>Qn(n,t));case"or":return e.conditions.some(n=>Qn(n,t));case"not":return!Qn(e.condition,t);case"visited":return $u(e.slideId,t);case"scoreAbove":return(t.quizScores[e.quizId]?.score??0)>e.threshold;case"scoreBelow":return(t.quizScores[e.quizId]?.score??0)<e.threshold;case"allSlidesVisited":return t.visitedSlides.every(n=>n);case"layerVisible":return t.layerVisibility[e.layerId]===!0}}function $u(e,t){const n=Number(e);return!isNaN(n)&&n>=0&&n<t.visitedSlides.length?t.visitedSlides[n]:!1}var eh=class{constructor(e,t){this.rulesById=new Map,this.subscriptions=new Map,this.slideIdToIndex=new Map,this.slideIdToIndex=t??new Map;for(const n of e){this.rulesById.set(n.id,n);const i=bi(n.event),r=this.subscriptions.get(i)||[];r.push(n.id),this.subscriptions.set(i,r)}}dispatch(e,t){const n=bi(e),i=this.subscriptions.get(n);if(!i||i.length===0)return[];const r=[],s=new Set(t.triggersFired);for(const o of i){const l=this.rulesById.get(o);if(l&&!(l.oneShot&&s.has(l.id))){if(l.condition){const c=this.resolveStateSlideIds(t);if(!Qn(l.condition,c))continue}r.push(...l.actions)}}return r}getMatchingRuleIds(e,t){const n=bi(e),i=this.subscriptions.get(n);if(!i)return[];const r=[],s=new Set(t.triggersFired);for(const o of i){const l=this.rulesById.get(o);if(l&&!(l.oneShot&&s.has(l.id))){if(l.condition){const c=this.resolveStateSlideIds(t);if(!Qn(l.condition,c))continue}r.push(l.id)}}return r}resolveStateSlideIds(e){return this.slideIdToIndex.size===0,e}getRule(e){return this.rulesById.get(e)}get ruleCount(){return this.rulesById.size}};function th(e,t,n){const i=new Set(t.triggersFired),r=bi(e),s=[],o=[];for(const l of n)bi(l.event)===r&&(l.oneShot&&i.has(l.id)||l.condition&&!Qn(l.condition,t)||(s.push(...l.actions),o.push(l.id)));return{actions:s,firedRuleIds:o}}var nh=class{constructor(e,t){this.rules=e,this.engine=new eh(e,t)}async dispatch(e,t){return this.dispatchSync(e,t)}dispatchSync(e,t){return th(e,t,this.rules)}get isUsingWorker(){return!1}dispose(){}},ih=/____/g;function rh(e){const t=String(e||"").match(ih);return t?t.length:0}function sh(e){const t=Array.isArray(e.answers)?e.answers.length:0,n=Math.max(t,rh(e.question||""),1),i=Array.isArray(e.answers)&&e.answers.length>0?e.answers:[e.answer||""];return Array.from({length:n},(r,s)=>String(i[s]??""))}function ah(e){return String(e).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function oh(e,t=30){if(!e)return"#f0f0f0";let n=!1;e[0]==="#"&&(e=e.slice(1),n=!0);const i=parseInt(e,16);let r=(i>>16)-t;r<0&&(r=0);let s=(i>>8&255)-t;s<0&&(s=0);let o=(i&255)-t;return o<0&&(o=0),(n?"#":"")+(o|s<<8|r<<16).toString(16).padStart(6,"0")}var lh=class{constructor(){this.slideIdToIndex=new Map,this.autoCommitInterval=null,this.startTime=0,this.mandatoryIds=new Set,this.lmsMasteryScore=null,this.sessionFinished=!1,this.sidebarCollapsed=!1,this.bgAudioElement=null,this.bgAudioPausedByMedia=!1,this.scorm=new ro}async boot(e){this.course=e,this.course.slides.forEach((r,s)=>{this.slideIdToIndex.set(r.id,s)}),await new Promise(r=>setTimeout(r,50)),this.scorm.initialize();const t=this.course.slides.length;if(this.scorm.isConnected){const r=this.scorm.getValue("cmi.student_data.mastery_score"),s=parseFloat(r);this.lmsMasteryScore=!isNaN(s)&&s>0?s:null,this.lmsMasteryScore!==null?console.info(`[Runtime] LMS mastery score override: ${this.lmsMasteryScore}% (course default: ${this.course.policy?.passingScore??0}%)`):console.info(`[Runtime] No LMS mastery score returned from cmi.student_data.mastery_score (raw: ${JSON.stringify(r)}, LMS error: ${this.scorm.lastError.code||"0"}) — using course policy: ${this.course.policy?.passingScore??0}%`);const o=Zu(this.scorm.getValue("cmi.suspend_data"),t,this.course.variables);let l=!1;if(o)this.state=o,console.info("[Runtime] Resumed from suspend_data at slide",this.state.currentSlide),(this.state.currentSlide>0||Object.keys(this.state.visitedSlides).length>1)&&(l=!0);else{this.state=is(t,this.course.variables);const a=this.scorm.getValue("cmi.core.lesson_location"),u=parseInt(a,10);!isNaN(u)&&u>0&&u<t?(this.state.currentSlide=u,console.info("[Runtime] suspend_data absent/corrupt — restored slide from lesson_location:",u),l=!0):console.info("[Runtime] Fresh start — no saved state found")}if(l){const a=document.getElementById("cf-resume-prompt"),u=document.getElementById("cf-prompt-resume-btn"),h=document.getElementById("cf-prompt-restart-btn"),d=document.getElementById("cf-prompt-title");if(d&&this.course.title&&(d.textContent=this.course.title),a&&u&&h&&(a.style.display="flex",await new Promise(p=>{u.onclick=()=>{a.style.display="none",p("resume")},h.onclick=()=>{a.style.display="none",p("restart")}})==="restart")){this.restartCourse(),this.setupPostBootListeners();return}}const c=this.scorm.getValue("cmi.core.lesson_status");(!c||c==="not attempted"||c==="")&&(this.scorm.setValue("cmi.core.lesson_status","incomplete"),this.scorm.commit())}else this.state=is(t,this.course.variables),console.info("[Runtime] Offline mode — no LMS connected");if(this.scorm.isConnected){const r=this.scorm.getValue("cmi.core.lesson_mode");r&&console.info(`[Runtime] Lesson mode: ${r}`)}for(const r of this.course.slides)for(const s of r.layers)for(const o of s.components)(o.type==="quiz"||o.type==="video"||o.type==="audio"||o.type==="interactive-video"||o.type==="storyline-video")&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="true_false"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="fill_blanks"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="multi_select"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="matching"&&o.mandatory&&this.mandatoryIds.add(o.id);this.dispatcher=new nh(this.course.triggers,this.slideIdToIndex);try{sessionStorage.getItem("cf-sidebar-collapsed")==="1"&&(this.sidebarCollapsed=!0)}catch{}this.startTime=Date.now()-this.state.elapsedTime*1e3,this.setupPostBootListeners(),this.persistState(),await this.fireTrigger({type:"courseStart"});const n=this.course.slides[this.state.currentSlide];n&&await this.fireTrigger({type:"slideEnter",slideId:n.id}),this.registerKeyboardNav(),console.info(`[Runtime] CourseForge runtime booted — ${t} slides, ${this.course.triggers.length} triggers, Worker: ${this.dispatcher.isUsingWorker}`),this.renderSidebar(),this.bindNavigationButtons();const i=document.getElementById("cf-sidebar-toggle");i&&i.addEventListener("click",()=>this.toggleSidebar()),this.applySidebarState(),this.checkCompletion()}setupPostBootListeners(){if(this.autoCommitInterval)return;this.autoCommitInterval=setInterval(()=>{this.persistState()},6e4);const e=()=>{this.sessionFinished||(this.sessionFinished=!0,this.persistState(),this.scorm.isConnected&&this.scorm.finish())};window.addEventListener("pagehide",e),window.addEventListener("beforeunload",e),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&!this.sessionFinished&&this.persistState()}),this.state.visitedSlides[this.state.currentSlide]=!0,this.renderSlide(this.state.currentSlide),this.registerMediaListeners()}bindNavigationButtons(){const e=document.getElementById("cf-prev-btn"),t=document.getElementById("cf-next-btn"),n=document.getElementById("cf-restart-btn");e&&!e.dataset.bound&&(e.dataset.bound="true",e.addEventListener("click",()=>{this.prevSlide()})),t&&!t.dataset.bound&&(t.dataset.bound="true",t.addEventListener("click",()=>{this.nextSlide()})),n&&!n.dataset.bound&&(n.dataset.bound="true",n.addEventListener("click",()=>{this.restartCourse()}))}restartCourse(){const e=this.course.slides.length;this.state=is(e,this.course.variables),this.startTime=Date.now(),this.sessionFinished=!1,this.state.visitedSlides[0]=!0,this.renderSlide(0),this.renderSidebar(),this.persistState(),this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status","incomplete"),this.scorm.setValue("cmi.core.score.raw","0"),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.setValue("cmi.core.lesson_location","0"),this.scorm.commit()),this.fireTrigger({type:"courseStart"}).then(()=>{const t=this.course.slides[0];t&&this.fireTrigger({type:"slideEnter",slideId:t.id})}),this.renderFeedback("Course restarted from the beginning.","info")}registerMediaListeners(){const e=()=>{!Array.from(document.querySelectorAll("video, audio")).some(t=>{const n=t;return n!==this.bgAudioElement&&!n.paused&&!n.ended})&&this.bgAudioElement&&this.bgAudioPausedByMedia&&(this.bgAudioElement.play().catch(t=>console.warn("Auto-resume failed",t)),this.bgAudioPausedByMedia=!1)};document.addEventListener("play",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&this.bgAudioElement&&!this.bgAudioElement.paused&&(this.bgAudioElement.pause(),this.bgAudioPausedByMedia=!0)},!0),document.addEventListener("pause",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&setTimeout(e,50)},!0),document.addEventListener("ended",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&setTimeout(e,50)},!0)}async goToSlide(e){const t=typeof e=="string"?this.slideIdToIndex.get(e)??-1:e;if(t<0||t>=this.course.slides.length){console.warn(`[Runtime] Invalid slide: ${e}`);return}const n=this.course.slides[t];if(n&&n.locked)for(let s=0;s<t;s++){const o=this.course.slides[s],l=!!this.state.visitedSlides[s],c=this.areMandatoryItemsComplete(o);if(!l||!c){this.renderFeedback(`Slide "${n.title||`Slide ${t+1}`}" is locked until all previous slides are completed.`,"info");return}}if(t>this.state.currentSlide)for(let s=this.state.currentSlide;s<t;s++){const o=this.course.slides[s];if(o&&!this.areMandatoryItemsComplete(o)){this.renderFeedback("Please complete all mandatory items on intermediate slides","info");return}}const i=this.course.slides[this.state.currentSlide];i&&await this.fireTrigger({type:"slideExit",slideId:i.id}),this.state.currentSlide=t,this.state.visitedSlides[t]=!0,this.renderSlide(t),this.renderSidebar(),this.persistState();const r=this.course.slides[t];r&&await this.fireTrigger({type:"slideEnter",slideId:r.id})}async nextSlide(){const e=this.state.currentSlide+1;e<this.course.slides.length&&await this.goToSlide(e)}async prevSlide(){const e=this.state.currentSlide-1;e>=0&&await this.goToSlide(e)}async fireTrigger(e){const t=await this.dispatcher.dispatch(e,this.state);for(const n of t.firedRuleIds)this.course.triggers.find(i=>i.id===n)?.oneShot&&!this.state.triggersFired.includes(n)&&this.state.triggersFired.push(n);for(const n of t.actions)await this.executeAction(n)}async executeAction(e){switch(e.type){case"goToSlide":await this.goToSlide(e.slideId);break;case"nextSlide":await this.nextSlide();break;case"prevSlide":await this.prevSlide();break;case"setVariable":{const t=this.state.variables[e.varName];this.state.variables[e.varName]=e.value,t!==e.value&&await this.fireTrigger({type:"variableChange",varName:e.varName});break}case"incrementVariable":{const t=Number(this.state.variables[e.varName]??0)+e.amount;this.state.variables[e.varName]=t,await this.fireTrigger({type:"variableChange",varName:e.varName});break}case"showLayer":this.state.layerVisibility[e.layerId]=!0,this.renderLayerVisibility(),await this.fireTrigger({type:"layerShown",layerId:e.layerId});break;case"hideLayer":this.state.layerVisibility[e.layerId]=!1,this.renderLayerVisibility(),await this.fireTrigger({type:"layerHidden",layerId:e.layerId});break;case"toggleLayer":{const t=this.state.layerVisibility[e.layerId]??!1;this.state.layerVisibility[e.layerId]=!t,this.renderLayerVisibility(),t?await this.fireTrigger({type:"layerHidden",layerId:e.layerId}):await this.fireTrigger({type:"layerShown",layerId:e.layerId});break}case"setStatus":this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status",e.status),this.scorm.commit());break;case"setScore":this.scorm.isConnected&&(this.scorm.setValue("cmi.core.score.raw",String(e.score)),this.scorm.setValue("cmi.core.score.max",String(e.maxScore)),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit());break;case"showFeedback":this.renderFeedback(e.message,e.feedbackType);break}}async submitQuiz(e,t){let n=null;for(const o of this.course.slides)for(const l of o.layers)for(const c of l.components)c.type==="quiz"&&c.id===e&&(n=c);if(!n||n.type!=="quiz"){console.warn(`[Runtime] Quiz not found: ${e}`);return}const i=t===n.correctAnswer,r=this.state.quizScores[e]||{score:0,maxScore:1,attempts:0};this.state.quizScores[e]={score:i?1:0,maxScore:1,attempts:r.attempts+1},await this.fireTrigger({type:"quizSubmit",quizId:e});const s=n.feedback;this.renderFeedback(i?s.correct:s.incorrect,i?"correct":"incorrect"),this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)&&this.state.mandatoryCompleted.push(e),this.persistState(),this.reportScore()}async submitGenericQuiz(e,t){const n=this.state.quizScores[e]||{score:0,maxScore:1,attempts:0};if(this.state.quizScores[e]={score:t,maxScore:1,attempts:n.attempts+1},await this.fireTrigger({type:"quizSubmit",quizId:e}),this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)){this.state.mandatoryCompleted.push(e);const i=document.getElementById(`mandatory-badge-${e}`);i&&(i.textContent="✓ COMPLETED",i.style.background="#052e16",i.style.color="#4ade80",i.style.borderColor="#166534")}this.persistState(),this.reportScore()}toggleSidebar(){this.sidebarCollapsed=!this.sidebarCollapsed,this.applySidebarState();try{sessionStorage.setItem("cf-sidebar-collapsed",this.sidebarCollapsed?"1":"0")}catch{}}applySidebarState(){const e=document.getElementById("cf-sidebar"),t=document.getElementById("cf-sidebar-toggle");e&&e.classList.toggle("sidebar-collapsed",this.sidebarCollapsed),t&&t.setAttribute("aria-expanded",this.sidebarCollapsed?"false":"true")}renderSidebar(){if(!document.getElementById("cf-sidebar"))return;const e=document.getElementById("cf-sidebar-progress-text"),t=document.getElementById("cf-sidebar-progress-bar"),n=document.getElementById("cf-sidebar-menu");if(!e||!t||!n)return;const i=this.state.visitedSlides.filter(Boolean).length,r=Math.round(i/this.course.slides.length*100);e.textContent=`${r}% COMPLETE`,t.style.width=`${r}%`,n.innerHTML="",this.course.slides.forEach((s,o)=>{const l=document.createElement("div");l.className="cf-rt-menu-item";const c=o===this.state.currentSlide,a=!!this.state.visitedSlides[o],u=this.areMandatoryItemsComplete(s);let h=!1;if(s.locked)for(let _=0;_<o;_++){const g=this.course.slides[_],m=!!this.state.visitedSlides[_],f=this.areMandatoryItemsComplete(g);if(!m||!f){h=!0;break}}c&&l.classList.add("active"),h?l.classList.add("locked-slide"):a&&u?l.classList.add("completed"):a||l.classList.add("locked"),l.onclick=()=>this.goToSlide(o);const d=document.createElement("div");d.className="cf-rt-menu-item-icon",h&&(d.innerHTML='<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: #a1a1aa;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>');const p=document.createElement("div");p.className="cf-rt-menu-item-title",p.textContent=s.title||`Slide ${o+1}`,l.appendChild(d),l.appendChild(p),n.appendChild(l)})}areMandatoryItemsComplete(e){for(const t of e.layers)for(const n of t.components)if(this.mandatoryIds.has(n.id)&&!this.state.mandatoryCompleted.includes(n.id))return!1;return!0}markMandatoryComplete(e){if(this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)){this.state.mandatoryCompleted.push(e),this.persistState();const t=document.getElementById(`mandatory-badge-${e}`);t&&(t.textContent="✓ COMPLETED",t.style.background="#052e16",t.style.color="#4ade80",t.style.borderColor="#166534")}}calculateScore(){const e=new Set(["quiz","true_false","fill_blanks","multi_select","matching"]);let t=0,n=0;for(const r of this.course.slides)for(const s of r.layers)for(const o of s.components)if(e.has(o.type)){const l=o.marks,c=typeof l=="number"&&l>0?l:1;t+=c;const a=this.state.quizScores[o.id];if(a){const u=typeof a.maxScore=="number"&&a.maxScore>0?a.maxScore:1,h=Math.max(0,Math.min(1,a.score/u));n+=c*h}}if(t===0)return{raw:100,max:100,pct:100};const i=Math.round(n/t*100);return{raw:n,max:t,pct:i}}reportScore(){if(!this.scorm.isConnected)return;const{pct:e}=this.calculateScore();this.scorm.setValue("cmi.core.score.raw",String(e)),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit()}checkCompletion(e=!1){if(!e)return;const t=[...this.mandatoryIds].every(i=>this.state.mandatoryCompleted.includes(i)),n=this.state.visitedSlides.every(i=>i===!0);if(t&&n){const{raw:i,max:r,pct:s}=this.calculateScore(),o=this.lmsMasteryScore??this.course.policy?.passingScore??0,l=s>=o;let c;if(l)c="passed";else if(e)c="failed";else return;this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status",c),this.scorm.setValue("cmi.core.score.raw",String(s)),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit()),console.info(`[Runtime] Course marked as ${c} — ${i}/${r} marks (${s}%, pass mark: ${o}%, source: ${this.lmsMasteryScore!==null?"LMS":"course policy"}).`)}}persistState(){if(this.state.elapsedTime=Math.round((Date.now()-this.startTime)/1e3),!this.scorm.isConnected)return;const e=ju(this.state,this.course.variables),t=this.scorm.setValue("cmi.suspend_data",e);this.scorm.setValue("cmi.core.lesson_location",String(this.state.currentSlide));const n=this.state.elapsedTime,i=Math.floor(n/3600),r=Math.floor(n%3600/60),s=n%60,o=`${String(i).padStart(4,"0")}:${String(r).padStart(2,"0")}:${String(s).padStart(2,"0")}.00`;this.scorm.setValue("cmi.core.session_time",o);const l=this.scorm.commit();console.debug(`[Runtime] persistState: suspend_data=${e.length}ch, slide=${this.state.currentSlide}, sdOk=${t}, committed=${l}`)}showAudioUnlockOverlay(){if(document.getElementById("cf-audio-unlock"))return;const e=document.createElement("div");e.id="cf-audio-unlock",e.style.cssText=`
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(5px);
      display: flex; align-items: center; justify-content: center;
      flex-direction: column; color: white; font-family: sans-serif;
    `;const t=document.createElement("button");t.innerHTML="▶ Start Course / Enable Audio",t.style.cssText=`
      background: #c0392b; color: white; border: none;
      padding: 16px 32px; font-size: 18px; font-weight: bold;
      border-radius: 8px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      transition: transform 0.2s, background 0.2s;
    `,t.onmouseover=()=>t.style.background="#8b1a1a",t.onmouseout=()=>t.style.background="#c0392b",t.addEventListener("click",()=>{this.bgAudioElement&&this.bgAudioElement.play().catch(i=>console.warn("Still blocked after interaction:",i)),e.remove()}),e.appendChild(t);const n=document.createElement("p");n.textContent="Your browser requires you to click before audio can play.",n.style.cssText="margin-top: 16px; font-size: 14px; color: #a1a1aa;",e.appendChild(n),document.body.appendChild(e)}getContrastColor(e){if(!e)return"#ffffff";if(e.indexOf("gradient")!==-1){const r=e.match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}/);if(r)e=r[0];else return"#ffffff"}if(e[0]!=="#")return"#ffffff";let t=0,n=0,i=0;if(e.length===4)t=parseInt(e[1]+e[1],16),n=parseInt(e[2]+e[2],16),i=parseInt(e[3]+e[3],16);else if(e.length===7)t=parseInt(e.substring(1,3),16),n=parseInt(e.substring(3,5),16),i=parseInt(e.substring(5,7),16);else return"#ffffff";return(t*299+n*587+i*114)/1e3>=128?"#111112":"#ffffff"}renderSlide(e){const t=this.course.slides[e];if(!t)return;const n=document.getElementById("cf-slide-container");if(!n)return;let i="#18181b";const r=t.background;r?r.type==="color"&&r.value?(i=r.value,r.value.indexOf("gradient")!==-1?(n.style.backgroundImage=r.value,n.style.backgroundColor="transparent"):(n.style.backgroundColor=r.value,n.style.backgroundImage="none")):r.type==="image"&&r.value&&(n.style.backgroundColor="#18181b",n.style.backgroundImage=`url("${r.value}")`,n.style.backgroundSize="cover",n.style.backgroundPosition="center"):(n.style.backgroundColor="#18181b",n.style.backgroundImage="none"),n.style.color=this.getContrastColor(i);const s=t.bgAudio,o=s?s.src||s.url:null,l=()=>{this.bgAudioElement&&this.bgAudioElement.play().catch(c=>{console.warn("Background audio play blocked:",c),c.name==="NotAllowedError"&&this.showAudioUnlockOverlay()})};if(o){this.bgAudioElement||(this.bgAudioElement=document.createElement("audio"),this.bgAudioElement.loop=!0);const c=new URL(o,window.location.href).href;this.bgAudioElement.src!==c&&(this.bgAudioElement.pause(),this.bgAudioElement.src=c,this.bgAudioElement.currentTime=0)}else this.bgAudioElement&&(this.bgAudioElement.pause(),this.bgAudioElement.removeAttribute("src"),this.bgAudioElement.load());this.bgAudioPausedByMedia=!1,this.bgAudioElement&&this.bgAudioElement.src&&l(),n.innerHTML="";for(const c of t.layers){const a=document.createElement("div");a.className="cf-rt-layer",a.id=`layer-${c.id}`,a.dataset.layerId=c.id;const u=this.state.layerVisibility[c.id]??c.visible;a.style.display=u?"block":"none";for(const h of c.components){const d=this.renderComponent(h);d&&a.appendChild(d)}n.appendChild(a)}this.updateNavUI(e)}getEmbeddableVideoSrc(e,t){if(!e||t!=="youtube"&&t!=="vimeo")return e;try{const n=new URL(e,window.location.href),i=n.hostname.replace(/^www\./,"").toLowerCase(),r=n.pathname.replace(/^\/+/,"");if(t==="youtube"){let s="";if(i==="youtu.be"?s=r.split("/")[0]:r==="watch"?s=n.searchParams.get("v")||"":(r.startsWith("embed/")||r.startsWith("shorts/")||r.startsWith("live/"))&&(s=r.split("/")[1]||""),/^[A-Za-z0-9_-]{11}$/.test(s))return`https://www.youtube.com/embed/${s}?rel=0`}if(t==="vimeo"){const s=r.match(/\d+/);if(s)return`https://player.vimeo.com/video/${s[0]}`}}catch{return e}return e}getAnimationFrames(e){switch(e){case"fade-in":return[{opacity:0},{opacity:1}];case"fade-in-up":return[{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"translateY(0)"}];case"slide-in-left":return[{opacity:0,transform:"translateX(-30px)"},{opacity:1,transform:"translateX(0)"}];case"slide-in-right":return[{opacity:0,transform:"translateX(30px)"},{opacity:1,transform:"translateX(0)"}];case"slide-in-up":return[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"translateY(0)"}];case"slide-in-down":return[{opacity:0,transform:"translateY(-30px)"},{opacity:1,transform:"translateY(0)"}];case"zoom-in":return[{opacity:0,transform:"scale(0.95)"},{opacity:1,transform:"scale(1)"}];case"zoom-out":return[{opacity:0,transform:"scale(1.05)"},{opacity:1,transform:"scale(1)"}];case"flip-in":return[{opacity:0,transform:"perspective(400px) rotateX(90deg)"},{opacity:1,transform:"perspective(400px) rotateX(0deg)"}];case"bounce-in":return[{opacity:0,transform:"scale(0.3)"},{opacity:1,transform:"scale(1.05)",offset:.5},{opacity:1,transform:"scale(0.9)",offset:.7},{opacity:1,transform:"scale(1)"}];default:return null}}applyComponentAnimation(e,t,n){if(!t||t==="none"){e.style.opacity="1";return}const i=this.getAnimationFrames(t);if(!i){e.style.opacity="1";return}const r=Math.max(0,n||0)*1e3;e.style.opacity="0",requestAnimationFrame(()=>{if(typeof e.animate=="function"){const s=e.animate(i,{duration:600,delay:r,easing:"ease-out",fill:"forwards"});s.onfinish=()=>{e.style.opacity="1"},s.oncancel=()=>{e.style.opacity="1"}}else e.style.animationDelay=`${n||0}s`,e.classList.add(`animate-${t}`),setTimeout(()=>{e.style.opacity="1"},r+650)})}renderComponent(e){const t=document.createElement("div"),n=e.animation||"none";t.className="cf-rt-component",t.id=`comp-${e.id}`;const i=e.animationDelay||0,r=e.blockFormat;if(r){if(r.bgColor&&r.bgColor!=="none"){const s=r.bgOpacity!==void 0?r.bgOpacity:1;let o=r.bgColor.replace("#","");o.length===3&&(o=o.split("").map(u=>u+u).join(""));let l=255,c=255,a=255;o.length===6&&(l=parseInt(o.substring(0,2),16),c=parseInt(o.substring(2,4),16),a=parseInt(o.substring(4,6),16)),t.style.background=`rgba(${l},${c},${a},${s})`}r.bgImage&&(t.style.backgroundImage=`url('${r.bgImage}')`,t.style.backgroundSize=r.bgImageSize||"cover",t.style.backgroundPosition="center",t.style.backgroundRepeat="no-repeat"),(r.paddingV!==void 0||r.paddingH!==void 0)&&(t.style.padding=`${r.paddingV??10}px ${r.paddingH??12}px`),r.borderRadius!==void 0&&(t.style.borderRadius=`${r.borderRadius}px`),r.borderWidth&&r.borderWidth>0&&(t.style.border=`${r.borderWidth}px solid ${r.borderColor||"#e8c8c8"}`),r.width&&r.width!=="100%"&&(t.style.width=r.width,t.style.marginLeft="auto",t.style.marginRight="auto"),r.minHeight&&r.minHeight>0&&(t.style.minHeight=`${r.minHeight}px`)}switch(e.type){case"text":{const s=document.createElement("div");s.className="cf-rt-text",s.innerHTML=e.content,t.appendChild(s);break}case"heading":{const s=`h${e.level||2}`,o=document.createElement(s);o.className="cf-rt-heading",o.innerHTML=e.content,t.appendChild(o);break}case"image":{t.style.textAlign="center";const s=document.createElement("img");if(s.className="cf-rt-image",s.src=e.src,s.alt=e.alt||"",s.loading="lazy",s.style.width=e.width||"100%",t.appendChild(s),e.caption){const o=document.createElement("div");o.style.marginTop="8px",o.style.fontSize="14px",o.style.color="#a1a1aa",o.textContent=e.caption,t.appendChild(o)}break}case"image-hotspot":{t.style.position="relative",t.style.display="inline-block",t.style.width="100%";const s=document.createElement("img");s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.display="block",t.appendChild(s);let o=null,l=null;const c=()=>{l&&(l.remove(),l=null),o=null};(e.hotspots||[]).forEach(a=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${a.x}%`,u.style.top=`${a.y}%`,u.style.width="24px",u.style.height="24px",u.style.backgroundColor="#b91c1c",u.style.borderRadius="50%",u.style.border="2px solid white",u.style.transform="translate(-50%, -50%)",u.style.cursor="pointer",u.style.zIndex="10",u.onclick=h=>{if(h.stopPropagation(),o===a.id)c();else{c(),o=a.id,l=document.createElement("div"),l.style.position="absolute",l.style.top=`${a.y}%`,l.style.left=`${a.x}%`,l.style.transform=`translate(${a.x>50?"-105%":"5%"}, ${a.y>50?"-105%":"5%"})`,l.style.background=a.popupColor||"#000",l.style.border="1px solid #404040",l.style.color="#fff",l.style.padding="1rem",l.style.borderRadius="6px",l.style.zIndex="50",l.style.minWidth="250px",l.style.maxWidth="300px";const d=document.createElement("div");d.style.display="flex",d.style.justifyContent="space-between",d.style.alignItems="center",d.style.marginBottom="0.5rem";const p=document.createElement("h4");p.style.margin="0",p.style.fontSize="1.1rem",p.textContent=a.title;const _=document.createElement("button");_.textContent="X",_.style.background="transparent",_.style.border="none",_.style.color="#a3a3a3",_.style.cursor="pointer",_.onclick=c,d.appendChild(p),d.appendChild(_);const g=document.createElement("p");g.style.margin="0",g.style.fontSize="0.9rem",g.style.lineHeight="1.5",g.textContent=a.content,l.appendChild(d),l.appendChild(g),t.appendChild(l)}},t.appendChild(u)});break}case"360-image-hotspot":{t.style.position="relative",t.style.display="block",t.style.width="100%",t.style.borderRadius="8px",t.style.overflow="hidden";const s=document.createElement("div");s.style.width="100%",s.style.height="400px",s.style.position="relative",s.style.background="#000000",s.style.cursor="grab",t.appendChild(s);const o=document.createElement("button");o.type="button",o.style.position="absolute",o.style.top="12px",o.style.right="12px",o.style.background="rgba(0,0,0,0.6)",o.style.border="1px solid rgba(255,255,255,0.15)",o.style.color="#fff",o.style.borderRadius="4px",o.style.width="32px",o.style.height="32px",o.style.cursor="pointer",o.style.zIndex="30",o.style.display="flex",o.style.alignItems="center",o.style.justifyContent="center",o.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',s.appendChild(o);let l=0,c=!1,a=0,u=0;o.onclick=I=>{I.stopPropagation(),l=0};const h=new Ul,d=new It(75,1,1,1100),p=new ku({antialias:!0,alpha:!0});p.setPixelRatio(Math.min(window.devicePixelRatio,2)),p.setSize(800,400),s.appendChild(p.domElement);const _=new Yl(500,60,40);_.scale(-1,1,1);const g=new kr({color:2236962,side:2}),m=new Vt(_,g);h.add(m);const f=new hc,S=e.src||e.imageUrl||"";S&&f.load(S,I=>{g.color.setHex(16777215),g.map=I,g.needsUpdate=!0});const y=I=>{c=!0,a=I.clientX,I.clientY,u=l,s.style.cursor="grabbing"},x=I=>{if(!c)return;const Y=I.clientX-a;l=u-Y*.15},C=()=>{c=!1,s.style.cursor="grab"};s.addEventListener("mousedown",y),window.addEventListener("mousemove",x),window.addEventListener("mouseup",C);const T=I=>{I.touches.length===1&&(c=!0,a=I.touches[0].clientX,I.touches[0].clientY,u=l)},A=I=>{if(!c||I.touches.length!==1)return;const Y=I.touches[0].clientX-a;l=u-Y*.2};s.addEventListener("touchstart",T),window.addEventListener("touchmove",A,{passive:!0}),window.addEventListener("touchend",C);let v=null,M=null;const X=()=>{M&&(M.remove(),M=null),v=null};let R;const H=e.hotspots||[],q={};H.forEach(I=>{const Y=document.createElement("button");Y.type="button",Y.setAttribute("aria-label",I.title||"Hotspot"),Y.style.position="absolute",Y.style.width="24px",Y.style.height="24px",Y.style.backgroundColor=I.popupColor||"#b91c1c",Y.style.borderRadius="50%",Y.style.border="2px solid white",Y.style.transform="translate(-50%, -50%)",Y.style.cursor="pointer",Y.style.zIndex="20",Y.style.padding="0",Y.style.display="none",Y.onclick=$=>{if($.stopPropagation(),v===I.id){X();return}X(),v=I.id,M=document.createElement("div"),M.style.position="absolute",M.style.bottom="16px",M.style.left="50%",M.style.transform="translateX(-50%)",M.style.minWidth="260px",M.style.maxWidth="340px",M.style.background=I.popupColor||"#000000",M.style.border="1px solid rgba(255,255,255,0.15)",M.style.color="#fff",M.style.padding="12px 16px",M.style.borderRadius="6px",M.style.zIndex="40",M.style.boxShadow="0 8px 24px rgba(0,0,0,0.4)";const ne=document.createElement("div");ne.style.display="flex",ne.style.justifyContent="space-between",ne.style.alignItems="center",ne.style.marginBottom="0.4rem";const pe=document.createElement("h4");pe.style.margin="0",pe.style.fontSize="0.95rem",pe.style.fontWeight="bold",pe.textContent=I.title||"Hotspot";const me=document.createElement("button");me.type="button",me.innerHTML="&times;",me.style.background="transparent",me.style.border="none",me.style.color="#a3a3a3",me.style.fontSize="18px",me.style.cursor="pointer",me.onclick=X,ne.appendChild(pe),ne.appendChild(me);const K=document.createElement("p");K.style.margin="0",K.style.fontSize="0.8rem",K.style.opacity="0.85",K.style.lineHeight="1.45",K.style.whiteSpace="pre-wrap",K.textContent=I.content||"",M.appendChild(ne),M.appendChild(K),s.appendChild(M)},s.appendChild(Y),q[I.id]=Y});const B=()=>{R=requestAnimationFrame(B);const I=Ri.degToRad(90),Y=Ri.degToRad(l),$=new k;$.x=Math.sin(I)*Math.cos(Y),$.y=Math.cos(I),$.z=Math.sin(I)*Math.sin(Y),d.lookAt($),p.render(h,d);const ne=s.clientWidth,pe=400;H.forEach(me=>{const K=q[me.id];if(!K)return;const ve=Ri.degToRad(90-me.pitch),W=Ri.degToRad(me.yaw),ee=new k;if(ee.x=Math.sin(ve)*Math.cos(W),ee.y=Math.cos(ve),ee.z=Math.sin(ve)*Math.sin(W),ee.multiplyScalar(500),ee.project(d),ee.z>1)K.style.display="none";else{K.style.display="block";const ge=(ee.x*.5+.5)*ne,ce=(ee.y*-.5+.5)*pe;K.style.left=`${ge}px`,K.style.top=`${ce}px`}})};B();const U=new ResizeObserver(I=>{for(const Y of I){const $=Y.contentRect.width||s.clientWidth;$>0&&(d.aspect=$/400,d.updateProjectionMatrix(),p.setSize($,400))}});U.observe(s);const V=new MutationObserver(()=>{document.body.contains(s)||(cancelAnimationFrame(R),U.disconnect(),window.removeEventListener("mousemove",x),window.removeEventListener("mouseup",C),window.removeEventListener("touchmove",A),window.removeEventListener("touchend",C),_.dispose(),g.map&&g.map.dispose(),g.dispose(),p.dispose(),V.disconnect())});V.observe(document.body,{childList:!0,subtree:!0});break}case"canvas":{const s={"arrow-right":{type:"path",d:"M10,30 L65,30 L65,15 L90,50 L65,85 L65,70 L10,70 Z"},"arrow-up":{type:"path",d:"M30,90 L30,45 L15,45 L50,10 L85,45 L70,45 L70,90 Z"},star:{type:"polygon",points:"50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35"},hexagon:{type:"polygon",points:"50,2 93,26 93,74 50,98 7,74 7,26"},diamond:{type:"polygon",points:"50,2 98,50 50,98 2,50"},pentagon:{type:"polygon",points:"50,3 97,36 79,95 21,95 3,36"},"speech-bubble":{type:"path",d:"M10,10 Q10,2 18,2 L82,2 Q90,2 90,10 L90,62 Q90,70 82,70 L38,70 L20,88 L24,70 L18,70 Q10,70 10,62 Z"},banner:{type:"path",d:"M5,20 L95,20 Q98,50 95,80 L5,80 Q2,50 5,20 Z"}},o=document.createElement("div");o.style.position="relative",o.style.width="100%",o.style.minHeight="420px",o.style.aspectRatio=e.aspectRatio||"16 / 10",o.style.overflow="hidden",o.style.zIndex="1",o.style.borderRadius="12px",o.style.background=e.canvasBg||"#ffffff",o.style.boxShadow="inset 0 0 0 1px rgba(17,24,39,0.06)";const l=new ResizeObserver(a=>{if(!o.isConnected){l.disconnect();return}for(const u of a){const h=(u.contentRect.width||o.clientWidth)/1e3;o.style.setProperty("--canvas-scale",String(h))}});l.observe(o);const c=(a,u)=>{if(!a.text||!a.text.trim())return;const h=m=>{const f=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(m||"");if(!f)return"#111827";const S=parseInt(f[1],16),y=parseInt(f[2],16),x=parseInt(f[3],16);return S*.299+y*.587+x*.114>150?"#111827":"#ffffff"};let d="default";a.type==="circle"?d="circle":a.type==="triangle"?d="triangle":a.type==="arrow-up"&&(d="narrow");const p={default:{width:"78%",height:"52%",top:"50%"},circle:{width:"66%",height:"52%",top:"50%"},triangle:{width:"62%",height:"38%",top:"62%"},narrow:{width:"58%",height:"42%",top:"52%"}},_=p[d]||p.default,g=document.createElement("div");g.style.position="absolute",g.style.left="50%",g.style.top=_.top,g.style.transform="translate(-50%, -50%)",g.style.width=_.width,g.style.height=_.height,g.style.display="flex",g.style.alignItems="center",g.style.justifyContent="center",g.style.textAlign="center",g.style.overflow="hidden",g.style.color=h(a.color),g.style.fontFamily="'DM Sans', 'Roboto', sans-serif",g.style.fontSize="calc(var(--canvas-scale, 1) * 13px)",g.style.fontWeight="700",g.style.lineHeight="1.2",g.style.whiteSpace="pre-wrap",g.style.wordBreak="break-word",g.style.pointerEvents="none",g.style.zIndex="2",g.textContent=a.text,u.appendChild(g)};[...e.items||[]].sort((a,u)=>(a.zIndex||0)-(u.zIndex||0)).forEach(a=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${a.x}%`,u.style.top=`${a.y}%`,u.style.width=`${a.w}%`,u.style.height=`${a.h}%`,u.style.zIndex=String(a.zIndex||0),u.style.boxSizing="border-box",u.style.pointerEvents="none",u.style.transform=`rotate(${a.rotation||0}deg)`,u.style.transformOrigin="50% 50%";const h=a.strokeWidth||0,d=a.strokeColor||"#111827",p=a.borderStyle||"solid";if(a.opacity!==void 0&&(u.style.opacity=String(a.opacity/100)),a.shadowColor&&a.shadowColor!=="transparent"){const g=`${a.shadowOffsetX||0}px ${a.shadowOffsetY||0}px ${a.shadowBlur||0}px ${a.shadowColor}`;u.style.filter=`drop-shadow(${g})`}if(a.type==="line"){const g=`cf-line-arrow-${a.id||Math.random().toString(36).slice(2)}`,m=document.createElementNS("http://www.w3.org/2000/svg","svg");if(m.setAttribute("viewBox","0 0 100 100"),m.setAttribute("preserveAspectRatio","none"),m.setAttribute("width","100%"),m.setAttribute("height","100%"),m.style.display="block",m.style.overflow="visible",a.arrowStart||a.arrowEnd){const S=document.createElementNS("http://www.w3.org/2000/svg","defs"),y=document.createElementNS("http://www.w3.org/2000/svg","marker");y.setAttribute("id",g),y.setAttribute("markerWidth","8"),y.setAttribute("markerHeight","8"),y.setAttribute("refX","7"),y.setAttribute("refY","4"),y.setAttribute("orient","auto-start-reverse"),y.setAttribute("markerUnits","strokeWidth");const x=document.createElementNS("http://www.w3.org/2000/svg","path");x.setAttribute("d","M0,0 L8,4 L0,8 Z"),x.setAttribute("fill",d),y.appendChild(x),S.appendChild(y),m.appendChild(S)}const f=document.createElementNS("http://www.w3.org/2000/svg","line");f.setAttribute("x1",String(a.x1??0)),f.setAttribute("y1",String(a.y1??50)),f.setAttribute("x2",String(a.x2??100)),f.setAttribute("y2",String(a.y2??50)),f.setAttribute("stroke",d),f.setAttribute("stroke-width",String(h||1.5)),f.setAttribute("vector-effect","non-scaling-stroke"),p==="dashed"?f.setAttribute("stroke-dasharray","5,5"):p==="dotted"&&f.setAttribute("stroke-dasharray","2,2"),a.arrowEnd&&f.setAttribute("marker-end",`url(#${g})`),a.arrowStart&&f.setAttribute("marker-start",`url(#${g})`),m.appendChild(f),u.appendChild(m)}else if(a.type==="rect"||a.type==="circle"){const g=document.createElement("div");g.style.width="100%",g.style.height="100%",g.style.background=a.color||"#3b82f6";let m="4px";a.type==="circle"?m="50%":a.borderRadius!==void 0&&(m=`${a.borderRadius}%`),g.style.borderRadius=m,h>0?g.style.border=`${h}px ${p} ${d}`:g.style.border="1px solid rgba(17, 24, 39, 0.08)",g.style.boxSizing="border-box",u.appendChild(g),c(a,u)}else if(a.type==="triangle"||s[a.type]){const g=a.type==="triangle"?{type:"polygon",points:"50,0 100,100 0,100"}:s[a.type],m=document.createElementNS("http://www.w3.org/2000/svg","svg");m.setAttribute("viewBox","0 0 100 100"),m.setAttribute("preserveAspectRatio","none"),m.setAttribute("width","100%"),m.setAttribute("height","100%"),m.style.display="block";const f=h>0,S=y=>{f?(y.setAttribute("stroke",d),y.setAttribute("stroke-width",String(h)),y.setAttribute("vector-effect","non-scaling-stroke"),p==="dashed"?y.setAttribute("stroke-dasharray","5,5"):p==="dotted"&&y.setAttribute("stroke-dasharray","2,2")):y.setAttribute("stroke","none")};if(g.type==="polygon"){const y=document.createElementNS("http://www.w3.org/2000/svg","polygon");y.setAttribute("points",g.points),y.setAttribute("fill",a.color||"#3b82f6"),S(y),m.appendChild(y)}else{const y=document.createElementNS("http://www.w3.org/2000/svg","path");y.setAttribute("d",g.d),y.setAttribute("fill",a.color||"#3b82f6"),S(y),m.appendChild(y)}u.appendChild(m),c(a,u)}else if(a.type==="image"){const g=document.createElement("img");g.style.width="100%",g.style.height="100%",g.style.objectFit="contain",g.style.display="block",h>0&&(g.style.border=`${h}px ${p} ${d}`,g.style.boxSizing="border-box"),g.src=a.src||"",g.alt="Canvas element",u.appendChild(g)}else if(a.type==="text"){if(u.style.height=`${a.h||20}%`,u.style.paddingTop="0px",(a.boxBgOpacity||0)>0&&a.boxBg){const m=a.boxBg.replace("#",""),f=parseInt(m.substring(0,2),16),S=parseInt(m.substring(2,4),16),y=parseInt(m.substring(4,6),16),x=(a.boxBgOpacity||0)/100;u.style.background=`rgba(${f},${S},${y},${x})`,u.style.borderRadius=`${a.boxBorderRadius??4}px`}h>0&&(u.style.border=`${h}px ${p} ${d}`);const g=document.createElement("div");g.style.width="100%",g.style.minHeight="100%",g.style.color=a.color||"#111827",g.style.fontSize=`calc(var(--canvas-scale, 1) * ${a.fontSize||16}px)`,g.style.fontFamily=!a.fontFamily||a.fontFamily==="inherit"?"'DM Sans', 'Roboto', sans-serif":a.fontFamily,g.style.fontWeight=a.fontWeight||"normal",g.style.fontStyle=a.fontStyle||"normal",g.style.textDecoration=a.textDecoration||"none",g.style.textAlign=a.textAlign||"left",g.style.lineHeight=String(a.lineHeight||1.5),g.style.letterSpacing=`calc(var(--canvas-scale, 1) * ${a.letterSpacing||0}px)`,g.style.whiteSpace="pre-wrap",g.style.wordBreak="break-word",g.style.overflow="visible",g.style.background="transparent",g.style.border="none",g.style.padding="0 6px",g.style.margin="0",a.contentHtml?(g.innerHTML=a.contentHtml,g.querySelectorAll("p").forEach(m=>{const f=m;f.style.margin=f.style.margin||"0"}),g.querySelectorAll("ul, ol").forEach(m=>{const f=m;f.style.whiteSpace="normal",f.style.marginTop=f.style.marginTop||"0",f.style.marginBottom=f.style.marginBottom||"6px"}),g.querySelectorAll("li").forEach(m=>{m.style.display="list-item"})):g.textContent=a.text||"",u.appendChild(g)}const _=u.firstElementChild;_&&this.applyComponentAnimation(_,a.animation||"none",a.animationDelay||0),o.appendChild(u)}),t.appendChild(o);break}case"scenario":{const s=Array.isArray(e.slides)?e.slides:[],o=s.filter(p=>!p.isErrorSlide),l=o.length>0?o:[{id:`${e.id}-scene-1`,isErrorSlide:!1,imageSrc:"",dialogues:[]}],c=s.find(p=>p.isErrorSlide)??{id:`${e.id}-error`,isErrorSlide:!0,imageSrc:"",dialogues:[{id:`${e.id}-restart`,text:"Try again",x:50,y:75,action:"restart"}]},a=[...l,c];let u=0;const h={next:{interactive:!0},error:{interactive:!0},restart:{interactive:!0},static:{interactive:!1}},d=()=>{t.innerHTML="";const p=a[u],_=!!p?.isErrorSlide,g=document.createElement("div");g.style.background="#0f0f0f",g.style.border=`1px solid ${_?"#7f1d1d":"#991b1b"}`,g.style.borderRadius="12px",g.style.overflow="hidden",g.style.boxShadow="0 24px 50px rgba(0,0,0,0.22)";const m=document.createElement("div");m.style.display="flex",m.style.alignItems="center",m.style.justifyContent="space-between",m.style.gap="12px",m.style.padding="12px 16px",m.style.background="#171717",m.style.borderBottom="1px solid #262626";const f=document.createElement("div");f.style.color="#ffffff",f.style.fontSize="0.78rem",f.style.fontWeight="700",f.style.letterSpacing="0.08em",f.style.textTransform="uppercase",f.textContent=_?"Scenario Error Slide":`Scenario Scene ${Math.min(u+1,l.length)} / ${l.length}`,m.appendChild(f);const S=document.createElement("div");S.style.color=_?"#fca5a5":"#9ca3af",S.style.fontSize="0.72rem",S.textContent=_?"Use restart to return to the opening scene.":"Select a dialogue box to progress through the scenario.",m.appendChild(S),g.appendChild(m);const y=document.createElement("div");if(y.style.position="relative",y.style.width="100%",y.style.minHeight="360px",y.style.aspectRatio="16 / 9",y.style.background=p?.imageSrc?`linear-gradient(rgba(0,0,0,0.22), rgba(0,0,0,0.38)), url('${p.imageSrc}') center / cover no-repeat`:_?"linear-gradient(140deg, #200909 0%, #451010 55%, #120404 100%)":"linear-gradient(140deg, #111827 0%, #1f2937 45%, #111111 100%)",y.style.overflow="hidden",!p?.imageSrc){const x=document.createElement("div");x.style.position="absolute",x.style.inset="0",x.style.display="flex",x.style.flexDirection="column",x.style.alignItems="center",x.style.justifyContent="center",x.style.gap="10px",x.style.color=_?"#fca5a5":"#d1d5db",x.style.textAlign="center",x.style.padding="24px";const C=document.createElement("div");C.style.fontSize="1rem",C.style.fontWeight="700",C.textContent=_?"Error scene background missing":"Scenario background missing",x.appendChild(C);const T=document.createElement("div");T.style.fontSize="0.82rem",T.style.maxWidth="360px",T.style.lineHeight="1.55",T.textContent="This scenario still works in preview and SCORM export, but adding a background image will make the interaction feel complete.",x.appendChild(T),y.appendChild(x)}if(_){const x=document.createElement("div");x.style.position="absolute",x.style.inset="0",x.style.background="rgba(127,29,29,0.18)",x.style.pointerEvents="none",y.appendChild(x)}(Array.isArray(p?.dialogues)?p.dialogues:[]).forEach(x=>{const C=(h[x.action]??h.next).interactive,T=document.createElement("button");T.type="button",T.style.position="absolute",T.style.left=`${x.x}%`,T.style.top=`${x.y}%`,T.style.transform="translate(-50%, -50%)",T.style.minWidth="140px",T.style.maxWidth="220px",T.style.padding="12px 14px",T.style.borderRadius="12px",T.style.border="1.5px solid rgba(255,255,255,0.26)",T.style.background="rgba(17,24,39,0.74)",T.style.boxShadow="0 14px 32px rgba(0,0,0,0.24)",T.style.cursor=C?"pointer":"default",T.style.textAlign="left",T.style.backdropFilter="blur(4px)",T.style.opacity=C?"1":"0.94",C||(T.disabled=!0);const A=document.createElement("div");A.style.color="#f3f4f6",A.style.fontSize="0.82rem",A.style.fontWeight="600",A.style.lineHeight="1.45",A.style.whiteSpace="pre-wrap",A.textContent=x.text||"Continue",T.appendChild(A),C&&T.addEventListener("click",()=>{x.action==="error"?u=a.length-1:x.action==="restart"?u=0:u=Math.min(u+1,l.length-1),d()}),y.appendChild(T)}),g.appendChild(y),t.appendChild(g)};d();break}case"tabs":{const s=e.tabs||[];if(s.length===0)break;let o=0;const l=()=>{t.innerHTML="";const c=document.createElement("div");c.style.cssText="background:white;border-radius:12px;border:1px solid #EAD0D0;padding:1.5rem 3.5rem;box-shadow:0 4px 12px rgba(139,26,26,0.05);position:relative;display:flex;flex-direction:column;";const a=document.createElement("div");a.style.cssText="display:flex;gap:0.5rem;border-bottom:1px solid #EAD0D0;margin-bottom:1rem;overflow-x:auto;padding-bottom:0.5rem;",s.forEach((f,S)=>{const y=document.createElement("button");y.textContent=f.title||`Tab ${S+1}`,y.style.cssText=`padding:0.5rem 1rem;cursor:pointer;font-weight:${S===o?600:400};color:${S===o?"#8B1A1A":"#666666"};border:none;background:transparent;border-bottom:${S===o?"2px solid #8B1A1A":"2px solid transparent"};white-space:nowrap;font-family:inherit;font-size:1rem;`,y.onclick=()=>{o=S,l()},a.appendChild(y)}),c.appendChild(a);const u=document.createElement("div");u.style.cssText="background:#FDF8F8;border-radius:8px;padding:1.5rem;border:1px solid #F0E0E0;";const h=s[o],d=document.createElement("h3");d.style.cssText="margin:0 0 1rem 0;color:#1A0A0A;font-size:1.25rem;",d.textContent=h.title||"",u.appendChild(d);const p=document.createElement("div");if(p.style.cssText="display:flex;gap:1.5rem;flex-direction:column;",h.image){const f=document.createElement("div");f.style.cssText="width:100%;max-width:300px;margin:0 auto;";const S=document.createElement("img");S.src=h.image,S.style.cssText="width:100%;border-radius:8px;object-fit:contain;max-height:200px;",f.appendChild(S),p.appendChild(f)}if(h.content){const f=document.createElement("div");f.style.cssText="line-height:1.6;color:#333333;",f.innerHTML=h.content,p.appendChild(f)}u.appendChild(p),c.appendChild(u);const _=document.createElement("button");_.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><polyline points="15 18 9 12 15 6"></polyline></svg>',_.disabled=o===0,_.style.cssText=`position:absolute;left:1rem;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:none;background:${o===0?"#F5F0EE":"#8B1A1A"};color:${o===0?"#C4A0A0":"white"};cursor:${o===0?"not-allowed":"pointer"};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.1);z-index:10;transition:background 0.2s;`,o>0&&(_.onmouseover=()=>{_.style.background="#a31e1e"},_.onmouseout=()=>{_.style.background="#8B1A1A"},_.onclick=()=>{o--,l()});const g=document.createElement("button");g.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><polyline points="9 18 15 12 9 6"></polyline></svg>',g.disabled=o===s.length-1,g.style.cssText=`position:absolute;right:1rem;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:none;background:${o===s.length-1?"#F5F0EE":"#8B1A1A"};color:${o===s.length-1?"#C4A0A0":"white"};cursor:${o===s.length-1?"not-allowed":"pointer"};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.1);z-index:10;transition:background 0.2s;`,o<s.length-1&&(g.onmouseover=()=>{g.style.background="#a31e1e"},g.onmouseout=()=>{g.style.background="#8B1A1A"},g.onclick=()=>{o++,l()});const m=document.createElement("div");m.style.cssText="text-align:center;font-size:0.875rem;color:#8B6060;margin-top:1.5rem;",m.textContent=`Slide ${o+1} of ${s.length}`,c.appendChild(_),c.appendChild(g),c.appendChild(m),t.appendChild(c)};l();break}case"accordion":{const s=e.topics||[];if(s.length===0)break;const o=this.course.slides[this.state.currentSlide];let l="#18181b";if(o&&o.background){const m=o.background;m.type==="color"&&m.value&&(l=m.value)}const c=this.getContrastColor(l)==="#ffffff",a=c?"#202026":"#ffffff",u=c?"#2d2d34":"#ead0d0",h=c?"#1e1e24":"#fdf8f8",d=c?"#fafafa":"#1a0a0a",p=c?"#2d2d34":"#f3e4e4",_=c?"#d4d4d8":"#333333",g=document.createElement("div");g.style.cssText="display:flex;flex-direction:column;gap:0.75rem;",s.forEach((m,f)=>{const S=document.createElement("div");S.style.cssText=`border:1px solid ${u};border-radius:10px;overflow:hidden;background:${a};`;const y=document.createElement("button");y.type="button",y.setAttribute("aria-expanded","false"),y.style.cssText=`width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:none;background:${h};color:${d};cursor:pointer;font:inherit;font-weight:700;font-size:0.95rem;text-align:left;`;const x=document.createElement("span");x.textContent=m.title||`Topic ${f+1}`,y.appendChild(x);const C=document.createElement("span");C.textContent="▾",C.style.cssText="font-size:1rem;color:#ef4444;transition:transform 0.18s ease;transform:rotate(0deg);",y.appendChild(C);const T=document.createElement("div");T.style.cssText=`display:none;padding:16px;background:${a};border-top:1px solid ${p};`;const A=document.createElement("div");A.style.cssText="display:flex;flex-direction:column;gap:12px;",(m.items||[]).forEach(v=>{if(v.type==="image"&&v.src){const M=document.createElement("div");M.style.cssText="text-align:center;";const X=document.createElement("img");if(X.src=v.src,X.alt=v.alt||"",X.style.cssText="max-width:100%;width:100%;height:auto;max-height:320px;object-fit:contain;border-radius:8px;background:#18181b;",M.appendChild(X),v.caption){const R=document.createElement("div");R.style.cssText="margin-top:8px;font-size:0.82rem;color:#a1a1aa;",R.textContent=v.caption,M.appendChild(R)}A.appendChild(M);return}if(v.type==="text"&&v.value){const M=document.createElement("div");M.className="cf-rt-text",M.style.color=_,M.innerHTML=v.value,A.appendChild(M)}}),T.appendChild(A),y.onclick=()=>{const v=y.getAttribute("aria-expanded")==="true";y.setAttribute("aria-expanded",v?"false":"true"),T.style.display=v?"none":"block",C.style.transform=v?"rotate(0deg)":"rotate(180deg)"},S.appendChild(y),S.appendChild(T),g.appendChild(S)}),t.appendChild(g);break}case"image-stack":{const s=e.slides||[];let o=0;const l={},c=()=>{t.innerHTML="";const a=s[o];if(!a)return;const u=Math.round((o+1)/s.length*100),h=document.createElement("div");h.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:10px;";const d=document.createElement("span");d.style.cssText="font-size:0.78rem;color:#a3a3a3;white-space:nowrap;",d.textContent=a.type==="quiz"?"🧩 Quiz":`Slide ${o+1} / ${s.length}`;const p=document.createElement("div");p.style.cssText="flex:1;height:4px;border-radius:2px;background:#2a2a2a;overflow:hidden;";const _=document.createElement("div");_.style.cssText=`width:${u}%;height:100%;background:#8B1A1A;transition:width 0.3s;`,p.appendChild(_);const g=document.createElement("span");g.style.cssText="font-size:0.78rem;color:#a3a3a3;",g.textContent=`${u}%`,h.appendChild(d),h.appendChild(p),h.appendChild(g),t.appendChild(h);const m=document.createElement("div");if(m.style.cssText="border-radius:10px;overflow:hidden;border:1px solid #2a2a2a;min-height:160px;background:#111;",a.type==="image"){if(a.imageUrl){const T=document.createElement("img");T.src=a.imageUrl,T.style.cssText="width:100%;max-height:400px;object-fit:cover;display:block;",m.appendChild(T)}if(a.caption){const T=document.createElement("div");T.style.cssText="padding:10px 14px;background:rgba(0,0,0,0.6);color:#d4d4d4;font-size:0.9rem;line-height:1.5;",T.textContent=a.caption,m.appendChild(T)}}else if(a.type==="quiz"){const T=document.createElement("div");T.style.cssText="padding:18px;";const A=document.createElement("p");A.style.cssText="color:#fff;font-weight:600;font-size:1rem;margin:0 0 14px 0;",A.textContent=a.question||"Quiz question",T.appendChild(A);const v=document.createElement("div");(a.options||[]).forEach((X,R)=>{const H=document.createElement("button");H.style.cssText="width:100%;text-align:left;background:#1c1c1c;border:1px solid #404040;color:#d4d4d4;padding:9px 14px;border-radius:6px;cursor:pointer;font-size:0.9rem;margin-bottom:8px;transition:all 0.2s;",H.textContent=X||`Option ${R+1}`,H.onclick=()=>{if(R===a.correctIndex)l[a.id]=!0,H.style.background="#052e16",H.style.borderColor="#166534",H.style.color="#4ade80",v.innerHTML='<div style="margin-top:10px;padding:9px 14px;background:#052e16;border:1px solid #166534;border-radius:6px;color:#4ade80;font-weight:600;font-size:0.88rem;">✅ Correct! You can continue.</div>',C.disabled=!1,C.style.opacity="1",C.style.cursor="pointer",C.style.color="#d4d4d4",C.style.background="#1c1c1c",C.textContent="Next →";else{v.innerHTML=`<div style="margin-top:10px;padding:9px 14px;background:#2a0a0a;border:1px solid #7f1d1d;border-radius:6px;color:#f87171;font-weight:600;font-size:0.88rem;display:flex;align-items:center;justify-content:space-between;">
                    <span>❌ Incorrect — try again!</span>
                    <button onclick="this.closest('[data-cf-feedback]').previousSibling && void 0" style="background:#7f1d1d;border:none;color:#fca5a5;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.8rem;" id="stack-retry-${a.id}-${o}">Try Again</button>
                  </div>`;const q=document.getElementById(`stack-retry-${a.id}-${o}`);q&&(q.onclick=()=>{v.innerHTML="",M.forEach(B=>{B.disabled=!1,B.style.background="#1c1c1c",B.style.borderColor="#404040",B.style.color="#d4d4d4"})})}M.forEach(q=>{q.disabled=!0})},T.appendChild(H)});const M=Array.from(T.querySelectorAll("button"));v.setAttribute("data-cf-feedback","1"),T.appendChild(v),m.appendChild(T)}t.appendChild(m);const f=document.createElement("div");f.style.cssText="display:flex;justify-content:space-between;align-items:center;margin-top:10px;";const S=document.createElement("button");S.textContent="← Prev",S.disabled=o===0,S.style.cssText=`padding:6px 14px;border-radius:6px;border:1px solid #2a2a2a;background:${o===0?"#111":"#1c1c1c"};color:${o===0?"#555":"#d4d4d4"};cursor:${o===0?"not-allowed":"pointer"};font-size:0.85rem;`,S.onclick=()=>{o>0&&(o--,c())};const y=document.createElement("div");y.style.cssText="display:flex;gap:6px;align-items:center;",s.forEach((T,A)=>{const v=document.createElement("div");v.style.cssText=`width:${A===o?"20px":"8px"};height:8px;border-radius:4px;background:${A===o?"#8B1A1A":T.type==="quiz"?"#4b5563":"#3a3a3a"};transition:all 0.2s;`,y.appendChild(v)});const x=a.type==="quiz"&&!l[a.id],C=document.createElement("button");C.textContent=x?"🔒 Answer to continue":"Next →",C.disabled=o>=s.length-1||x,C.style.cssText=`padding:6px 14px;border-radius:6px;border:1px solid #2a2a2a;background:${x?"#2a0a0a":"#1c1c1c"};color:${o>=s.length-1||x?"#555":"#d4d4d4"};cursor:${o>=s.length-1||x?"not-allowed":"pointer"};font-size:0.85rem;`,C.onclick=()=>{const T=a.type==="quiz"&&!l[a.id];o<s.length-1&&!T&&(o++,c())},f.appendChild(S),f.appendChild(y),f.appendChild(C),t.appendChild(f)};c();break}case"interactive-video":{if(t.style.position="relative",e.mandatory){const c=this.state.mandatoryCompleted.includes(e.id),a=document.createElement("div");a.id=`mandatory-badge-${e.id}`,a.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",c?(a.textContent="✓ COMPLETED",a.style.background="#052e16",a.style.color="#4ade80",a.style.border="1px solid #166534"):(a.textContent="⚠ MANDATORY — Watch to continue",a.style.background="#2a0a0a",a.style.color="#f87171",a.style.border="1px solid #7f1d1d"),t.appendChild(a)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const c=document.createElement("div");c.style.cssText=["padding:24px","border:1px solid #7f1d1d","border-radius:8px","background:#1a0a0a","color:#fca5a5","line-height:1.5"].join(";"),c.innerHTML=["<strong>Interactive video requires an uploaded video file.</strong>","<br />","YouTube and Vimeo embeds cannot expose playback timing to this SCORM player."].join(""),t.appendChild(c);break}const s=document.createElement("video");s.className="cf-rt-video",s.controls=!0,s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.background="#000",t.appendChild(s);const o=document.createElement("div");o.style.position="absolute",o.style.inset="0",o.style.background="rgba(0,0,0,0.9)",o.style.display="none",o.style.alignItems="center",o.style.justifyContent="center",o.style.borderRadius="8px",o.style.zIndex="10",o.style.padding="2rem",t.appendChild(o);const l=e.interactions||[];if(e.mandatory){let c=0;s.addEventListener("timeupdate",()=>{s.seeking||(c=Math.max(c,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>c+1&&(s.currentTime=c)}),s.addEventListener("ended",()=>{l.every(a=>a.completed)&&this.markMandatoryComplete(e.id)})}s.addEventListener("timeupdate",()=>{const c=s.currentTime,a=l.find(u=>{const h=Number(u.timestamp||0);return!u.completed&&c>=h&&c<=h+.75});if(a&&o.style.display==="none"){s.pause(),o.innerHTML="",o.style.display="flex",s.controls=!1;const u=document.createElement("div");u.style.textAlign="center",u.style.width="100%",u.style.maxWidth="500px";const h=document.createElement("h3");h.style.color="#fff",h.style.marginBottom="1.5rem",h.style.fontSize="1.25rem",h.style.fontWeight="600",h.textContent=a.question,u.appendChild(h);const d=document.createElement("div");d.style.display="flex",d.style.flexDirection="column",d.style.gap="0.75rem",a.options.forEach((p,_)=>{const g=document.createElement("button");g.textContent=p,g.style.background="#171717",g.style.color="#fff",g.style.border="1px solid #450a0a",g.style.padding="0.75rem",g.style.borderRadius="6px",g.style.cursor="pointer",g.style.transition="background 0.2s",g.style.fontSize="1rem",g.onclick=()=>{const m=a.requireCorrectToContinue!==!1,f=_===a.correctAnswerIndex,S="quiz-feedback-"+a.id;let y=u.querySelector("#"+S);if(y||(y=document.createElement("p"),y.id=S,y.style.marginTop="1rem",y.style.fontWeight="600",u.appendChild(y)),f){g.style.background="#16a34a",y.textContent="Correct! You can now continue.",y.style.color="#4ade80",d.querySelectorAll("button").forEach(C=>{C.disabled=!0,C!==g&&(C.style.opacity="0.5")});const x=document.createElement("button");x.textContent="Continue Video",x.style.background="#8b1a1a",x.style.color="#fff",x.style.padding="0.75rem 2rem",x.style.border="none",x.style.borderRadius="6px",x.style.cursor="pointer",x.style.fontWeight="700",x.style.marginTop="1rem",x.onclick=()=>{a.completed=!0,o.style.display="none",s.controls=!0,s.play()},u.appendChild(x)}else if(m)g.style.background="#7f1d1d",y.textContent="Incorrect answer. Please try again.",y.style.color="#f87171",setTimeout(()=>{g.style.background="#171717"},1200);else{y.textContent="Incorrect, but you can continue.",y.style.color="#fbbf24",d.querySelectorAll("button").forEach(C=>{C.disabled=!0,C!==g&&(C.style.opacity="0.5")});const x=document.createElement("button");x.textContent="Continue Video",x.style.background="#8b1a1a",x.style.color="#fff",x.style.padding="0.75rem 2rem",x.style.border="none",x.style.borderRadius="6px",x.style.cursor="pointer",x.style.fontWeight="700",x.style.marginTop="1rem",x.onclick=()=>{a.completed=!0,o.style.display="none",s.controls=!0,s.play()},u.appendChild(x)}},d.appendChild(g)}),u.appendChild(d),o.appendChild(u)}});break}case"storyline-video":{if(t.style.position="relative",e.mandatory){const h=this.state.mandatoryCompleted.includes(e.id),d=document.createElement("div");d.id=`mandatory-badge-${e.id}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",h?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Watch to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const h=document.createElement("div");h.style.cssText="padding:24px;border:1px solid #7f1d1d;border-radius:8px;background:#1a0a0a;color:#fca5a5;line-height:1.5;",h.innerHTML="<strong>Storyline video requires an uploaded video file.</strong><br />External embeds cannot expose interactive overlays.",t.appendChild(h);break}const s=document.createElement("video");s.className="cf-rt-video",s.controls=!0,s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.background="#000",s.style.display="block",t.appendChild(s);const o=document.createElement("div");o.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:10;border-radius:8px;overflow:hidden;",t.appendChild(o);const l=new Set;let c=null;const a=()=>{l.clear(),c=null,o.innerHTML="",s.currentTime=0,s.controls=!0,s.play()},u=e.overlays||[];if(e.mandatory){let h=0;s.addEventListener("timeupdate",()=>{s.seeking||(h=Math.max(h,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>h+1&&(s.currentTime=h)}),s.addEventListener("ended",()=>{u.every(d=>l.has(d.id))&&this.markMandatoryComplete(e.id)})}s.addEventListener("timeupdate",()=>{if(c)return;const h=s.currentTime;h<.2&&l.clear();const d=u.find(p=>{const _=p.endTime!=null?p.endTime:p.startTime+5;return!l.has(p.id)&&h>=p.startTime&&h<=_});if(d){s.pause(),s.controls=!1,c=d.id;const p=document.createElement("div");p.style.cssText=`position:absolute;left:${d.x}%;top:${d.y}%;transform:translate(-50%,-50%);pointer-events:auto;z-index:20;`;const _=()=>{l.add(d.id),c=null,p.remove(),s.controls=!0,s.play(),e.mandatory&&u.every(m=>l.has(m.id))&&this.markMandatoryComplete(e.id)},g=m=>{this.renderFeedback(m||"Incorrect choice! Let's watch from the beginning.","incorrect"),a()};if(d.type==="button"){const m=document.createElement("button");m.className="cf-rt-button",m.textContent=d.text||"Continue",d.color&&(m.style.background=d.color),d.textColor&&(m.style.color=d.textColor),m.onclick=()=>{d.action==="resume"?_():d.action==="next"?this.nextSlide():d.action==="slide"?this.goToSlide(d.targetSlideId):d.action==="error"&&g(d.errorMsg)},p.appendChild(m)}else if(d.type==="flashcard"){const m=document.createElement("div");m.className="cf-rt-flashcard-scene",m.style.cssText="width:240px;height:150px;";const f=document.createElement("div");f.className="cf-rt-flashcard-inner",f.style.height="100%";const S=document.createElement("div");S.className="cf-rt-flashcard-face cf-rt-flashcard-front",S.style.cssText="min-height:unset;height:100%;padding:14px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;",S.innerHTML=`<div class="cf-rt-flashcard-text" style="font-size:0.9rem;">${d.text||"Flip Me"}</div><div style="font-size:0.65rem;opacity:0.6;margin-top:8px;">Click to Flip</div>`;const y=document.createElement("div");y.className="cf-rt-flashcard-face cf-rt-flashcard-back",y.style.cssText="min-height:unset;height:100%;padding:14px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;";const x=document.createElement("div");x.className="cf-rt-flashcard-text",x.style.cssText="font-size:0.9rem;flex-grow:1;display:flex;align-items:center;justify-content:center;",x.textContent=d.flashcardBackText||"Answer revealed";const C=document.createElement("button");C.className="cf-rt-button",C.style.cssText="padding:4px 12px;font-size:0.75rem;margin-top:6px;border-radius:6px;",C.textContent="Continue",C.onclick=T=>{T.stopPropagation(),_()},y.appendChild(x),y.appendChild(C),f.appendChild(S),f.appendChild(y),m.appendChild(f),m.onclick=()=>{m.classList.toggle("flipped")},p.appendChild(m)}else if(d.type==="dialogue"){const m=document.createElement("div");m.style.cssText="width:280px;padding:16px;background:#ffffff;border:1px solid #ead0d0;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.15);color:#1a0a0a;display:flex;flex-direction:column;gap:10px;";const f=document.createElement("div");f.style.cssText="font-size:0.9rem;font-weight:700;color:#1a0a0a;line-height:1.45;",f.textContent=d.text||"Choose an option:",m.appendChild(f);const S=document.createElement("div");S.style.cssText="display:flex;flex-direction:column;gap:8px;",(d.dialogueOptions||[]).forEach(y=>{const x=document.createElement("button");x.type="button",x.style.cssText="padding:10px 14px;font-size:0.82rem;text-align:left;border-radius:8px;width:100%;margin:0;background:#ffffff;color:#1a0a0a;border:1.5px solid #ead0d0;cursor:pointer;font-weight:600;font-family:inherit;transition:all 0.15s;",x.textContent=y.text,x.onmouseover=()=>{x.style.background="#fff5f5",x.style.borderColor="#8b1a1a",x.style.color="#8b1a1a"},x.onmouseout=()=>{x.style.background="#ffffff",x.style.borderColor="#ead0d0",x.style.color="#1a0a0a"},x.onclick=()=>{y.action==="resume"?_():y.action==="next"?this.nextSlide():y.action==="slide"?this.goToSlide(y.targetSlideId):y.action==="error"&&g(y.errorMsg)},S.appendChild(x)}),m.appendChild(S),p.appendChild(m)}else if(d.type==="avatar"){const m=d.side||"left",f=document.createElement("div");f.style.cssText=`display:flex;align-items:flex-end;gap:12px;flex-direction:${m==="right"?"row-reverse":"row"};max-width:480px;`;const S=document.createElement("div");S.style.cssText="flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:6px;";const y=document.createElement("div");if(y.style.cssText="width:72px;height:72px;border-radius:50%;overflow:hidden;border:3px solid #8b1a1a;background:#1a0a0a;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.45);",d.avatarSrc){const v=document.createElement("img");v.src=d.avatarSrc,v.style.cssText="width:100%;height:100%;object-fit:cover;",y.appendChild(v)}else y.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#8b1a1a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';if(S.appendChild(y),d.avatarName){const v=document.createElement("div");v.style.cssText="font-size:0.68rem;font-weight:700;color:#fff;background:#8b1a1a;padding:2px 10px;border-radius:20px;white-space:nowrap;max-width:90px;overflow:hidden;text-overflow:ellipsis;text-align:center;letter-spacing:0.02em;",v.textContent=d.avatarName,S.appendChild(v)}const x=document.createElement("div"),C=m==="right";x.style.cssText=`background:#ffffff;border:1.5px solid #ead0d0;border-radius:16px;border-bottom-${C?"right":"left"}-radius:0;padding:14px 16px;max-width:300px;box-shadow:0 8px 28px rgba(0,0,0,0.22);display:flex;flex-direction:column;gap:12px;`;const T=document.createElement("div");T.style.cssText="font-size:0.92rem;font-weight:500;color:#1a0a0a;line-height:1.55;",T.textContent=d.text||"",x.appendChild(T);const A=document.createElement("button");A.type="button",A.style.cssText=`padding:8px 20px;font-size:0.82rem;font-weight:700;font-family:inherit;border-radius:8px;background:#8b1a1a;color:#fff;border:none;cursor:pointer;align-self:${C?"flex-start":"flex-end"};transition:opacity 0.15s;`,A.textContent="Continue",A.onmouseover=()=>{A.style.opacity="0.85"},A.onmouseout=()=>{A.style.opacity="1"},A.onclick=()=>{d.action==="next"?this.nextSlide():d.action==="slide"?this.goToSlide(d.targetSlideId):_()},x.appendChild(A),f.appendChild(S),f.appendChild(x),p.appendChild(f)}o.appendChild(p)}});break}case"video":if(e.mandatory){const s=this.state.mandatoryCompleted.includes(e.id),o=document.createElement("div");o.id=`mandatory-badge-${e.id}`,o.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",s?(o.textContent="✓ COMPLETED",o.style.background="#052e16",o.style.color="#4ade80",o.style.border="1px solid #166534"):(o.textContent="⚠ MANDATORY — Watch to continue",o.style.background="#2a0a0a",o.style.color="#f87171",o.style.border="1px solid #7f1d1d"),t.appendChild(o)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const s=document.createElement("div");s.className="cf-rt-video-wrap";const o=document.createElement("iframe");if(o.src=this.getEmbeddableVideoSrc(e.src,e.embedType),o.allowFullscreen=!0,o.className="cf-rt-video-embed",o.setAttribute("allow","accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"),s.appendChild(o),t.appendChild(s),e.mandatory&&!this.state.mandatoryCompleted.includes(e.id)){const l=e.id;setTimeout(()=>{this.markMandatoryComplete(l)},1e4)}}else{const s=document.createElement("video");if(s.className="cf-rt-video",s.controls=!0,s.src=e.src,e.mandatory){const o=e.id;if(!this.state.mandatoryCompleted.includes(o)){let l=0;s.addEventListener("timeupdate",()=>{s.seeking||(l=Math.max(l,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>l+1&&(s.currentTime=l)})}s.addEventListener("ended",()=>{this.markMandatoryComplete(o)})}t.appendChild(s)}break;case"button":{const s=String(e.alignment||"center").toLowerCase();t.style.display="flex",t.style.width="100%",t.style.justifyContent=s==="left"?"flex-start":s==="right"?"flex-end":"center";const o=document.createElement("button");o.className="cf-rt-button",e.color&&(o.style.background=e.color),o.textContent=e.label,o.addEventListener("click",()=>{if(e.targetSlideId){this.goToSlide(e.targetSlideId);return}e.action&&this.fireTrigger({type:"click",targetId:e.id})}),t.appendChild(o);break}case"quiz":{if(t.className+=" cf-rt-quiz-block",e.mandatory){const o=this.state.mandatoryCompleted.includes(e.id),l=document.createElement("div");l.id=`mandatory-badge-${e.id}`,l.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(l.textContent="✓ COMPLETED",l.style.background="#052e16",l.style.color="#4ade80",l.style.border="1px solid #166534"):(l.textContent="⚠ MANDATORY — Answer to continue",l.style.background="#2a0a0a",l.style.color="#f87171",l.style.border="1px solid #7f1d1d"),t.appendChild(l)}const s=document.createElement("div");s.innerHTML=this.renderQuizHTML(e),t.appendChild(s),requestAnimationFrame(()=>this.attachQuizListeners(e.id));break}case"true_false":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const p=document.createElement("div");p.id=`mandatory-badge-${s}`,p.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(p.textContent="✓ COMPLETED",p.style.background="#052e16",p.style.color="#4ade80",p.style.border="1px solid #166534"):(p.textContent="⚠ MANDATORY — Answer to continue",p.style.background="#2a0a0a",p.style.color="#f87171",p.style.border="1px solid #7f1d1d"),t.appendChild(p)}const l=document.createElement("div"),c=e.correctAnswer?"true":"false",a=this.state.quizScores[s],u=a&&a.score>0,h=e.questionImage,d=h?`<div style="margin:0.75rem 0;"><img src="${h}" alt="Question image" style="max-width:100%;max-height:280px;object-fit:contain;border-radius:8px;border:1.5px solid #3f3f46;display:block;"/></div>`:"";l.innerHTML=`
          <div class="cf-rt-quiz-badge">TRUE / FALSE</div>
          <div class="cf-rt-quiz-question">${e.question}</div>
          ${d}
          <div class="cf-rt-quiz-options">
            <label class="cf-rt-quiz-option" data-quiz-id="${s}" data-option-idx="true" ${u?'style="opacity:0.6;cursor:not-allowed;"':""}>
              <input type="radio" name="tf-${s}" value="true" ${u?"disabled":""} ${u&&e.correctAnswer===!0?"checked":""} />
              <span class="cf-rt-quiz-option-text">True</span>
            </label>
            <label class="cf-rt-quiz-option" data-quiz-id="${s}" data-option-idx="false" ${u?'style="opacity:0.6;cursor:not-allowed;"':""}>
              <input type="radio" name="tf-${s}" value="false" ${u?"disabled":""} ${u&&e.correctAnswer===!1?"checked":""} />
              <span class="cf-rt-quiz-option-text">False</span>
            </label>
          </div>
          <button class="cf-rt-quiz-submit" data-quiz-id="${s}" disabled ${u?'style="opacity:0.6;cursor:not-allowed;"':""}>${u?"Submitted":"Submit Answer"}</button>
          <div id="fb-${s}" class="cf-rt-quiz-feedback">
            ${u?'<span style="color:#4ade80">✓ Correct!</span>':""}
          </div>
        `,t.appendChild(l),requestAnimationFrame(()=>{const p=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),_=t.querySelectorAll(`input[name="tf-${s}"]`);p&&(_.forEach(g=>{g.addEventListener("change",()=>{p.disabled=!1})}),p.addEventListener("click",()=>{const g=Array.from(_).find(S=>S.checked);if(!g)return;const m=g.value===c,f=t.querySelector(`#fb-${s}`);f&&(f.innerHTML=m?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),m&&(_.forEach(S=>{S.disabled=!0,S.parentElement.style.opacity="0.6"}),p.disabled=!0,p.textContent="Submitted"),this.submitGenericQuiz(s,m?1:0)}))});break}case"fill_blanks":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const d=document.createElement("div");d.id=`mandatory-badge-${s}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Answer to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}const l=this.state.quizScores[s],c=l&&l.score>=1,a=sh(e);let u=e.question;u+=`<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px;">${a.map((d,p)=>{const _=c?` value="${ah(d||"")}"`:"",g=c?" disabled":"";return`<input id="fitb-${s}-${p}" type="text" placeholder="Answer ${p+1}" style="padding:10px 14px;border-radius:8px;border:1.5px solid #2d2d34;background:#18181b;color:#e4e4e7;font-size:14px;outline:none;font-family:inherit;${c?"opacity:0.6;":""}"${_}${g}/>`}).join("")}</div>`;const h=document.createElement("div");h.innerHTML=`
          <div class="cf-rt-quiz-badge">FILL IN THE BLANK</div>
          <div class="cf-rt-quiz-question">${u}</div>
          <div style="margin-top:12px;display:flex;gap:8px;align-items:center;">
            <button id="fitb-btn-${s}" class="cf-rt-quiz-submit" ${c?"disabled":""}>${c?"Submitted":"Submit"}</button>
          </div>
          <div id="fb-${s}" style="margin-top:10px;font-size:13px;font-weight:600;">
            ${c?'<span style="color:#4ade80">✓ Correct!</span>':""}
          </div>
        `,t.appendChild(h),requestAnimationFrame(()=>{const d=a.map((_,g)=>t.querySelector(`#fitb-${s}-${g}`)).filter(Boolean),p=t.querySelector(`#fitb-btn-${s}`);d.length&&p&&p.addEventListener("click",()=>{let _=0;d.forEach((y,x)=>{const C=y.value.trim(),T=String(a[x]||"").trim();(e.caseSensitive?C:C.toLowerCase())===(e.caseSensitive?T:T.toLowerCase())&&(_+=1)});const g=a.length||1,m=_/g,f=m===1,S=t.querySelector(`#fb-${s}`);S&&(f?S.innerHTML='<span style="color:#4ade80">✓ Correct!</span>':_>0?S.innerHTML=`<span style="color:#fbbf24">△ ${_} of ${g} correct. You can retry for full marks.</span>`:S.innerHTML='<span style="color:#f87171">✗ Incorrect. Try again.</span>'),f?(d.forEach((y,x)=>{y.disabled=!0,y.style.opacity="0.6",y.value=a[x]||""}),p.disabled=!0,p.textContent="Submitted"):(d.forEach(y=>{y.disabled=!1,y.style.opacity="1"}),p.disabled=!1),this.submitGenericQuiz(s,m)})});break}case"multi_select":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const p=document.createElement("div");p.id=`mandatory-badge-${s}`,p.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(p.textContent="✓ COMPLETED",p.style.background="#052e16",p.style.color="#4ade80",p.style.border="1px solid #166534"):(p.textContent="⚠ MANDATORY — Answer to continue",p.style.background="#2a0a0a",p.style.color="#f87171",p.style.border="1px solid #7f1d1d"),t.appendChild(p)}const l=this.state.quizScores[s],c=l&&l.score>0;let a=e.options.map((p,_)=>`
          <label class="cf-rt-quiz-option" data-quiz-id="${s}" data-option-idx="${_}" ${c?'style="opacity:0.6;cursor:not-allowed;"':""}>
            <input type="checkbox" name="ms-${s}" value="${_}" ${c?"disabled":""} ${c&&e.correctAnswer.includes(_.toString())?"checked":""} />
            <span class="cf-rt-quiz-option-text">${p}</span>
          </label>
        `).join("");const u=document.createElement("div"),h=e.questionImage,d=h?`<div style="margin:0.75rem 0;"><img src="${h}" alt="Question image" style="max-width:100%;max-height:280px;object-fit:contain;border-radius:8px;border:1.5px solid #3f3f46;display:block;"/></div>`:"";u.innerHTML=`
          <div class="cf-rt-quiz-badge">MULTI-SELECT</div>
          <div class="cf-rt-quiz-question">${e.question}</div>
          ${d}
          <div class="cf-rt-quiz-options">${a}</div>
          <button class="cf-rt-quiz-submit" data-quiz-id="${s}" disabled ${c?'style="opacity:0.6;cursor:not-allowed;"':""}>${c?"Submitted":"Submit Answer"}</button>
          <div id="fb-${s}" class="cf-rt-quiz-feedback">
            ${c?'<span style="color:#4ade80">✓ Correct!</span>':""}
          </div>
        `,t.appendChild(u),requestAnimationFrame(()=>{const p=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),_=t.querySelectorAll(`input[name="ms-${s}"]`);p&&(_.forEach(g=>{g.addEventListener("change",()=>{p.disabled=!Array.from(_).some(m=>m.checked)})}),p.addEventListener("click",()=>{const g=Array.from(_).filter(y=>y.checked).map(y=>y.value),m=e.correctAnswer.map(y=>y.toString());let f=g.length===m.length&&g.every(y=>m.includes(y));const S=t.querySelector(`#fb-${s}`);S&&(S.innerHTML=f?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),f&&(_.forEach(y=>{y.disabled=!0,y.parentElement.style.opacity="0.6"}),p.disabled=!0,p.textContent="Submitted"),this.submitGenericQuiz(s,f?1:0)}))});break}case"matching":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const d=document.createElement("div");d.id=`mandatory-badge-${s}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Answer to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}const l=this.state.quizScores[s],c=l&&l.score>0,a=e.pairs.map(d=>d.rightItem);if(!c)for(let d=a.length-1;d>0;d--){const p=Math.floor(Math.random()*(d+1));[a[d],a[p]]=[a[p],a[d]]}const u=document.createElement("div");let h=e.pairs.map((d,p)=>{let _='<option value="">Select match...</option>';return a.forEach(g=>{_+=`<option value="${g.replace(/"/g,"&quot;")}" ${c&&d.rightItem===g?"selected":""}>${g}</option>`}),`
            <div style="display:flex; gap:10px; margin-bottom:10px; align-items:center;">
              <div style="flex:1; padding:10px; background:#18181b; border-radius:6px; color:#fafafa; border:1px solid #27272a;">${d.leftItem}</div>
              <select class="cf-rt-match-select" data-pair-idx="${p}" style="flex:1; padding:10px; background:#18181b; border-radius:6px; color:#e4e4e7; border:1px solid #2d2d34; outline:none;" ${c?"disabled":""}>
                ${_}
              </select>
            </div>
          `}).join("");u.innerHTML=`
          <div class="cf-rt-quiz-badge">MATCHING</div>
          <div class="cf-rt-quiz-question">${e.question}</div>
          <div class="cf-rt-match-container" style="margin-top:1rem;">${h}</div>
          <button class="cf-rt-quiz-submit" data-quiz-id="${s}" disabled ${c?'style="opacity:0.6;cursor:not-allowed;"':""}>${c?"Submitted":"Submit Answer"}</button>
          <div id="fb-${s}" class="cf-rt-quiz-feedback">
            ${c?'<span style="color:#4ade80">✓ Correct!</span>':""}
          </div>
        `,t.appendChild(u),requestAnimationFrame(()=>{const d=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),p=t.querySelectorAll(".cf-rt-match-select");d&&(p.forEach(_=>{_.addEventListener("change",()=>{d.disabled=!Array.from(p).every(g=>g.value!=="")})}),d.addEventListener("click",()=>{let _=!0;p.forEach(m=>{const f=parseInt(m.getAttribute("data-pair-idx")||"0"),S=e.pairs[f].rightItem;m.value!==S&&(_=!1)});const g=t.querySelector(`#fb-${s}`);g&&(g.innerHTML=_?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),_&&(p.forEach(m=>{m.disabled=!0,m.style.opacity="0.6"}),d.disabled=!0,d.textContent="Submitted"),this.submitGenericQuiz(s,_?1:0)}))});break}case"flashcard":t.innerHTML=this.renderFlashcardHTML(e),requestAnimationFrame(()=>{const s=t.querySelector(".cf-rt-flashcard-scene");s&&s.addEventListener("click",()=>{s.classList.toggle("flipped")})});break;case"list":{const s=document.createElement("ul");s.className="cf-rt-list",s.style.paddingLeft="20px",s.style.margin="0",s.style.color="inherit";for(const o of e.items){const l=document.createElement("li");l.style.marginBottom="8px",l.style.lineHeight="1.75",l.textContent=o,s.appendChild(l)}t.appendChild(s);break}case"columns":{const s=e.columns||[],o=document.createElement("div");o.className="cf-rt-columns-grid",o.style.setProperty("--cf-columns-count",String(Math.max(s.length||0,1)));for(const l of s){const c=document.createElement("div");c.className="cf-rt-column";for(const a of l){const u=this.renderComponent(a);if(a.type==="text"){const h=u?.querySelector(".cf-rt-text");h&&(h.style.color="inherit")}u&&c.appendChild(u)}o.appendChild(c)}t.appendChild(o);break}case"table":{const s=document.createElement("div");s.style.overflowX="auto",s.style.marginBottom="1rem";const o=e.tableColor||"#ffffff",l=e.headerColor||oh(o,20),c=this.getContrastColor(l),a=this.getContrastColor(o);let u='<table style="width:100%; border-collapse:collapse; border:1px solid #3f3f46; font-size:14px;">';u+="<thead><tr>";for(const h of e.headers||[])u+=`<th style="border:1px solid #3f3f46; padding:10px; background:${l}; color:${c}; font-weight:600; text-align:left;">${h}</th>`;u+="</tr></thead><tbody>";for(const h of e.rows||[]){u+="<tr>";for(const d of h)u+=`<td style="border:1px solid #3f3f46; padding:10px; background:${o}; color:${a};">${d}</td>`;u+="</tr>"}u+="</tbody></table>",s.innerHTML=u,t.appendChild(s);break}case"quote":{const s=document.createElement("div");s.className="cf-rt-quote";const o=String(e.layout||"below-left"),l=!!e.bgImage,c=Math.max(0,Math.min(1,Number(e.bgOverlay??.45))),a=o.startsWith("above"),u=o.startsWith("inline"),h=o.endsWith("right");if(s.style.position="relative",s.style.overflow="hidden",s.style.padding="0",s.style.background=l?"#111827":"#202026",s.style.borderRadius="8px",s.style.borderLeft="4px solid #8b1a1a",s.style.minHeight=l?"140px":"",l&&(s.style.backgroundImage=`url(${e.bgImage})`,s.style.backgroundSize="cover",s.style.backgroundPosition="center"),l){const f=document.createElement("div");f.style.position="absolute",f.style.inset="0",f.style.pointerEvents="none",f.style.backgroundColor=`rgba(0,0,0,${c})`,s.appendChild(f)}const d=document.createElement("div");d.style.position="relative",d.style.zIndex="1",d.style.display="flex",d.style.flexDirection=a?"column-reverse":"column",d.style.gap="0.35rem",d.style.padding="1rem 1rem 0.6rem";const p=l?"rgba(255,255,255,0.6)":"rgba(238, 208, 208, 0.4)",_=l?"rgba(255,255,255,0.85)":"#d8b0b0",g=l?"#ffffff":"#e4e4e7";if(u){const f=document.createElement("div");f.style.display="flex",f.style.alignItems="center",f.style.gap="0.75rem",f.style.flexDirection=h?"row-reverse":"row";const S=document.createElement("span");if(S.style.display="block",S.style.fontSize="3.5rem",S.style.lineHeight="0.6",S.style.color=p,S.style.fontFamily="Georgia, serif",S.textContent='"',f.appendChild(S),e.author){const y=document.createElement("div");y.style.fontSize="0.875rem",y.style.color=_,y.style.fontWeight="600",y.style.fontFamily="Georgia, serif",y.style.fontStyle="italic",y.textContent=e.author,f.appendChild(y)}d.appendChild(f)}else{const f=document.createElement("span");f.style.display="block",f.style.fontSize="3.5rem",f.style.lineHeight="0.6",f.style.color=p,f.style.fontFamily="Georgia, serif",f.style.marginBottom="0.15rem",f.textContent='"',d.appendChild(f)}const m=document.createElement("div");if(m.style.fontSize="18px",m.style.fontStyle="italic",m.style.color=g,m.style.lineHeight="1.7",m.innerHTML=e.content,d.appendChild(m),!u&&e.author){const f=document.createElement("div");f.style.display="flex",f.style.justifyContent=h?"flex-end":"flex-start";const S=document.createElement("div");S.style.fontSize="0.875rem",S.style.color=_,S.style.fontWeight="600",S.style.fontFamily="Georgia, serif",S.style.fontStyle="italic",S.textContent=e.author,f.appendChild(S),d.appendChild(f)}s.appendChild(d),t.appendChild(s);break}case"statement":{const s=document.createElement("div");s.style.margin="1rem 0",s.style.borderRadius="12px",s.style.border="1px solid #2d2d34",s.style.overflow="hidden",s.style.background="#18181b",s.style.boxShadow="0 4px 20px rgba(0,0,0,0.3)";const o=document.createElement("div");o.style.position="relative",o.style.width="100%",o.style.height=String(e.imageHeight||"380px"),o.style.overflow="hidden",o.style.backgroundSize="cover",o.style.backgroundPosition="center",o.style.backgroundRepeat="no-repeat";const l=e.image;if(l)o.style.backgroundImage=`url(${l})`;else{o.style.background="#202026";const c=document.createElement("div");c.style.position="absolute",c.style.inset="0",c.style.display="flex",c.style.alignItems="center",c.style.justifyContent="center",c.style.color="#a1a1aa",c.style.fontSize="0.88rem",c.style.fontWeight="600",c.textContent="No image uploaded",o.appendChild(c)}(e.textLayers||[]).forEach((c,a)=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${Math.max(0,Math.min(88,Number(c.x??8)))}%`,u.style.top=`${Math.max(0,Math.min(88,Number(c.y??8)))}%`,u.style.display="block",u.style.minWidth="100px",u.style.zIndex="10";const h=document.createElement("div");h.style.minWidth="90px",h.style.background="transparent",h.style.border="none",h.style.borderRadius="0",h.style.backdropFilter="none",h.style.backdropFilter="none";const d=document.createElement("div");d.className="cf-rt-text",d.style.color="#1a1a1a",d.style.minWidth="140px",d.style.minHeight="1.6em",d.style.textShadow="0 1px 2px rgba(255,255,255,0.7)",d.innerHTML=c.content||"",h.appendChild(d),u.appendChild(h),o.appendChild(u)}),s.appendChild(o),t.appendChild(s);break}case"audio":{if(e.mandatory){const o=this.state.mandatoryCompleted.includes(e.id),l=document.createElement("div");l.id=`mandatory-badge-${e.id}`,l.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(l.textContent="✓ COMPLETED",l.style.background="#052e16",l.style.color="#4ade80",l.style.border="1px solid #166534"):(l.textContent="⚠ MANDATORY — Listen to continue",l.style.background="#2a0a0a",l.style.color="#f87171",l.style.border="1px solid #7f1d1d"),t.appendChild(l)}const s=document.createElement("div");if(s.innerHTML=`
          <div style="margin-bottom:6px;font-size:10px;font-weight:700;letter-spacing:0.15em;color:#c0392b;">AUDIO</div>
          <div style="font-size:14px;font-weight:600;color:#fafafa;margin-bottom:10px;">${e.label||"Audio Track"}</div>
          <audio id="audio-el-${e.id}" controls style="display:block;width:100%;border-radius:8px;background:transparent;">
            <source src="${e.src}">
            Your browser does not support audio.
          </audio>
        `,t.appendChild(s),e.mandatory){const o=e.id,l=this.state.mandatoryCompleted.includes(o);requestAnimationFrame(()=>{const c=document.getElementById(`audio-el-${o}`);if(c){if(!l){let a=0;c.addEventListener("timeupdate",()=>{c.seeking||(a=Math.max(a,c.currentTime))}),c.addEventListener("seeking",()=>{c.currentTime>a+1&&(c.currentTime=a)})}c.addEventListener("ended",()=>{this.markMandatoryComplete(o)})}})}break}case"process":t.innerHTML=this.renderProcessHTML(e),requestAnimationFrame(()=>this.attachProcessListeners(e.id,e.steps.length));break;case"game_quiz":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const p=document.createElement("div");p.id=`mandatory-badge-${s}`,p.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(p.textContent="✓ COMPLETED",p.style.background="#052e16",p.style.color="#4ade80",p.style.border="1px solid #166534"):(p.textContent="⚠ MANDATORY — Complete to continue",p.style.background="#2a0a0a",p.style.color="#f87171",p.style.border="1px solid #7f1d1d"),t.appendChild(p)}const l=document.createElement("div");l.style.position="relative",l.style.width="100%",l.style.maxWidth="800px",l.style.margin="0 auto",l.style.aspectRatio="800 / 450",l.style.backgroundColor="#0f172a",l.style.borderRadius="8px",l.style.overflow="hidden",l.style.boxShadow="0 10px 15px -3px rgba(0, 0, 0, 0.3)";const c=document.createElement("canvas"),a=`kaboom-canvas-${s}`;c.id=a,c.style.width="100%",c.style.height="100%",c.style.display="block",l.appendChild(c);const u=document.createElement("div");l.appendChild(u),t.appendChild(l);const h=()=>{if(!document.body.contains(l)){document.removeEventListener("fullscreenchange",h);return}document.fullscreenElement||l.classList.remove("cf-rt-game-fullslide")};document.addEventListener("fullscreenchange",h);const d=p=>{if(!document.body.contains(l)){document.removeEventListener("keydown",d);return}p.key==="Escape"&&l.classList.contains("cf-rt-game-fullslide")&&l.classList.remove("cf-rt-game-fullslide")};document.addEventListener("keydown",d),requestAnimationFrame(()=>{Wu(e,a,u,()=>document.fullscreenElement||l.classList.contains("cf-rt-game-fullslide")?(document.fullscreenElement&&document.exitFullscreen().catch(p=>console.error("Exit fullscreen failed:",p)),l.classList.remove("cf-rt-game-fullslide"),!1):(l.requestFullscreen?l.requestFullscreen().catch(p=>{console.warn("Fullscreen request failed, falling back to CSS full-slide mode:",p),l.classList.add("cf-rt-game-fullslide")}):l.classList.add("cf-rt-game-fullslide"),!0),p=>{this.submitGenericQuiz(s,p/100)})});break}default:return null}return this.applyComponentAnimation(t,n,i),t}renderQuizHTML(e){const t=this.state.quizScores[e.id],n=t&&t.score>0,i=e.questionImage,r=e.options.map((o,l)=>`
      <label class="cf-rt-quiz-option" data-quiz-id="${e.id}" data-option-idx="${l}" ${n?'style="opacity:0.6;cursor:not-allowed;"':""}>
        <input type="radio" name="quiz-${e.id}" value="${l}" ${n?"disabled":""} ${n&&l===e.correctAnswer?"checked":""} />
        <span class="cf-rt-quiz-option-text">${o}</span>
      </label>
    `).join(""),s=i?`<div style="margin:0.75rem 0;"><img src="${i}" alt="Question image" style="max-width:100%;max-height:280px;object-fit:contain;border-radius:8px;border:1.5px solid #3f3f46;display:block;"/></div>`:"";return`
      <div class="cf-rt-quiz-badge">QUIZ</div>
      <div class="cf-rt-quiz-question">${e.question}</div>
      ${s}
      <div class="cf-rt-quiz-options">${r}</div>
      <button class="cf-rt-quiz-submit" data-quiz-id="${e.id}" disabled ${n?'style="opacity:0.6;cursor:not-allowed;"':""}>${n?"Submitted":"Submit Answer"}</button>
      <div class="cf-rt-quiz-feedback" id="feedback-${e.id}">
        ${n?'<span style="color:#4ade80">✓ Correct!</span>':""}
      </div>
    `}attachQuizListeners(e){const t=document.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${e}"]`),n=document.querySelectorAll(`input[name="quiz-${e}"]`);if(!t)return;const i=this.state.quizScores[e];i&&i.score>0||n.forEach(r=>{r.addEventListener("change",()=>{t.disabled=!1})}),t.addEventListener("click",async()=>{const r=document.querySelector(`input[name="quiz-${e}"]:checked`);if(r){await this.submitQuiz(e,Number(r.value));const s=this.state.quizScores[e],o=s&&s.score>0;o?(t.disabled=!0,n.forEach(c=>{c.disabled=!0})):t.disabled=!1;const l=document.getElementById(`feedback-${e}`);l&&(l.innerHTML=o?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>')}})}renderFlashcardHTML(e){const t=e.imageUrl,n=!!e.isSolid,i=e.color||"#8b1a1a",r=t?`background: linear-gradient(rgba(0,0,0,0.4),rgba(0,0,0,0.4)), url('${t}') center / cover no-repeat;`:n?`background:${i};`:`background:${e.frontBackground||"linear-gradient(145deg, #1a0a0a 0%, #3d1010 60%, #6b1a1a 100%)"};`,s=n?`background:${i};`:`background:${e.backBackground||"linear-gradient(145deg, #1e1e24 0%, #18181b 100%)"}`,o=n?"#ffffff":e.backTextColor||"#ffffff",l=n?"rgba(255,255,255,0.68)":e.backBadgeColor||"#ef4444";return`
      <div class="cf-rt-flashcard-scene">
        <div class="cf-rt-flashcard-inner">
          <div class="cf-rt-flashcard-face cf-rt-flashcard-front" style="${r}border:1px solid ${e.frontBorder||"#4d2020"};box-shadow:0 8px 32px ${e.frontShadow||"rgba(139,26,26,0.25)"};">
            <div class="cf-rt-flashcard-label" style="color:${e.frontBadgeColor||"rgba(255,255,255,0.68)"};">QUESTION</div>
            <div class="cf-rt-flashcard-text">${e.front}</div>
            <div class="cf-rt-flashcard-hint" style="color:rgba(255,255,255,0.78);">↻ Click to flip</div>
          </div>
          <div class="cf-rt-flashcard-face cf-rt-flashcard-back" style="${s};border:2px solid ${e.backBorder||"#2d2d34"};box-shadow:0 8px 32px ${e.backShadow||"rgba(139,26,26,0.12)"};">
            <div class="cf-rt-flashcard-label" style="color:${l};">ANSWER</div>
            <div class="cf-rt-flashcard-text" style="color:${o};">${e.back}</div>
            <div class="cf-rt-flashcard-hint" style="color:${o};">↻ Click to flip back</div>
          </div>
        </div>
      </div>
    `}renderProcessHTML(e){if(!e.steps||e.steps.length===0)return"<p>No steps.</p>";const t=this.course.slides[this.state.currentSlide];let n="#18181b";if(t&&t.background){const h=t.background;h.type==="color"&&h.value&&(n=h.value)}const i=this.getContrastColor(n)==="#ffffff",r=i?"#1a1a1e":"#ffffff",s=i?"#27272a":"#ead0d0",o=i?"#09090b":"#fdf8f8",l=i?"#fafafa":"#1a0a0a",c=i?"#a1a1aa":"#333333",a=i?"#27272a":"#ead0d0";let u=`<div class="cf-rt-process-block" id="proc-${e.id}" data-step="0" style="background:${r};border-radius:12px;padding:24px;border:1px solid ${s};">`;u+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">',u+=`<div style="font-weight:600;color:#c0392b;" id="proc-label-${e.id}">Step 1 of ${e.steps.length}</div>`,u+="<div>",u+=`<button class="cf-rt-nav-btn" style="padding:6px 12px;font-size:12px;margin-right:8px;" id="proc-prev-${e.id}">Prev</button>`,u+=`<button class="cf-rt-nav-btn cf-rt-nav-btn-primary" style="padding:6px 12px;font-size:12px;" id="proc-next-${e.id}">Next</button>`,u+="</div></div>",u+=`<div style="background:${o};padding:16px;border-radius:8px;min-height:120px;">`,e.steps.forEach((h,d)=>{u+=`<div id="proc-step-${e.id}-${d}" style="display:${d===0?"block":"none"};">`,u+=`<h3 style="margin-bottom:8px;color:${l};font-size:18px;">${h.title||""}</h3>`,u+=`<div style="color:${c};line-height:1.6;">${h.content||""}</div>`,u+="</div>"}),u+="</div>",u+='<div style="display:flex;justify-content:center;gap:6px;margin-top:16px;">';for(let h=0;h<e.steps.length;h++)u+=`<div id="proc-dot-${e.id}-${h}" style="width:8px;height:8px;border-radius:4px;background:${h===0?"#8b1a1a":a};transition:background 0.2s;"></div>`;return u+="</div>",u+="</div>",u}attachProcessListeners(e,t){const n=document.getElementById(`proc-${e}`),i=document.getElementById(`proc-prev-${e}`),r=document.getElementById(`proc-next-${e}`),s=document.getElementById(`proc-label-${e}`);if(!n||!i||!r||!s)return;const o=()=>{const l=parseInt(n.getAttribute("data-step")||"0",10);s.innerText=`Step ${l+1} of ${t}`,i.disabled=l<=0,r.disabled=l>=t-1;for(let c=0;c<t;c++){const a=document.getElementById(`proc-step-${e}-${c}`),u=document.getElementById(`proc-dot-${e}-${c}`);a&&(a.style.display=c===l?"block":"none"),u&&(u.style.background=c===l?"#8b1a1a":"#27272a")}};o(),i.addEventListener("click",()=>{let l=parseInt(n.getAttribute("data-step")||"0",10);l>0&&(l--,n.setAttribute("data-step",String(l)),o())}),r.addEventListener("click",()=>{let l=parseInt(n.getAttribute("data-step")||"0",10);l<t-1&&(l++,n.setAttribute("data-step",String(l)),o())})}renderLayerVisibility(){document.querySelectorAll(".cf-rt-layer").forEach(e=>{const t=e.dataset.layerId;if(t){const n=this.state.layerVisibility[t]??!0;e.style.display=n?"block":"none"}})}renderFeedback(e,t="info"){let n=document.querySelector(".cf-rt-quiz-feedback:empty");if(!n){n=document.createElement("div"),n.className=`cf-rt-toast cf-rt-toast-${t}`,n.textContent=e,document.body.appendChild(n),setTimeout(()=>{n.classList.add("cf-rt-toast-exit"),setTimeout(()=>n.remove(),300)},2e3);return}n.textContent=e,n.className=`cf-rt-quiz-feedback cf-rt-feedback-${t}`}updateNavUI(e){const t=this.course.slides.length,n=document.getElementById("cf-progress-bar");if(n){const l=(e+1)/t*100;n.style.width=`${l}%`}const i=document.getElementById("cf-slide-counter");i&&(i.textContent=`${e+1} / ${t}`);const r=document.getElementById("cf-prev-btn"),s=document.getElementById("cf-next-btn");r&&(r.disabled=e<=0);let o=document.getElementById("cf-finish-btn");!o&&s&&s.parentElement&&(o=document.createElement("button"),o.id="cf-finish-btn",o.className="cf-rt-nav-btn cf-rt-nav-btn-primary",o.textContent="Finish Course",o.addEventListener("click",()=>{if(o.disabled)return;const l=[...this.mandatoryIds].every(h=>this.state.mandatoryCompleted.includes(h)),c=this.state.visitedSlides.every(h=>h===!0);if(!l||!c){this.renderFeedback("You must view all slides and complete all mandatory items before finishing.","incorrect");return}this.reportScore(),this.checkCompletion(!0);const a=this.calculateScore(),u=window.__CF_XAPI_REPORT_COMPLETION;typeof u=="function"&&u(a.pct),this.scorm.isConnected&&(this.sessionFinished=!0,this.scorm.finish()),o.disabled=!0,this.renderFeedback("Course finished successfully.","correct")}),s.parentElement.appendChild(o)),e===t-1?(s&&(s.style.display="none"),o&&(o.style.display="inline-flex")):(s&&(s.style.display="inline-flex",s.disabled=!1),o&&(o.style.display="none"))}registerKeyboardNav(){document.addEventListener("keydown",e=>{const t=e.target;t&&(t.tagName==="CANVAS"||t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable)||document.activeElement&&(document.activeElement.tagName==="CANVAS"||document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.getAttribute("contenteditable")==="true")||(e.key==="ArrowRight"||e.key==="ArrowDown"?(e.preventDefault(),this.nextSlide()):(e.key==="ArrowLeft"||e.key==="ArrowUp")&&(e.preventDefault(),this.prevSlide()))})}};window.CourseForgeRuntime={boot:async e=>{const t=new lh;await t.boot(e),window.__cfRuntime=t,window.__cfRestart=()=>t.restartCourse()}},document.addEventListener("DOMContentLoaded",()=>{const e=window.__CF_COURSE_DATA;e&&window.CourseForgeRuntime.boot(e)})})();
