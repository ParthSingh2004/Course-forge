(function(){var eo=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),to=500;function or(e){return e&&typeof e.LMSInitialize=="function"}function lr(e){return e&&typeof e.Initialize=="function"}function ss(e){let t=e,n=0;for(;t&&n<to;){try{if(lr(t.API_1484_11))return{api:t.API_1484_11,mode:"2004"};if(or(t.API))return{api:t.API,mode:"1.2"}}catch{return null}try{if(t.parent&&t.parent!==t)t=t.parent;else break}catch{break}n++}return null}function no(){try{if(lr(window.API_1484_11))return{api:window.API_1484_11,mode:"2004"};if(or(window.API))return{api:window.API,mode:"1.2"}}catch{}try{const e=ss(window.parent);if(e)return e}catch{}try{if(window.opener){if(lr(window.opener.API_1484_11))return{api:window.opener.API_1484_11,mode:"2004"};if(or(window.opener.API))return{api:window.opener.API,mode:"1.2"};const e=ss(window.opener);if(e)return e}}catch{}return null}function io(e){try{const t=String(e).split(":");return`PT${Math.max(0,parseInt(t[0]??"0",10)||0)}H${Math.max(0,parseInt(t[1]??"0",10)||0)}M${Math.max(0,Math.round(parseFloat(t[2]??"0")||0))}S`}catch{return"PT0H0M0S"}}var ro=class{constructor(){this.api=null,this.mode=null,this.initialized=!1,this.finished=!1,this._lastError={code:"0",message:"",diagnostic:""}}initialize(){if(this.initialized)return console.warn("[ScormAPI] Already initialized"),!0;const e=no();return this.api=e?.api??null,this.mode=e?.mode??null,!this.api||!this.mode?(console.warn("[ScormAPI] No LMS API found. Running in offline/preview mode. SCORM calls will be no-ops."),!1):(this.mode==="2004"?this.callApi("Initialize",""):this.callApi("LMSInitialize",""))==="true"?(this.initialized=!0,console.info(`[ScormAPI] ${this.mode} LMS connection initialized successfully`),!0):(console.error("[ScormAPI] LMS initialize failed:",this._lastError),!1)}getValue(e){if(!this.ensureReady("getValue"))return"";if(this.mode==="2004"){if(e==="cmi.core.lesson_status"){const t=this.callApi("GetValue","cmi.success_status"),n=this.callApi("GetValue","cmi.completion_status");return t==="passed"||t==="failed"?t:n==="completed"||n==="incomplete"||n==="not attempted"?n:""}if(e==="cmi.core.lesson_location")return this.callApi("GetValue","cmi.location");if(e==="cmi.core.lesson_mode")return this.callApi("GetValue","cmi.mode");if(e==="cmi.student_data.mastery_score"){const t=parseFloat(this.callApi("GetValue","cmi.scaled_passing_score"));return!isNaN(t)&&t>0?String(Math.round(t*100)):""}if(e==="cmi.core.score.raw")return this.callApi("GetValue","cmi.score.raw");if(e==="cmi.core.score.max")return this.callApi("GetValue","cmi.score.max");if(e==="cmi.core.score.min")return this.callApi("GetValue","cmi.score.min");if(e==="cmi.core.session_time")return this.callApi("GetValue","cmi.session_time")}return this.mode==="2004"?this.callApi("GetValue",e):this.callApi("LMSGetValue",e)}setValue(e,t){if(!this.ensureReady("setValue"))return!1;if(this.mode==="2004"){if(e==="cmi.core.lesson_status"){const n=String(t||"").toLowerCase(),i=[];return n==="passed"||n==="failed"?(i.push(this.callApi("SetValue","cmi.success_status",n)==="true"),i.push(this.callApi("SetValue","cmi.completion_status","completed")==="true"),i.every(Boolean)):n==="completed"?this.callApi("SetValue","cmi.completion_status","completed")==="true":n==="incomplete"||n==="not attempted"?this.callApi("SetValue","cmi.completion_status",n)==="true":this.callApi("SetValue","cmi.completion_status",n||"unknown")==="true"}if(e==="cmi.core.lesson_location")return this.callApi("SetValue","cmi.location",t)==="true";if(e==="cmi.core.score.raw"){const n=this.callApi("SetValue","cmi.score.raw",t)==="true",i=Number(t),r=isNaN(i)?!0:this.callApi("SetValue","cmi.score.scaled",String(Math.max(0,Math.min(1,i/100))))==="true";return n&&r}if(e==="cmi.core.score.max")return this.callApi("SetValue","cmi.score.max",t)==="true";if(e==="cmi.core.score.min")return this.callApi("SetValue","cmi.score.min",t)==="true";if(e==="cmi.core.session_time"){const n=io(t);return console.debug(`[ScormAPI] session_time converted: "${t}" → "${n}"`),this.callApi("SetValue","cmi.session_time",n)==="true"}}return(this.mode==="2004"?this.callApi("SetValue",e,t):this.callApi("LMSSetValue",e,t))==="true"}commit(){if(!this.ensureReady("commit"))return!1;const e=this.mode==="2004"?this.callApi("Commit",""):this.callApi("LMSCommit","");return e!=="true"&&console.error("[ScormAPI] Commit() failed — LMS did not acknowledge. suspend_data may not be persisted.",this._lastError),e==="true"}finish(){return this.finished?!0:!this.initialized||!this.api||!this.mode?!1:(this.mode==="2004"?this.callApi("SetValue","cmi.exit","suspend"):this.callApi("LMSSetValue","cmi.core.exit","suspend"),this.commit(),console.info("[ScormAPI] Calling Terminate/LMSFinish — session will be closed."),(this.mode==="2004"?this.callApi("Terminate",""):this.callApi("LMSFinish",""))==="true"?(this.finished=!0,this.initialized=!1,console.info("[ScormAPI] LMS connection terminated"),!0):(console.error("[ScormAPI] LMS finish failed:",this._lastError),!1))}get isConnected(){return this.initialized&&this.api!==null}get lastError(){return{...this._lastError}}get version(){return this.mode}callApi(e,...t){if(!this.api)return"false";try{const n=this.api[e];if(typeof n!="function")return console.error(`[ScormAPI] LMS API missing method: ${e}`),"false";const i=n.apply(this.api,t);return this.inspectError(),i??"false"}catch(n){return console.error(`[ScormAPI] Exception in ${e}:`,n),"false"}}inspectError(){if(!(!this.api||!this.mode))try{const e=this.mode==="2004"?this.api.GetLastError():this.api.LMSGetLastError();this._lastError={code:e,message:e!=="0"?this.mode==="2004"?this.api.GetErrorString(e):this.api.LMSGetErrorString(e):"",diagnostic:e!=="0"?this.mode==="2004"?this.api.GetDiagnostic(e):this.api.LMSGetDiagnostic(e):""},e!=="0"&&console.warn(`[ScormAPI] LMS Error ${e}: ${this._lastError.message}`,this._lastError.diagnostic)}catch{}}ensureReady(e){return this.api?this.initialized?this.finished?(console.warn(`[ScormAPI] ${e} called after finish()`),!1):!0:(console.warn(`[ScormAPI] ${e} called before initialize()`),!1):!1}},as,os,ls,cs,ds,us,hs,fs,ps,vh="184",_h=0,yh=1,xh=1,Sh=100,bh=204,Mh=205,Eh=0,Th=1,Ah=2,wh=3,Ch=4,Rh=5,Ph=6,Ih=7,Lh=0,Dh=300,Uh=301,cr=1e3,Kt=1001,dr=1002,yt=1003,so=1004,ao=1005,Et=1006,oo=1007,ur=1008,vn=1009,lo=1010,co=1011,ms=1012,uo=1013,_n=1014,Ei=1015,yn=1016,gs=1017,vs=1018,_s=1020,ho=35902,fo=35899,po=1021,mo=1022,ii=1023,ri=1026,ys=1027,go=1028,xs=1029,Ti=1030,Ss=1031,bs=1033,vo=33776,_o=33777,yo=33778,xo=33779,So=35840,bo=35841,Mo=35842,Eo=35843,To=36196,Ao=37492,wo=37496,Co=37488,Ro=37489,Po=37490,Io=37491,Lo=37808,Do=37809,Uo=37810,No=37811,Fo=37812,Oo=37813,Bo=37814,ko=37815,zo=37816,Vo=37817,Ho=37818,Go=37819,Wo=37820,Xo=37821,$o=36492,qo=36494,Yo=36495,jo=36283,Ko=36284,Zo=36285,Jo=36286,Ai=2300,hr=2301,fr=2302,Ms=2303,Es=2400,Ts=2401,As=2402,Qo=3200,Nh="",Ut="srgb",pr="srgb-linear",wi="linear",Ci="srgb",mr=7680,Fh=519,el=35044,Oh="300 es",Rn=2e3,Bh=2001;function tl(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function nl(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function si(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function il(){const e=si("canvas");return e.style.display="block",e}var ws={},Pn=null;function Cs(...e){const t="THREE."+e.shift();Pn?Pn("log",t,...e):console.log(t,...e)}function Rs(e){const t=e[0];if(typeof t=="string"&&t.startsWith("TSL:")){const n=e[1];n&&n.isStackTrace?e[0]+=" "+n.getLocation():e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function Te(...e){e=Rs(e);const t="THREE."+e.shift();if(Pn)Pn("warn",t,...e);else{const n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Ce(...e){e=Rs(e);const t="THREE."+e.shift();if(Pn)Pn("error",t,...e);else{const n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function gr(...e){const t=e.join(" ");t in ws||(ws[t]=!0,Te(...e))}function rl(e,t,n){return new Promise(function(i,r){function s(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:r();break;case e.TIMEOUT_EXPIRED:setTimeout(s,n);break;default:i()}}setTimeout(s,n)})}var sl={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,s=i.length;r<s;r++)i[r].call(this,e);e.target=null}}},mt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ps=1234567,ai=Math.PI/180,oi=180/Math.PI;function In(){const e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(mt[e&255]+mt[e>>8&255]+mt[e>>16&255]+mt[e>>24&255]+"-"+mt[t&255]+mt[t>>8&255]+"-"+mt[t>>16&15|64]+mt[t>>24&255]+"-"+mt[n&63|128]+mt[n>>8&255]+"-"+mt[n>>16&255]+mt[n>>24&255]+mt[i&255]+mt[i>>8&255]+mt[i>>16&255]+mt[i>>24&255]).toLowerCase()}function ze(e,t,n){return Math.max(t,Math.min(n,e))}function vr(e,t){return(e%t+t)%t}function al(e,t,n,i,r){return i+(e-t)*(r-i)/(n-t)}function ol(e,t,n){return e!==t?(n-e)/(t-e):0}function li(e,t,n){return(1-n)*e+n*t}function ll(e,t,n,i){return li(e,t,1-Math.exp(-n*i))}function cl(e,t=1){return t-Math.abs(vr(e,t*2)-t)}function dl(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function ul(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function hl(e,t){return e+Math.floor(Math.random()*(t-e+1))}function fl(e,t){return e+Math.random()*(t-e)}function pl(e){return e*(.5-Math.random())}function ml(e){e!==void 0&&(Ps=e);let t=Ps+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function gl(e){return e*ai}function vl(e){return e*oi}function _l(e){return(e&e-1)===0&&e!==0}function yl(e){return Math.pow(2,Math.ceil(Math.log(e)/Math.LN2))}function xl(e){return Math.pow(2,Math.floor(Math.log(e)/Math.LN2))}function Sl(e,t,n,i,r){const s=Math.cos,o=Math.sin,l=s(n/2),c=o(n/2),a=s((t+i)/2),u=o((t+i)/2),h=s((t-i)/2),d=o((t-i)/2),f=s((i-t)/2),v=o((i-t)/2);switch(r){case"XYX":e.set(l*u,c*h,c*d,l*a);break;case"YZY":e.set(c*d,l*u,c*h,l*a);break;case"ZXZ":e.set(c*h,c*d,l*u,l*a);break;case"XZX":e.set(l*u,c*v,c*f,l*a);break;case"YXY":e.set(c*f,l*u,c*v,l*a);break;case"ZYZ":e.set(c*v,c*f,l*u,l*a);break;default:Te("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Ln(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw new Error("Invalid component type.")}}function xt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw new Error("Invalid component type.")}}var Ri={DEG2RAD:ai,RAD2DEG:oi,generateUUID:In,clamp:ze,euclideanModulo:vr,mapLinear:al,inverseLerp:ol,lerp:li,damp:ll,pingpong:cl,smoothstep:dl,smootherstep:ul,randInt:hl,randFloat:fl,randFloatSpread:pl,seededRandom:ml,degToRad:gl,radToDeg:vl,isPowerOfTwo:_l,ceilPowerOfTwo:yl,floorPowerOfTwo:xl,setQuaternionFromProperEuler:Sl,normalize:xt,denormalize:Ln};hs=Symbol.iterator;var Ze=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ze(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ze(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,s=this.y-e.y;return this.x=r*n-s*i+e.x,this.y=r*i+s*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[hs](){yield this.x,yield this.y}};as=Ze,as.prototype.isVector2=!0;var Sn=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,s,o){let l=n[i+0],c=n[i+1],a=n[i+2],u=n[i+3],h=r[s+0],d=r[s+1],f=r[s+2],v=r[s+3];if(u!==v||l!==h||c!==d||a!==f){let g=l*h+c*d+a*f+u*v;g<0&&(h=-h,d=-d,f=-f,v=-v,g=-g);let m=1-o;if(g<.9995){const p=Math.acos(g),y=Math.sin(p);m=Math.sin(m*p)/y,o=Math.sin(o*p)/y,l=l*m+h*o,c=c*m+d*o,a=a*m+f*o,u=u*m+v*o}else{l=l*m+h*o,c=c*m+d*o,a=a*m+f*o,u=u*m+v*o;const p=1/Math.sqrt(l*l+c*c+a*a+u*u);l*=p,c*=p,a*=p,u*=p}}e[t]=l,e[t+1]=c,e[t+2]=a,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,s){const o=n[i],l=n[i+1],c=n[i+2],a=n[i+3],u=r[s],h=r[s+1],d=r[s+2],f=r[s+3];return e[t]=o*f+a*u+l*d-c*h,e[t+1]=l*f+a*h+c*u-o*d,e[t+2]=c*f+a*d+o*h-l*u,e[t+3]=a*f-o*u-l*h-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,s=e._order,o=Math.cos,l=Math.sin,c=o(n/2),a=o(i/2),u=o(r/2),h=l(n/2),d=l(i/2),f=l(r/2);switch(s){case"XYZ":this._x=h*a*u+c*d*f,this._y=c*d*u-h*a*f,this._z=c*a*f+h*d*u,this._w=c*a*u-h*d*f;break;case"YXZ":this._x=h*a*u+c*d*f,this._y=c*d*u-h*a*f,this._z=c*a*f-h*d*u,this._w=c*a*u+h*d*f;break;case"ZXY":this._x=h*a*u-c*d*f,this._y=c*d*u+h*a*f,this._z=c*a*f+h*d*u,this._w=c*a*u-h*d*f;break;case"ZYX":this._x=h*a*u-c*d*f,this._y=c*d*u+h*a*f,this._z=c*a*f-h*d*u,this._w=c*a*u+h*d*f;break;case"YZX":this._x=h*a*u+c*d*f,this._y=c*d*u+h*a*f,this._z=c*a*f-h*d*u,this._w=c*a*u-h*d*f;break;case"XZY":this._x=h*a*u-c*d*f,this._y=c*d*u-h*a*f,this._z=c*a*f+h*d*u,this._w=c*a*u+h*d*f;break;default:Te("Quaternion: .setFromEuler() encountered an unknown order: "+s)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],s=t[1],o=t[5],l=t[9],c=t[2],a=t[6],u=t[10],h=n+o+u;if(h>0){const d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(a-l)*d,this._y=(r-c)*d,this._z=(s-i)*d}else if(n>o&&n>u){const d=2*Math.sqrt(1+n-o-u);this._w=(a-l)/d,this._x=.25*d,this._y=(i+s)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+s)/d,this._y=.25*d,this._z=(l+a)/d}else{const d=2*Math.sqrt(1+u-n-o);this._w=(s-i)/d,this._x=(r+c)/d,this._y=(l+a)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ze(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,s=e._w,o=t._x,l=t._y,c=t._z,a=t._w;return this._x=n*a+s*o+i*c-r*l,this._y=i*a+s*l+r*o-n*c,this._z=r*a+s*c+n*l-i*o,this._w=s*a-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,s=e._w,o=this.dot(e);o<0&&(n=-n,i=-i,r=-r,s=-s,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),a=Math.sin(c);l=Math.sin(l*c)/a,t=Math.sin(t*c)/a,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+s*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+s*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};fs=Symbol.iterator;var V=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Is.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Is.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,s=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*s,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*s,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*s,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,s=e.y,o=e.z,l=e.w,c=2*(s*i-o*n),a=2*(o*t-r*i),u=2*(r*n-s*t);return this.x=t+l*c+s*u-o*a,this.y=n+l*a+o*c-r*u,this.z=i+l*u+r*a-s*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ze(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,s=t.x,o=t.y,l=t.z;return this.x=i*l-r*o,this.y=r*s-n*l,this.z=n*o-i*s,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _r.copy(this).projectOnVector(e),this.sub(_r)}reflect(e){return this.sub(_r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ze(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[fs](){yield this.x,yield this.y,yield this.z}};os=V,os.prototype.isVector3=!0;var _r=new V,Is=new Sn,Ne=class{constructor(e,t,n,i,r,s,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,s,o,l,c)}set(e,t,n,i,r,s,o,l,c){const a=this.elements;return a[0]=e,a[1]=i,a[2]=o,a[3]=t,a[4]=r,a[5]=l,a[6]=n,a[7]=s,a[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,s=n[0],o=n[3],l=n[6],c=n[1],a=n[4],u=n[7],h=n[2],d=n[5],f=n[8],v=i[0],g=i[3],m=i[6],p=i[1],y=i[4],x=i[7],S=i[2],C=i[5],A=i[8];return r[0]=s*v+o*p+l*S,r[3]=s*g+o*y+l*C,r[6]=s*m+o*x+l*A,r[1]=c*v+a*p+u*S,r[4]=c*g+a*y+u*C,r[7]=c*m+a*x+u*A,r[2]=h*v+d*p+f*S,r[5]=h*g+d*y+f*C,r[8]=h*m+d*x+f*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],o=e[5],l=e[6],c=e[7],a=e[8];return t*s*a-t*o*c-n*r*a+n*o*l+i*r*c-i*s*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],o=e[5],l=e[6],c=e[7],a=e[8],u=a*s-o*c,h=o*l-a*r,d=c*r-s*l,f=t*u+n*h+i*d;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/f;return e[0]=u*v,e[1]=(i*c-a*n)*v,e[2]=(o*n-i*s)*v,e[3]=h*v,e[4]=(a*t-i*l)*v,e[5]=(i*r-o*t)*v,e[6]=d*v,e[7]=(n*l-c*t)*v,e[8]=(s*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,s,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*s+c*o)+s+e,-i*c,i*l,-i*(-c*s+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(yr.makeScale(e,t)),this}rotate(e){return this.premultiply(yr.makeRotation(-e)),this}translate(e,t){return this.premultiply(yr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};ls=Ne,ls.prototype.isMatrix3=!0;var yr=new Ne,Ls=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ds=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bl(){const e={enabled:!0,workingColorSpace:pr,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer==="srgb"&&(r.r=Zt(r.r),r.g=Zt(r.g),r.b=Zt(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer==="srgb"&&(r.r=Dn(r.r),r.g=Dn(r.g),r.b=Dn(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===""?wi:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return gr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),e.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return gr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),e.colorSpaceToWorking(r,s)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return e.define({[pr]:{primaries:t,whitePoint:i,transfer:wi,toXYZ:Ls,fromXYZ:Ds,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Ut},outputColorSpaceConfig:{drawingBufferColorSpace:Ut}},[Ut]:{primaries:t,whitePoint:i,transfer:Ci,toXYZ:Ls,fromXYZ:Ds,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Ut}}}),e}var He=bl();function Zt(e){return e<.04045?e*.0773993808:Math.pow(e*.9478672986+.0521327014,2.4)}function Dn(e){return e<.0031308?e*12.92:1.055*Math.pow(e,.41666)-.055}var Un,Ml=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Un===void 0&&(Un=si("canvas")),Un.width=e.width,Un.height=e.height;const i=Un.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Un}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=si("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let s=0;s<r.length;s++)r[s]=Zt(r[s]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Zt(t[n]/255)*255):t[n]=Zt(t[n]);return{data:t,width:e.width,height:e.height}}else return Te("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},El=0,xr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:El++}),this.uuid=In(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let s=0,o=i.length;s<o;s++)i[s].isDataTexture?r.push(Sr(i[s].image)):r.push(Sr(i[s]))}else r=Sr(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Sr(e){return typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap?Ml.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(Te("Texture: Unable to serialize Texture."),{})}var Tl=0,br=new V,Ct=class sr extends xn{constructor(t=sr.DEFAULT_IMAGE,n=sr.DEFAULT_MAPPING,i=Kt,r=Kt,s=Et,o=ur,l=ii,c=vn,a=sr.DEFAULT_ANISOTROPY,u=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tl++}),this.uuid=In(),this.name="",this.source=new xr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=a,this.format=l,this.internalFormat=null,this.type=c,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(br).x}get height(){return this.source.getSize(br).y}get depth(){return this.source.getSize(br).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const n in t){const i=t[n];if(i===void 0){Te(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}const r=this[n];if(r===void 0){Te(`Texture.setValues(): property '${n}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[n]=i}}toJSON(t){const n=t===void 0||typeof t=="string";if(!n&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cr:t.x=t.x-Math.floor(t.x);break;case Kt:t.x=t.x<0?0:1;break;case dr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cr:t.y=t.y-Math.floor(t.y);break;case Kt:t.y=t.y<0?0:1;break;case dr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ct.DEFAULT_IMAGE=null,Ct.DEFAULT_MAPPING=300,Ct.DEFAULT_ANISOTROPY=1,ps=Symbol.iterator;var ot=class{constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i+s[12]*r,this.y=s[1]*t+s[5]*n+s[9]*i+s[13]*r,this.z=s[2]*t+s[6]*n+s[10]*i+s[14]*r,this.w=s[3]*t+s[7]*n+s[11]*i+s[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const l=e.elements,c=l[0],a=l[4],u=l[8],h=l[1],d=l[5],f=l[9],v=l[2],g=l[6],m=l[10];if(Math.abs(a-h)<.01&&Math.abs(u-v)<.01&&Math.abs(f-g)<.01){if(Math.abs(a+h)<.1&&Math.abs(u+v)<.1&&Math.abs(f+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(c+1)/2,x=(d+1)/2,S=(m+1)/2,C=(a+h)/4,A=(u+v)/4,T=(f+g)/4;return y>x&&y>S?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=C/n,r=A/n):x>S?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=C/i,r=T/i):S<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(S),n=A/r,i=T/r),this.set(n,i,r,t),this}let p=Math.sqrt((g-f)*(g-f)+(u-v)*(u-v)+(h-a)*(h-a));return Math.abs(p)<.001&&(p=1),this.x=(g-f)/p,this.y=(u-v)/p,this.z=(h-a)/p,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ze(this.x,e.x,t.x),this.y=ze(this.y,e.y,t.y),this.z=ze(this.z,e.z,t.z),this.w=ze(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ze(this.x,e,t),this.y=ze(this.y,e,t),this.z=ze(this.z,e,t),this.w=ze(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ze(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[ps](){yield this.x,yield this.y,yield this.z,yield this.w}};cs=ot,cs.prototype.isVector4=!0;var Al=class extends xn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Et,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ot(0,0,e,t),this.scissorTest=!1,this.viewport=new ot(0,0,e,t),this.textures=[];const i=new Ct({width:e,height:t,depth:n.depth}),r=n.count;for(let s=0;s<r;s++)this.textures[s]=i.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Et,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new xr(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},zt=class extends Al{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Us=class extends Ct{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=Kt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},wl=class extends Ct{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=Kt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ft=class Ya{constructor(t,n,i,r,s,o,l,c,a,u,h,d,f,v,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,i,r,s,o,l,c,a,u,h,d,f,v,g,m)}set(t,n,i,r,s,o,l,c,a,u,h,d,f,v,g,m){const p=this.elements;return p[0]=t,p[4]=n,p[8]=i,p[12]=r,p[1]=s,p[5]=o,p[9]=l,p[13]=c,p[2]=a,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=v,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ya().fromArray(this.elements)}copy(t){const n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(t){const n=this.elements,i=t.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(t){const n=t.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(t,n,i){return this.determinant()===0?(t.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,n,i){return this.set(t.x,n.x,i.x,0,t.y,n.y,i.y,0,t.z,n.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const n=this.elements,i=t.elements,r=1/Nn.setFromMatrixColumn(t,0).length(),s=1/Nn.setFromMatrixColumn(t,1).length(),o=1/Nn.setFromMatrixColumn(t,2).length();return n[0]=i[0]*r,n[1]=i[1]*r,n[2]=i[2]*r,n[3]=0,n[4]=i[4]*s,n[5]=i[5]*s,n[6]=i[6]*s,n[7]=0,n[8]=i[8]*o,n[9]=i[9]*o,n[10]=i[10]*o,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(t){const n=this.elements,i=t.x,r=t.y,s=t.z,o=Math.cos(i),l=Math.sin(i),c=Math.cos(r),a=Math.sin(r),u=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){const d=o*u,f=o*h,v=l*u,g=l*h;n[0]=c*u,n[4]=-c*h,n[8]=a,n[1]=f+v*a,n[5]=d-g*a,n[9]=-l*c,n[2]=g-d*a,n[6]=v+f*a,n[10]=o*c}else if(t.order==="YXZ"){const d=c*u,f=c*h,v=a*u,g=a*h;n[0]=d+g*l,n[4]=v*l-f,n[8]=o*a,n[1]=o*h,n[5]=o*u,n[9]=-l,n[2]=f*l-v,n[6]=g+d*l,n[10]=o*c}else if(t.order==="ZXY"){const d=c*u,f=c*h,v=a*u,g=a*h;n[0]=d-g*l,n[4]=-o*h,n[8]=v+f*l,n[1]=f+v*l,n[5]=o*u,n[9]=g-d*l,n[2]=-o*a,n[6]=l,n[10]=o*c}else if(t.order==="ZYX"){const d=o*u,f=o*h,v=l*u,g=l*h;n[0]=c*u,n[4]=v*a-f,n[8]=d*a+g,n[1]=c*h,n[5]=g*a+d,n[9]=f*a-v,n[2]=-a,n[6]=l*c,n[10]=o*c}else if(t.order==="YZX"){const d=o*c,f=o*a,v=l*c,g=l*a;n[0]=c*u,n[4]=g-d*h,n[8]=v*h+f,n[1]=h,n[5]=o*u,n[9]=-l*u,n[2]=-a*u,n[6]=f*h+v,n[10]=d-g*h}else if(t.order==="XZY"){const d=o*c,f=o*a,v=l*c,g=l*a;n[0]=c*u,n[4]=-h,n[8]=a*u,n[1]=d*h+g,n[5]=o*u,n[9]=f*h-v,n[2]=v*h-f,n[6]=l*u,n[10]=g*h+d}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Cl,t,Rl)}lookAt(t,n,i){const r=this.elements;return Tt.subVectors(t,n),Tt.lengthSq()===0&&(Tt.z=1),Tt.normalize(),sn.crossVectors(i,Tt),sn.lengthSq()===0&&(Math.abs(i.z)===1?Tt.x+=1e-4:Tt.z+=1e-4,Tt.normalize(),sn.crossVectors(i,Tt)),sn.normalize(),Pi.crossVectors(Tt,sn),r[0]=sn.x,r[4]=Pi.x,r[8]=Tt.x,r[1]=sn.y,r[5]=Pi.y,r[9]=Tt.y,r[2]=sn.z,r[6]=Pi.z,r[10]=Tt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){const i=t.elements,r=n.elements,s=this.elements,o=i[0],l=i[4],c=i[8],a=i[12],u=i[1],h=i[5],d=i[9],f=i[13],v=i[2],g=i[6],m=i[10],p=i[14],y=i[3],x=i[7],S=i[11],C=i[15],A=r[0],T=r[4],_=r[8],M=r[12],W=r[1],R=r[5],z=r[9],$=r[13],H=r[2],k=r[6],D=r[10],P=r[14],X=r[3],j=r[7],Q=r[11],se=r[15];return s[0]=o*A+l*W+c*H+a*X,s[4]=o*T+l*R+c*k+a*j,s[8]=o*_+l*z+c*D+a*Q,s[12]=o*M+l*$+c*P+a*se,s[1]=u*A+h*W+d*H+f*X,s[5]=u*T+h*R+d*k+f*j,s[9]=u*_+h*z+d*D+f*Q,s[13]=u*M+h*$+d*P+f*se,s[2]=v*A+g*W+m*H+p*X,s[6]=v*T+g*R+m*k+p*j,s[10]=v*_+g*z+m*D+p*Q,s[14]=v*M+g*$+m*P+p*se,s[3]=y*A+x*W+S*H+C*X,s[7]=y*T+x*R+S*k+C*j,s[11]=y*_+x*z+S*D+C*Q,s[15]=y*M+x*$+S*P+C*se,this}multiplyScalar(t){const n=this.elements;return n[0]*=t,n[4]*=t,n[8]*=t,n[12]*=t,n[1]*=t,n[5]*=t,n[9]*=t,n[13]*=t,n[2]*=t,n[6]*=t,n[10]*=t,n[14]*=t,n[3]*=t,n[7]*=t,n[11]*=t,n[15]*=t,this}determinant(){const t=this.elements,n=t[0],i=t[4],r=t[8],s=t[12],o=t[1],l=t[5],c=t[9],a=t[13],u=t[2],h=t[6],d=t[10],f=t[14],v=t[3],g=t[7],m=t[11],p=t[15],y=c*f-a*d,x=l*f-a*h,S=l*d-c*h,C=o*f-a*u,A=o*d-c*u,T=o*h-l*u;return n*(g*y-m*x+p*S)-i*(v*y-m*C+p*A)+r*(v*x-g*C+p*T)-s*(v*S-g*A+m*T)}transpose(){const t=this.elements;let n;return n=t[1],t[1]=t[4],t[4]=n,n=t[2],t[2]=t[8],t[8]=n,n=t[6],t[6]=t[9],t[9]=n,n=t[3],t[3]=t[12],t[12]=n,n=t[7],t[7]=t[13],t[13]=n,n=t[11],t[11]=t[14],t[14]=n,this}setPosition(t,n,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=n,r[14]=i),this}invert(){const t=this.elements,n=t[0],i=t[1],r=t[2],s=t[3],o=t[4],l=t[5],c=t[6],a=t[7],u=t[8],h=t[9],d=t[10],f=t[11],v=t[12],g=t[13],m=t[14],p=t[15],y=n*l-i*o,x=n*c-r*o,S=n*a-s*o,C=i*c-r*l,A=i*a-s*l,T=r*a-s*c,_=u*g-h*v,M=u*m-d*v,W=u*p-f*v,R=h*m-d*g,z=h*p-f*g,$=d*p-f*m,H=y*$-x*z+S*R+C*W-A*M+T*_;if(H===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/H;return t[0]=(l*$-c*z+a*R)*k,t[1]=(r*z-i*$-s*R)*k,t[2]=(g*T-m*A+p*C)*k,t[3]=(d*A-h*T-f*C)*k,t[4]=(c*W-o*$-a*M)*k,t[5]=(n*$-r*W+s*M)*k,t[6]=(m*S-v*T-p*x)*k,t[7]=(u*T-d*S+f*x)*k,t[8]=(o*z-l*W+a*_)*k,t[9]=(i*W-n*z-s*_)*k,t[10]=(v*A-g*S+p*y)*k,t[11]=(h*S-u*A-f*y)*k,t[12]=(l*M-o*R-c*_)*k,t[13]=(n*R-i*M+r*_)*k,t[14]=(g*x-v*C-m*y)*k,t[15]=(u*C-h*x+d*y)*k,this}scale(t){const n=this.elements,i=t.x,r=t.y,s=t.z;return n[0]*=i,n[4]*=r,n[8]*=s,n[1]*=i,n[5]*=r,n[9]*=s,n[2]*=i,n[6]*=r,n[10]*=s,n[3]*=i,n[7]*=r,n[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,n=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(n,i,r))}makeTranslation(t,n,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(t){const n=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,n){const i=Math.cos(n),r=Math.sin(n),s=1-i,o=t.x,l=t.y,c=t.z,a=s*o,u=s*l;return this.set(a*o+i,a*l-r*c,a*c+r*l,0,a*l+r*c,u*l+i,u*c-r*o,0,a*c-r*l,u*c+r*o,s*c*c+i,0,0,0,0,1),this}makeScale(t,n,i){return this.set(t,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,n,i,r,s,o){return this.set(1,i,s,0,t,1,o,0,n,r,1,0,0,0,0,1),this}compose(t,n,i){const r=this.elements,s=n._x,o=n._y,l=n._z,c=n._w,a=s+s,u=o+o,h=l+l,d=s*a,f=s*u,v=s*h,g=o*u,m=o*h,p=l*h,y=c*a,x=c*u,S=c*h,C=i.x,A=i.y,T=i.z;return r[0]=(1-(g+p))*C,r[1]=(f+S)*C,r[2]=(v-x)*C,r[3]=0,r[4]=(f-S)*A,r[5]=(1-(d+p))*A,r[6]=(m+y)*A,r[7]=0,r[8]=(v+x)*T,r[9]=(m-y)*T,r[10]=(1-(d+g))*T,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,n,i){const r=this.elements;t.x=r[12],t.y=r[13],t.z=r[14];const s=this.determinant();if(s===0)return i.set(1,1,1),n.identity(),this;let o=Nn.set(r[0],r[1],r[2]).length();const l=Nn.set(r[4],r[5],r[6]).length(),c=Nn.set(r[8],r[9],r[10]).length();s<0&&(o=-o),Nt.copy(this);const a=1/o,u=1/l,h=1/c;return Nt.elements[0]*=a,Nt.elements[1]*=a,Nt.elements[2]*=a,Nt.elements[4]*=u,Nt.elements[5]*=u,Nt.elements[6]*=u,Nt.elements[8]*=h,Nt.elements[9]*=h,Nt.elements[10]*=h,n.setFromRotationMatrix(Nt),i.x=o,i.y=l,i.z=c,this}makePerspective(t,n,i,r,s,o,l=Rn,c=!1){const a=this.elements,u=2*s/(n-t),h=2*s/(i-r),d=(n+t)/(n-t),f=(i+r)/(i-r);let v,g;if(c)v=s/(o-s),g=o*s/(o-s);else if(l===2e3)v=-(o+s)/(o-s),g=-2*o*s/(o-s);else if(l===2001)v=-o/(o-s),g=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=d,a[12]=0,a[1]=0,a[5]=h,a[9]=f,a[13]=0,a[2]=0,a[6]=0,a[10]=v,a[14]=g,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(t,n,i,r,s,o,l=Rn,c=!1){const a=this.elements,u=2/(n-t),h=2/(i-r),d=-(n+t)/(n-t),f=-(i+r)/(i-r);let v,g;if(c)v=1/(o-s),g=o/(o-s);else if(l===2e3)v=-2/(o-s),g=-(o+s)/(o-s);else if(l===2001)v=-1/(o-s),g=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=0,a[12]=d,a[1]=0,a[5]=h,a[9]=0,a[13]=f,a[2]=0,a[6]=0,a[10]=v,a[14]=g,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(t){const n=this.elements,i=t.elements;for(let r=0;r<16;r++)if(n[r]!==i[r])return!1;return!0}fromArray(t,n=0){for(let i=0;i<16;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){const i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t[n+9]=i[9],t[n+10]=i[10],t[n+11]=i[11],t[n+12]=i[12],t[n+13]=i[13],t[n+14]=i[14],t[n+15]=i[15],t}};ds=ft,ds.prototype.isMatrix4=!0;var Nn=new V,Nt=new ft,Cl=new V(0,0,0),Rl=new V(1,1,1),sn=new V,Pi=new V,Tt=new V,Ns=new ft,Fs=new Sn,ci=class ja{constructor(t=0,n=0,i=0,r=ja.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,n,i,r=this._order){return this._x=t,this._y=n,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,n=this._order,i=!0){const r=t.elements,s=r[0],o=r[4],l=r[8],c=r[1],a=r[5],u=r[9],h=r[2],d=r[6],f=r[10];switch(n){case"XYZ":this._y=Math.asin(ze(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,a),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,f),this._z=Math.atan2(c,a)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(ze(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,a)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,a));break;case"YZX":this._z=Math.asin(ze(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,a),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(l,f));break;case"XZY":this._z=Math.asin(-ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,a),this._y=Math.atan2(l,s)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Te("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,n,i){return Ns.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ns,n,i)}setFromVector3(t,n=this._order){return this.set(t.x,t.y,t.z,n)}reorder(t){return Fs.setFromEuler(this),this.setFromQuaternion(Fs,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ci.DEFAULT_ORDER="XYZ";var Os=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Pl=0,Bs=new V,Fn=new Sn,Jt=new ft,Ii=new V,di=new V,Il=new V,Ll=new Sn,ks=new V(1,0,0),zs=new V(0,1,0),Vs=new V(0,0,1),Hs={type:"added"},Dl={type:"removed"},On={type:"childadded",child:null},Mr={type:"childremoved",child:null},Qt=class ar extends xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pl++}),this.uuid=In(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ar.DEFAULT_UP.clone();const t=new V,n=new ci,i=new Sn,r=new V(1,1,1);function s(){i.setFromEuler(n,!1)}function o(){n.setFromQuaternion(i,void 0,!1)}n._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ft},normalMatrix:{value:new Ne}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=ar.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ar.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Os,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,n){this.quaternion.setFromAxisAngle(t,n)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,n){return Fn.setFromAxisAngle(t,n),this.quaternion.multiply(Fn),this}rotateOnWorldAxis(t,n){return Fn.setFromAxisAngle(t,n),this.quaternion.premultiply(Fn),this}rotateX(t){return this.rotateOnAxis(ks,t)}rotateY(t){return this.rotateOnAxis(zs,t)}rotateZ(t){return this.rotateOnAxis(Vs,t)}translateOnAxis(t,n){return Bs.copy(t).applyQuaternion(this.quaternion),this.position.add(Bs.multiplyScalar(n)),this}translateX(t){return this.translateOnAxis(ks,t)}translateY(t){return this.translateOnAxis(zs,t)}translateZ(t){return this.translateOnAxis(Vs,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Jt.copy(this.matrixWorld).invert())}lookAt(t,n,i){t.isVector3?Ii.copy(t):Ii.set(t,n,i);const r=this.parent;this.updateWorldMatrix(!0,!1),di.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jt.lookAt(di,Ii,this.up):Jt.lookAt(Ii,di,this.up),this.quaternion.setFromRotationMatrix(Jt),r&&(Jt.extractRotation(r.matrixWorld),Fn.setFromRotationMatrix(Jt),this.quaternion.premultiply(Fn.invert()))}add(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return t===this?(Ce("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hs),On.child=t,this.dispatchEvent(On),On.child=null):Ce("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const n=this.children.indexOf(t);return n!==-1&&(t.parent=null,this.children.splice(n,1),t.dispatchEvent(Dl),Mr.child=t,this.dispatchEvent(Mr),Mr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Jt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Jt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Jt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hs),On.child=t,this.dispatchEvent(On),On.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,n){if(this[t]===n)return this;for(let i=0,r=this.children.length;i<r;i++){const s=this.children[i].getObjectByProperty(t,n);if(s!==void 0)return s}}getObjectsByProperty(t,n,i=[]){this[t]===n&&i.push(this);const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,n,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,t,Il),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,Ll,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const n=this.matrixWorld.elements;return t.set(n[8],n[9],n[10]).normalize()}raycast(){}traverse(t){t(this);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].traverseVisible(t)}traverseAncestors(t){const n=this.parent;n!==null&&(t(n),n.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const n=t.x,i=t.y,r=t.z,s=this.matrix.elements;s[12]+=n-s[0]*n-s[4]*i-s[8]*r,s[13]+=i-s[1]*n-s[5]*i-s[9]*r,s[14]+=r-s[2]*n-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const n=this.children;for(let i=0,r=n.length;i<r;i++)n[i].updateMatrixWorld(t)}updateWorldMatrix(t,n){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),n===!0){const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const n=t===void 0||typeof t=="string",i={};n&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),this.static!==!1&&(r.static=this.static),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(l=>({...l})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const c=l.shapes;if(Array.isArray(c))for(let a=0,u=c.length;a<u;a++){const h=c[a];s(t.shapes,h)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let c=0,a=this.material.length;c<a;c++)l.push(s(t.materials,this.material[c]));r.material=l}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let l=0;l<this.children.length;l++)r.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let l=0;l<this.animations.length;l++){const c=this.animations[l];r.animations.push(s(t.animations,c))}}if(n){const l=o(t.geometries),c=o(t.materials),a=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),v=o(t.nodes);l.length>0&&(i.geometries=l),c.length>0&&(i.materials=c),a.length>0&&(i.textures=a),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),v.length>0&&(i.nodes=v)}return i.object=r,i;function o(l){const c=[];for(const a in l){const u=l[a];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}};Qt.DEFAULT_UP=new V(0,1,0),Qt.DEFAULT_MATRIX_AUTO_UPDATE=!0,Qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Li=class extends Qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ul={type:"move"},Er=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Li,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Li,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Li,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,s=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){s=!0;for(const v of e.hand.values()){const g=t.getJointPose(v,n),m=this._getHandJoint(c,v);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const a=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],h=a.position.distanceTo(u.position),d=.02,f=.005;c.inputState.pinching&&h>d+f?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=d-f&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ul)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=s!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Li;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Gs={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},an={h:0,s:0,l:0},Di={h:0,s:0,l:0};function Tr(e,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var je=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ut){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,He.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=He.workingColorSpace){return this.r=e,this.g=t,this.b=n,He.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=He.workingColorSpace){if(e=vr(e,1),t=ze(t,0,1),n=ze(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,s=2*n-r;this.r=Tr(s,r,e+1/3),this.g=Tr(s,r,e),this.b=Tr(s,r,e-1/3)}return He.colorSpaceToWorking(this,i),this}setStyle(e,t=Ut){function n(r){r!==void 0&&parseFloat(r)<1&&Te("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const s=i[1],o=i[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Te("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(s===6)return this.setHex(parseInt(r,16),t);Te("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ut){const n=Gs[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Te("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Zt(e.r),this.g=Zt(e.g),this.b=Zt(e.b),this}copyLinearToSRGB(e){return this.r=Dn(e.r),this.g=Dn(e.g),this.b=Dn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ut){return He.workingToColorSpace(gt.copy(this),e),Math.round(ze(gt.r*255,0,255))*65536+Math.round(ze(gt.g*255,0,255))*256+Math.round(ze(gt.b*255,0,255))}getHexString(e=Ut){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=He.workingColorSpace){He.workingToColorSpace(gt.copy(this),t);const n=gt.r,i=gt.g,r=gt.b,s=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const a=(o+s)/2;if(o===s)l=0,c=0;else{const u=s-o;switch(c=a<=.5?u/(s+o):u/(2-s-o),s){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=a,e}getRGB(e,t=He.workingColorSpace){return He.workingToColorSpace(gt.copy(this),t),e.r=gt.r,e.g=gt.g,e.b=gt.b,e}getStyle(e=Ut){He.workingToColorSpace(gt.copy(this),e);const t=gt.r,n=gt.g,i=gt.b;return e!=="srgb"?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(an),this.setHSL(an.h+e,an.s+t,an.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(an),e.getHSL(Di);const n=li(an.h,Di.h,t),i=li(an.s,Di.s,t),r=li(an.l,Di.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gt=new je;je.NAMES=Gs;var Nl=class extends Qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ci,this.environmentIntensity=1,this.environmentRotation=new ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ft=new V,en=new V,Ar=new V,tn=new V,Bn=new V,kn=new V,Ws=new V,wr=new V,Cr=new V,Rr=new V,Pr=new ot,Ir=new ot,Lr=new ot,ui=class ti{constructor(t=new V,n=new V,i=new V){this.a=t,this.b=n,this.c=i}static getNormal(t,n,i,r){r.subVectors(i,n),Ft.subVectors(t,n),r.cross(Ft);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,n,i,r,s){Ft.subVectors(r,n),en.subVectors(i,n),Ar.subVectors(t,n);const o=Ft.dot(Ft),l=Ft.dot(en),c=Ft.dot(Ar),a=en.dot(en),u=en.dot(Ar),h=o*a-l*l;if(h===0)return s.set(0,0,0),null;const d=1/h,f=(a*c-l*u)*d,v=(o*u-l*c)*d;return s.set(1-f-v,v,f)}static containsPoint(t,n,i,r){return this.getBarycoord(t,n,i,r,tn)===null?!1:tn.x>=0&&tn.y>=0&&tn.x+tn.y<=1}static getInterpolation(t,n,i,r,s,o,l,c){return this.getBarycoord(t,n,i,r,tn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,tn.x),c.addScaledVector(o,tn.y),c.addScaledVector(l,tn.z),c)}static getInterpolatedAttribute(t,n,i,r,s,o){return Pr.setScalar(0),Ir.setScalar(0),Lr.setScalar(0),Pr.fromBufferAttribute(t,n),Ir.fromBufferAttribute(t,i),Lr.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(Pr,s.x),o.addScaledVector(Ir,s.y),o.addScaledVector(Lr,s.z),o}static isFrontFacing(t,n,i,r){return Ft.subVectors(i,n),en.subVectors(t,n),Ft.cross(en).dot(r)<0}set(t,n,i){return this.a.copy(t),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(t,n,i,r){return this.a.copy(t[n]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,n,i,r){return this.a.fromBufferAttribute(t,n),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ft.subVectors(this.c,this.b),en.subVectors(this.a,this.b),Ft.cross(en).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ti.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return ti.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,i,r,s){return ti.getInterpolation(t,this.a,this.b,this.c,n,i,r,s)}containsPoint(t){return ti.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ti.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,n){const i=this.a,r=this.b,s=this.c;let o,l;Bn.subVectors(r,i),kn.subVectors(s,i),wr.subVectors(t,i);const c=Bn.dot(wr),a=kn.dot(wr);if(c<=0&&a<=0)return n.copy(i);Cr.subVectors(t,r);const u=Bn.dot(Cr),h=kn.dot(Cr);if(u>=0&&h<=u)return n.copy(r);const d=c*h-u*a;if(d<=0&&c>=0&&u<=0)return o=c/(c-u),n.copy(i).addScaledVector(Bn,o);Rr.subVectors(t,s);const f=Bn.dot(Rr),v=kn.dot(Rr);if(v>=0&&f<=v)return n.copy(s);const g=f*a-c*v;if(g<=0&&a>=0&&v<=0)return l=a/(a-v),n.copy(i).addScaledVector(kn,l);const m=u*v-f*h;if(m<=0&&h-u>=0&&f-v>=0)return Ws.subVectors(s,r),l=(h-u)/(h-u+(f-v)),n.copy(r).addScaledVector(Ws,l);const p=1/(m+g+d);return o=g*p,l=d*p,n.copy(i).addScaledVector(Bn,o).addScaledVector(kn,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},hi=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ot.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ot.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Ot.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let s=0,o=r.count;s<o;s++)e.isMesh===!0?e.getVertexPosition(s,Ot):Ot.fromBufferAttribute(r,s),Ot.applyMatrix4(e.matrixWorld),this.expandByPoint(Ot);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ui.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ui.copy(n.boundingBox)),Ui.applyMatrix4(e.matrixWorld),this.union(Ui)}const i=e.children;for(let r=0,s=i.length;r<s;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ot),Ot.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fi),Ni.subVectors(this.max,fi),zn.subVectors(e.a,fi),Vn.subVectors(e.b,fi),Hn.subVectors(e.c,fi),on.subVectors(Vn,zn),ln.subVectors(Hn,Vn),bn.subVectors(zn,Hn);let t=[0,-on.z,on.y,0,-ln.z,ln.y,0,-bn.z,bn.y,on.z,0,-on.x,ln.z,0,-ln.x,bn.z,0,-bn.x,-on.y,on.x,0,-ln.y,ln.x,0,-bn.y,bn.x,0];return!Dr(t,zn,Vn,Hn,Ni)||(t=[1,0,0,0,1,0,0,0,1],!Dr(t,zn,Vn,Hn,Ni))?!1:(Fi.crossVectors(on,ln),t=[Fi.x,Fi.y,Fi.z],Dr(t,zn,Vn,Hn,Ni))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ot).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ot).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(nn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},nn=[new V,new V,new V,new V,new V,new V,new V,new V],Ot=new V,Ui=new hi,zn=new V,Vn=new V,Hn=new V,on=new V,ln=new V,bn=new V,fi=new V,Ni=new V,Fi=new V,Mn=new V;function Dr(e,t,n,i,r){for(let s=0,o=e.length-3;s<=o;s+=3){Mn.fromArray(e,s);const l=r.x*Math.abs(Mn.x)+r.y*Math.abs(Mn.y)+r.z*Math.abs(Mn.z),c=t.dot(Mn),a=n.dot(Mn),u=i.dot(Mn);if(Math.max(-Math.max(c,a,u),Math.min(c,a,u))>l)return!1}return!0}var lt=new V,Oi=new Ze,Fl=0,Vt=class extends xn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Fl++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=el,this.updateRanges=[],this.gpuType=Ei,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Oi.fromBufferAttribute(this,t),Oi.applyMatrix3(e),this.setXY(t,Oi.x,Oi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)lt.fromBufferAttribute(this,t),lt.applyMatrix3(e),this.setXYZ(t,lt.x,lt.y,lt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)lt.fromBufferAttribute(this,t),lt.applyMatrix4(e),this.setXYZ(t,lt.x,lt.y,lt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)lt.fromBufferAttribute(this,t),lt.applyNormalMatrix(e),this.setXYZ(t,lt.x,lt.y,lt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)lt.fromBufferAttribute(this,t),lt.transformDirection(e),this.setXYZ(t,lt.x,lt.y,lt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=xt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ln(t,this.array)),t}setX(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ln(t,this.array)),t}setY(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ln(t,this.array)),t}setZ(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ln(t,this.array)),t}setW(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array),i=xt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),n=xt(n,this.array),i=xt(i,this.array),r=xt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}},Xs=class extends Vt{constructor(e,t,n){super(new Uint16Array(e),t,n)}},$s=class extends Vt{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Rt=class extends Vt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ol=new hi,pi=new V,Ur=new V,Nr=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Ol.setFromPoints(e).getCenter(n);let i=0;for(let r=0,s=e.length;r<s;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;pi.subVectors(e,this.center);const t=pi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(pi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ur.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(pi.copy(e.center).add(Ur)),this.expandByPoint(pi.copy(e.center).sub(Ur))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Bl=0,Pt=new ft,Fr=new Qt,Gn=new V,At=new hi,mi=new hi,pt=new V,cn=class Ka extends xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bl++}),this.uuid=In(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tl(t)?$s:Xs)(t,1):this.index=t,this}setIndirect(t,n=0){return this.indirect=t,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,n){return this.attributes[t]=n,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,n,i=0){this.groups.push({start:t,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,n){this.drawRange.start=t,this.drawRange.count=n}applyMatrix4(t){const n=this.attributes.position;n!==void 0&&(n.applyMatrix4(t),n.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ne().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Pt.makeRotationFromQuaternion(t),this.applyMatrix4(Pt),this}rotateX(t){return Pt.makeRotationX(t),this.applyMatrix4(Pt),this}rotateY(t){return Pt.makeRotationY(t),this.applyMatrix4(Pt),this}rotateZ(t){return Pt.makeRotationZ(t),this.applyMatrix4(Pt),this}translate(t,n,i){return Pt.makeTranslation(t,n,i),this.applyMatrix4(Pt),this}scale(t,n,i){return Pt.makeScale(t,n,i),this.applyMatrix4(Pt),this}lookAt(t){return Fr.lookAt(t),Fr.updateMatrix(),this.applyMatrix4(Fr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gn).negate(),this.translate(Gn.x,Gn.y,Gn.z),this}setFromPoints(t){const n=this.getAttribute("position");if(n===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const o=t[r];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Rt(i,3))}else{const i=Math.min(t.length,n.count);for(let r=0;r<i;r++){const s=t[r];n.setXYZ(r,s.x,s.y,s.z||0)}t.length>n.count&&Te("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ce("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),n)for(let i=0,r=n.length;i<r;i++){const s=n[i];At.setFromBufferAttribute(s),this.morphTargetsRelative?(pt.addVectors(this.boundingBox.min,At.min),this.boundingBox.expandByPoint(pt),pt.addVectors(this.boundingBox.max,At.max),this.boundingBox.expandByPoint(pt)):(this.boundingBox.expandByPoint(At.min),this.boundingBox.expandByPoint(At.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ce('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Nr);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ce("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){const i=this.boundingSphere.center;if(At.setFromBufferAttribute(t),n)for(let s=0,o=n.length;s<o;s++){const l=n[s];mi.setFromBufferAttribute(l),this.morphTargetsRelative?(pt.addVectors(At.min,mi.min),At.expandByPoint(pt),pt.addVectors(At.max,mi.max),At.expandByPoint(pt)):(At.expandByPoint(mi.min),At.expandByPoint(mi.max))}At.getCenter(i);let r=0;for(let s=0,o=t.count;s<o;s++)pt.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(pt));if(n)for(let s=0,o=n.length;s<o;s++){const l=n[s],c=this.morphTargetsRelative;for(let a=0,u=l.count;a<u;a++)pt.fromBufferAttribute(l,a),c&&(Gn.fromBufferAttribute(t,a),pt.add(Gn)),r=Math.max(r,i.distanceToSquared(pt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Ce('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,n=this.attributes;if(t===null||n.position===void 0||n.normal===void 0||n.uv===void 0){Ce("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=n.position,r=n.normal,s=n.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Vt(new Float32Array(4*i.count),4));const o=this.getAttribute("tangent"),l=[],c=[];for(let _=0;_<i.count;_++)l[_]=new V,c[_]=new V;const a=new V,u=new V,h=new V,d=new Ze,f=new Ze,v=new Ze,g=new V,m=new V;function p(_,M,W){a.fromBufferAttribute(i,_),u.fromBufferAttribute(i,M),h.fromBufferAttribute(i,W),d.fromBufferAttribute(s,_),f.fromBufferAttribute(s,M),v.fromBufferAttribute(s,W),u.sub(a),h.sub(a),f.sub(d),v.sub(d);const R=1/(f.x*v.y-v.x*f.y);isFinite(R)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(h,-f.y).multiplyScalar(R),m.copy(h).multiplyScalar(f.x).addScaledVector(u,-v.x).multiplyScalar(R),l[_].add(g),l[M].add(g),l[W].add(g),c[_].add(m),c[M].add(m),c[W].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let _=0,M=y.length;_<M;++_){const W=y[_],R=W.start,z=W.count;for(let $=R,H=R+z;$<H;$+=3)p(t.getX($+0),t.getX($+1),t.getX($+2))}const x=new V,S=new V,C=new V,A=new V;function T(_){C.fromBufferAttribute(r,_),A.copy(C);const M=l[_];x.copy(M),x.sub(C.multiplyScalar(C.dot(M))).normalize(),S.crossVectors(A,M);const W=S.dot(c[_])<0?-1:1;o.setXYZW(_,x.x,x.y,x.z,W)}for(let _=0,M=y.length;_<M;++_){const W=y[_],R=W.start,z=W.count;for(let $=R,H=R+z;$<H;$+=3)T(t.getX($+0)),T(t.getX($+1)),T(t.getX($+2))}}computeVertexNormals(){const t=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Vt(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const r=new V,s=new V,o=new V,l=new V,c=new V,a=new V,u=new V,h=new V;if(t)for(let d=0,f=t.count;d<f;d+=3){const v=t.getX(d+0),g=t.getX(d+1),m=t.getX(d+2);r.fromBufferAttribute(n,v),s.fromBufferAttribute(n,g),o.fromBufferAttribute(n,m),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),a.fromBufferAttribute(i,m),l.add(u),c.add(u),a.add(u),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z),i.setXYZ(m,a.x,a.y,a.z)}else for(let d=0,f=n.count;d<f;d+=3)r.fromBufferAttribute(n,d+0),s.fromBufferAttribute(n,d+1),o.fromBufferAttribute(n,d+2),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let n=0,i=t.count;n<i;n++)pt.fromBufferAttribute(t,n),pt.normalize(),t.setXYZ(n,pt.x,pt.y,pt.z)}toNonIndexed(){function t(l,c){const a=l.array,u=l.itemSize,h=l.normalized,d=new a.constructor(c.length*u);let f=0,v=0;for(let g=0,m=c.length;g<m;g++){l.isInterleavedBufferAttribute?f=c[g]*l.data.stride+l.offset:f=c[g]*u;for(let p=0;p<u;p++)d[v++]=a[f++]}return new Vt(d,u,h)}if(this.index===null)return Te("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const n=new Ka,i=this.index.array,r=this.attributes;for(const l in r){const c=r[l],a=t(c,i);n.setAttribute(l,a)}const s=this.morphAttributes;for(const l in s){const c=[],a=s[l];for(let u=0,h=a.length;u<h;u++){const d=a[u],f=t(d,i);c.push(f)}n.morphAttributes[l]=c}n.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let l=0,c=o.length;l<c;l++){const a=o[l];n.addGroup(a.start,a.count,a.materialIndex)}return n}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const a in c)c[a]!==void 0&&(t[a]=c[a]);return t}t.data={attributes:{}};const n=this.index;n!==null&&(t.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});const i=this.attributes;for(const c in i){const a=i[c];t.data.attributes[c]=a.toJSON(t.data)}const r={};let s=!1;for(const c in this.morphAttributes){const a=this.morphAttributes[c],u=[];for(let h=0,d=a.length;h<d;h++){const f=a[h];u.push(f.toJSON(t.data))}u.length>0&&(r[c]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const n={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone());const r=t.attributes;for(const a in r){const u=r[a];this.setAttribute(a,u.clone(n))}const s=t.morphAttributes;for(const a in s){const u=[],h=s[a];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(n));this.morphAttributes[a]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let a=0,u=o.length;a<u;a++){const h=o[a];this.addGroup(h.start,h.count,h.materialIndex)}const l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},kl=0,Bi=class extends xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:kl++}),this.uuid=In(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){Te(`Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){Te(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const s=[];for(const o in r){const l=r[o];delete l.metadata,s.push(l)}return s}if(t){const r=i(e.textures),s=i(e.images);r.length>0&&(n.textures=r),s.length>0&&(n.images=s)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},rn=new V,Or=new V,ki=new V,dn=new V,Br=new V,zi=new V,kr=new V,zl=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,rn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=rn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(rn.copy(this.origin).addScaledVector(this.direction,t),rn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Or.copy(e).add(t).multiplyScalar(.5),ki.copy(t).sub(e).normalize(),dn.copy(this.origin).sub(Or);const r=e.distanceTo(t)*.5,s=-this.direction.dot(ki),o=dn.dot(this.direction),l=-dn.dot(ki),c=dn.lengthSq(),a=Math.abs(1-s*s);let u,h,d,f;if(a>0)if(u=s*l-o,h=s*o-l,f=r*a,u>=0)if(h>=-f)if(h<=f){const v=1/a;u*=v,h*=v,d=u*(u+s*h+2*o)+h*(s*u+h+2*l)+c}else h=r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;else h=-r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;else h<=-f?(u=Math.max(0,-(-s*r+o)),h=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+h*(h+2*l)+c):h<=f?(u=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(u=Math.max(0,-(s*r+o)),h=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+h*(h+2*l)+c);else h=s>0?-r:r,u=Math.max(0,-(s*h+o)),d=-u*u+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Or).addScaledVector(ki,h),d}intersectSphere(e,t){rn.subVectors(e.center,this.origin);const n=rn.dot(this.direction),i=rn.dot(rn)-n*n,r=e.radius*e.radius;if(i>r)return null;const s=Math.sqrt(r-i),o=n-s,l=n+s;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,s,o,l;const c=1/this.direction.x,a=1/this.direction.y,u=1/this.direction.z,h=this.origin;return c>=0?(n=(e.min.x-h.x)*c,i=(e.max.x-h.x)*c):(n=(e.max.x-h.x)*c,i=(e.min.x-h.x)*c),a>=0?(r=(e.min.y-h.y)*a,s=(e.max.y-h.y)*a):(r=(e.max.y-h.y)*a,s=(e.min.y-h.y)*a),n>s||r>i||((r>n||isNaN(n))&&(n=r),(s<i||isNaN(i))&&(i=s),u>=0?(o=(e.min.z-h.z)*u,l=(e.max.z-h.z)*u):(o=(e.max.z-h.z)*u,l=(e.min.z-h.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,rn)!==null}intersectTriangle(e,t,n,i,r){Br.subVectors(t,e),zi.subVectors(n,e),kr.crossVectors(Br,zi);let s=this.direction.dot(kr),o;if(s>0){if(i)return null;o=1}else if(s<0)o=-1,s=-s;else return null;dn.subVectors(this.origin,e);const l=o*this.direction.dot(zi.crossVectors(dn,zi));if(l<0)return null;const c=o*this.direction.dot(Br.cross(dn));if(c<0||l+c>s)return null;const a=-o*dn.dot(kr);return a<0?null:this.at(a/s,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},zr=class extends Bi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},qs=new ft,En=new zl,Vi=new Nr,Ys=new V,Hi=new V,Gi=new V,Wi=new V,Vr=new V,Xi=new V,js=new V,$i=new V,Ht=class extends Qt{constructor(e=new cn,t=new zr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){const n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,r=n.length;i<r;i++){const s=n[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[s]=i}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,s=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(r&&o){Xi.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const a=o[l],u=r[l];a!==0&&(Vr.fromBufferAttribute(u,e),s?Xi.addScaledVector(Vr,a):Xi.addScaledVector(Vr.sub(t),a))}t.add(Xi)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vi.copy(n.boundingSphere),Vi.applyMatrix4(r),En.copy(e.ray).recast(e.near),!(Vi.containsPoint(En.origin)===!1&&(En.intersectSphere(Vi,Ys)===null||En.origin.distanceToSquared(Ys)>(e.far-e.near)**2))&&(qs.copy(r).invert(),En.copy(e.ray).applyMatrix4(qs),!(n.boundingBox!==null&&En.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,En)))}_computeIntersections(e,t,n){let i;const r=this.geometry,s=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,a=r.attributes.uv1,u=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(s))for(let f=0,v=h.length;f<v;f++){const g=h[f],m=s[g.materialIndex],p=Math.max(g.start,d.start),y=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let x=p,S=y;x<S;x+=3){const C=o.getX(x),A=o.getX(x+1),T=o.getX(x+2);i=qi(this,m,e,n,c,a,u,C,A,T),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const f=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let g=f,m=v;g<m;g+=3){const p=o.getX(g),y=o.getX(g+1),x=o.getX(g+2);i=qi(this,s,e,n,c,a,u,p,y,x),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(s))for(let f=0,v=h.length;f<v;f++){const g=h[f],m=s[g.materialIndex],p=Math.max(g.start,d.start),y=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let x=p,S=y;x<S;x+=3){const C=x,A=x+1,T=x+2;i=qi(this,m,e,n,c,a,u,C,A,T),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{const f=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let g=f,m=v;g<m;g+=3){const p=g,y=g+1,x=g+2;i=qi(this,s,e,n,c,a,u,p,y,x),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function Vl(e,t,n,i,r,s,o,l){let c;if(t.side===1?c=i.intersectTriangle(o,s,r,!0,l):c=i.intersectTriangle(r,s,o,t.side===0,l),c===null)return null;$i.copy(l),$i.applyMatrix4(e.matrixWorld);const a=n.ray.origin.distanceTo($i);return a<n.near||a>n.far?null:{distance:a,point:$i.clone(),object:e}}function qi(e,t,n,i,r,s,o,l,c,a){e.getVertexPosition(l,Hi),e.getVertexPosition(c,Gi),e.getVertexPosition(a,Wi);const u=Vl(e,t,n,i,Hi,Gi,Wi,js);if(u){const h=new V;ui.getBarycoord(js,Hi,Gi,Wi,h),r&&(u.uv=ui.getInterpolatedAttribute(r,l,c,a,h,new Ze)),s&&(u.uv1=ui.getInterpolatedAttribute(s,l,c,a,h,new Ze)),o&&(u.normal=ui.getInterpolatedAttribute(o,l,c,a,h,new V),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:l,b:c,c:a,normal:new V,materialIndex:0};ui.getNormal(Hi,Gi,Wi,d.normal),u.face=d,u.barycoord=h}return u}var Hl=class extends Ct{constructor(e=null,t=1,n=1,i,r,s,o,l,c=yt,a=yt,u,h){super(null,s,o,l,c,a,i,r,u,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Hr=new V,Gl=new V,Wl=new Ne,Tn=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Hr.subVectors(n,t).cross(Gl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const i=e.delta(Hr),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(s<0||s>1)?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Wl.getNormalMatrix(e),i=this.coplanarPoint(Hr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},An=new Nr,Xl=new Ze(.5,.5),Yi=new V,Ks=class{constructor(e=new Tn,t=new Tn,n=new Tn,i=new Tn,r=new Tn,s=new Tn){this.planes=[e,t,n,i,r,s]}set(e,t,n,i,r,s){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(s),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Rn,n=!1){const i=this.planes,r=e.elements,s=r[0],o=r[1],l=r[2],c=r[3],a=r[4],u=r[5],h=r[6],d=r[7],f=r[8],v=r[9],g=r[10],m=r[11],p=r[12],y=r[13],x=r[14],S=r[15];if(i[0].setComponents(c-s,d-a,m-f,S-p).normalize(),i[1].setComponents(c+s,d+a,m+f,S+p).normalize(),i[2].setComponents(c+o,d+u,m+v,S+y).normalize(),i[3].setComponents(c-o,d-u,m-v,S-y).normalize(),n)i[4].setComponents(l,h,g,x).normalize(),i[5].setComponents(c-l,d-h,m-g,S-x).normalize();else if(i[4].setComponents(c-l,d-h,m-g,S-x).normalize(),t===2e3)i[5].setComponents(c+l,d+h,m+g,S+x).normalize();else if(t===2001)i[5].setComponents(l,h,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),An.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),An.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(An)}intersectsSprite(e){return An.center.set(0,0,0),An.radius=.7071067811865476+Xl.distanceTo(e.center),An.applyMatrix4(e.matrixWorld),this.intersectsSphere(An)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(Yi.x=i.normal.x>0?e.max.x:e.min.x,Yi.y=i.normal.y>0?e.max.y:e.min.y,Yi.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Yi)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Zs=class extends Ct{constructor(e=[],t=301,n,i,r,s,o,l,c,a){super(e,t,n,i,r,s,o,l,c,a),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Wn=class extends Ct{constructor(e,t,n=_n,i,r,s,o=yt,l=yt,c,a=ri,u=1){if(a!==1026&&a!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super({width:e,height:t,depth:u},i,r,s,o,l,a,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new xr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},$l=class extends Wn{constructor(e,t=_n,n=301,i,r,s=yt,o=yt,l,c=ri){const a={width:e,height:e,depth:1},u=[a,a,a,a,a,a];super(e,e,t,n,i,r,s,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Js=class extends Ct{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Gr=class Za extends cn{constructor(t=1,n=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:n,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};const l=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);const c=[],a=[],u=[],h=[];let d=0,f=0;v("z","y","x",-1,-1,i,n,t,o,s,0),v("z","y","x",1,-1,i,n,-t,o,s,1),v("x","z","y",1,1,t,i,n,r,o,2),v("x","z","y",1,-1,t,i,-n,r,o,3),v("x","y","z",1,-1,t,n,i,r,s,4),v("x","y","z",-1,-1,t,n,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new Rt(a,3)),this.setAttribute("normal",new Rt(u,3)),this.setAttribute("uv",new Rt(h,2));function v(g,m,p,y,x,S,C,A,T,_,M){const W=S/T,R=C/_,z=S/2,$=C/2,H=A/2,k=T+1,D=_+1;let P=0,X=0;const j=new V;for(let Q=0;Q<D;Q++){const se=Q*R-$;for(let me=0;me<k;me++)j[g]=(me*W-z)*y,j[m]=se*x,j[p]=H,a.push(j.x,j.y,j.z),j[g]=0,j[m]=0,j[p]=A>0?1:-1,u.push(j.x,j.y,j.z),h.push(me/T),h.push(1-Q/_),P+=1}for(let Q=0;Q<_;Q++)for(let se=0;se<T;se++){const me=d+se+k*Q,be=d+se+k*(Q+1),De=d+(se+1)+k*(Q+1),q=d+(se+1)+k*Q;c.push(me,be,q),c.push(be,De,q),X+=6}l.addGroup(f,X,M),f+=X,d+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Za(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Qs=class Ja extends cn{constructor(t=1,n=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:n,widthSegments:i,heightSegments:r};const s=t/2,o=n/2,l=Math.floor(i),c=Math.floor(r),a=l+1,u=c+1,h=t/l,d=n/c,f=[],v=[],g=[],m=[];for(let p=0;p<u;p++){const y=p*d-o;for(let x=0;x<a;x++){const S=x*h-s;v.push(S,-y,0),g.push(0,0,1),m.push(x/l),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<l;y++){const x=y+a*p,S=y+a*(p+1),C=y+1+a*(p+1),A=y+1+a*p;f.push(x,S,A),f.push(S,C,A)}this.setIndex(f),this.setAttribute("position",new Rt(v,3)),this.setAttribute("normal",new Rt(g,3)),this.setAttribute("uv",new Rt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ja(t.width,t.height,t.widthSegments,t.heightSegments)}},ql=class Qa extends cn{constructor(t=1,n=32,i=16,r=0,s=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:n,heightSegments:i,phiStart:r,phiLength:s,thetaStart:o,thetaLength:l},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));const c=Math.min(o+l,Math.PI);let a=0;const u=[],h=new V,d=new V,f=[],v=[],g=[],m=[];for(let p=0;p<=i;p++){const y=[],x=p/i;let S=0;p===0&&o===0?S=.5/n:p===i&&c===Math.PI&&(S=-.5/n);for(let C=0;C<=n;C++){const A=C/n;h.x=-t*Math.cos(r+A*s)*Math.sin(o+x*l),h.y=t*Math.cos(o+x*l),h.z=t*Math.sin(r+A*s)*Math.sin(o+x*l),v.push(h.x,h.y,h.z),d.copy(h).normalize(),g.push(d.x,d.y,d.z),m.push(A+S,1-x),y.push(a++)}u.push(y)}for(let p=0;p<i;p++)for(let y=0;y<n;y++){const x=u[p][y+1],S=u[p][y],C=u[p+1][y],A=u[p+1][y+1];(p!==0||o>0)&&f.push(x,S,A),(p!==i-1||c<Math.PI)&&f.push(S,C,A)}this.setIndex(f),this.setAttribute("position",new Rt(v,3)),this.setAttribute("normal",new Rt(g,3)),this.setAttribute("uv",new Rt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qa(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Xn(e){const t={};for(const n in e){t[n]={};for(const i in e[n]){const r=e[n][i];if(ea(r))r.isRenderTargetTexture?(Te("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null):t[n][i]=r.clone();else if(Array.isArray(r))if(ea(r[0])){const s=[];for(let o=0,l=r.length;o<l;o++)s[o]=r[o].clone();t[n][i]=s}else t[n][i]=r.slice();else t[n][i]=r}}return t}function St(e){const t={};for(let n=0;n<e.length;n++){const i=Xn(e[n]);for(const r in i)t[r]=i[r]}return t}function ea(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Yl(e){const t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ta(e){const t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:He.workingColorSpace}var jl={clone:Xn,merge:St},Kl=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Gt=class extends Bi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Kl,this.fragmentShader=Zl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xn(e.uniforms),this.uniformsGroups=Yl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?t.uniforms[i]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[i]={type:"m4",value:r.toArray()}:t.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Jl=class extends Gt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ql=class extends Bi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qo,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ec=class extends Bi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ji(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT=="number"?new t(e):Array.prototype.slice.call(e)}var gi=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let s;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=t[++n],e<i)break e}s=t.length;break t}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}s=n,n=0;break t}break n}for(;n<s;){const o=n+s>>>1;e<t[o]?s=o:n=o+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let s=0;s!==i;++s)t[s]=n[r+s];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},tc=class extends gi{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Es,endingEnd:Es}}intervalChanged_(e,t,n){const i=this.parameterPositions;let r=e-2,s=e+1,o=i[r],l=i[s];if(o===void 0)switch(this.getSettings_().endingStart){case Ts:r=e,o=2*t-n;break;case As:r=i.length-2,o=t+i[r]-i[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ts:s=e,l=2*n-t;break;case As:s=1,l=n+i[1]-i[0];break;default:s=e-1,l=t}const c=(n-t)*.5,a=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*a,this._offsetNext=s*a}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=this._offsetPrev,u=this._offsetNext,h=this._weightPrev,d=this._weightNext,f=(n-t)/(i-t),v=f*f,g=v*f,m=-h*g+2*h*v-h*f,p=(1+h)*g+(-1.5-2*h)*v+(-.5+h)*f+1,y=(-1-d)*g+(1.5+d)*v+.5*f,x=d*g-d*v;for(let S=0;S!==o;++S)r[S]=m*s[a+S]+p*s[c+S]+y*s[l+S]+x*s[u+S];return r}},nc=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=(n-t)/(i-t),u=1-a;for(let h=0;h!==o;++h)r[h]=s[c+h]*u+s[l+h]*a;return r}},ic=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},rc=class extends gi{interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,a=this.settings||this.DefaultSettings_,u=a.inTangents,h=a.outTangents;if(!u||!h){const v=(n-t)/(i-t),g=1-v;for(let m=0;m!==o;++m)r[m]=s[c+m]*g+s[l+m]*v;return r}const d=o*2,f=e-1;for(let v=0;v!==o;++v){const g=s[c+v],m=s[l+v],p=f*d+v*2,y=h[p],x=h[p+1],S=e*d+v*2,C=u[S],A=u[S+1];let T=(n-t)/(i-t),_,M,W,R,z;for(let $=0;$<8;$++){_=T*T,M=_*T,W=1-T,R=W*W,z=R*W;const H=z*t+3*R*T*y+3*W*_*C+M*i-n;if(Math.abs(H)<1e-10)break;const k=3*R*(y-t)+6*W*T*(C-y)+3*_*(i-C);if(Math.abs(k)<1e-10)break;T=T-H/k,T=Math.max(0,Math.min(1,T))}r[v]=z*g+3*R*T*x+3*W*_*A+M*m}return r}},Wt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ji(t,this.TimeBufferType),this.values=ji(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ji(e.times,Array),values:ji(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ic(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new nc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new tc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){const t=new rc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.settings=this.settings),t}setInterpolation(e){let t;switch(e){case Ai:t=this.InterpolantFactoryMethodDiscrete;break;case hr:t=this.InterpolantFactoryMethodLinear;break;case fr:t=this.InterpolantFactoryMethodSmooth;break;case Ms:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Te("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ai;case this.InterpolantFactoryMethodLinear:return hr;case this.InterpolantFactoryMethodSmooth:return fr;case this.InterpolantFactoryMethodBezier:return Ms}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let r=0,s=i-1;for(;r!==i&&n[r]<e;)++r;for(;s!==-1&&n[s]>t;)--s;if(++s,r!==0||s!==i){r>=s&&(s=Math.max(s,1),r=s-1);const o=this.getValueSize();this.times=n.slice(r,s),this.values=this.values.slice(r*o,s*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(Ce("KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,r=n.length;r===0&&(Ce("KeyframeTrack: Track is empty.",this),e=!1);let s=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){Ce("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(s!==null&&s>l){Ce("KeyframeTrack: Out of order keys.",this,o,l,s),e=!1;break}s=l}if(i!==void 0&&nl(i))for(let o=0,l=i.length;o!==l;++o){const c=i[o];if(isNaN(c)){Ce("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===fr,r=e.length-1;let s=1;for(let o=1;o<r;++o){let l=!1;const c=e[o];if(c!==e[o+1]&&(o!==1||c!==e[0]))if(i)l=!0;else{const a=o*n,u=a-n,h=a+n;for(let d=0;d!==n;++d){const f=t[a+d];if(f!==t[u+d]||f!==t[h+d]){l=!0;break}}}if(l){if(o!==s){e[s]=e[o];const a=o*n,u=s*n;for(let h=0;h!==n;++h)t[u+h]=t[a+h]}++s}}if(r>0){e[s]=e[r];for(let o=r*n,l=s*n,c=0;c!==n;++c)t[l+c]=t[o+c];++s}return s!==e.length?(this.times=e.slice(0,s),this.values=t.slice(0,s*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};Wt.prototype.ValueTypeName="",Wt.prototype.TimeBufferType=Float32Array,Wt.prototype.ValueBufferType=Float32Array,Wt.prototype.DefaultInterpolation=hr;var vi=class extends Wt{constructor(e,t,n){super(e,t,n)}};vi.prototype.ValueTypeName="bool",vi.prototype.ValueBufferType=Array,vi.prototype.DefaultInterpolation=Ai,vi.prototype.InterpolantFactoryMethodLinear=void 0,vi.prototype.InterpolantFactoryMethodSmooth=void 0;var sc=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};sc.prototype.ValueTypeName="color";var ac=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};ac.prototype.ValueTypeName="number";var oc=class extends gi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t);let c=e*o;for(let a=c+o;c!==a;c+=4)Sn.slerpFlat(r,0,s,c-o,s,c,l);return r}},na=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new oc(this.times,this.values,this.getValueSize(),e)}};na.prototype.ValueTypeName="quaternion",na.prototype.InterpolantFactoryMethodSmooth=void 0;var _i=class extends Wt{constructor(e,t,n){super(e,t,n)}};_i.prototype.ValueTypeName="string",_i.prototype.ValueBufferType=Array,_i.prototype.DefaultInterpolation=Ai,_i.prototype.InterpolantFactoryMethodLinear=void 0,_i.prototype.InterpolantFactoryMethodSmooth=void 0;var lc=class extends Wt{constructor(e,t,n,i){super(e,t,n,i)}};lc.prototype.ValueTypeName="vector";var Wr={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(ia(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!ia(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function ia(e){try{const t=e.slice(e.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var cc=class{constructor(e,t,n){const i=this;let r=!1,s=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(a){o++,r===!1&&i.onStart!==void 0&&i.onStart(a,s,o),r=!0},this.itemEnd=function(a){s++,i.onProgress!==void 0&&i.onProgress(a,s,o),s===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(a){i.onError!==void 0&&i.onError(a)},this.resolveURL=function(a){return l?l(a):a},this.setURLModifier=function(a){return l=a,this},this.addHandler=function(a,u){return c.push(a,u),this},this.removeHandler=function(a){const u=c.indexOf(a);return u!==-1&&c.splice(u,2),this},this.getHandler=function(a){for(let u=0,h=c.length;u<h;u+=2){const d=c[u],f=c[u+1];if(d.global&&(d.lastIndex=0),d.test(a))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},dc=new cc,Xr=class{constructor(e){this.manager=e!==void 0?e:dc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Xr.DEFAULT_MATERIAL_NAME="__DEFAULT";var $n=new WeakMap,uc=class extends Xr{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,s=Wr.get(`image:${e}`);if(s!==void 0){if(s.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(s),r.manager.itemEnd(e)},0);else{let u=$n.get(s);u===void 0&&(u=[],$n.set(s,u)),u.push({onLoad:t,onError:i})}return s}const o=si("img");function l(){a(),t&&t(this);const u=$n.get(this)||[];for(let h=0;h<u.length;h++){const d=u[h];d.onLoad&&d.onLoad(this)}$n.delete(this),r.manager.itemEnd(e)}function c(u){a(),i&&i(u),Wr.remove(`image:${e}`);const h=$n.get(this)||[];for(let d=0;d<h.length;d++){const f=h[d];f.onError&&f.onError(u)}$n.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function a(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Wr.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}},hc=class extends Xr{constructor(e){super(e)}load(e,t,n,i){const r=new Ct,s=new uc(this.manager);return s.setCrossOrigin(this.crossOrigin),s.setPath(this.path),s.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Ki=new V,Zi=new Sn,Xt=new V,ra=class extends Qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Rn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ki,Zi,Xt),Xt.x===1&&Xt.y===1&&Xt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ki,Zi,Xt.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(Ki,Zi,Xt),Xt.x===1&&Xt.y===1&&Xt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ki,Zi,Xt.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},un=new V,sa=new Ze,aa=new Ze,It=class extends ra{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ai*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oi*2*Math.atan(Math.tan(ai*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){un.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(un.x,un.y).multiplyScalar(-e/un.z),un.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(un.x,un.y).multiplyScalar(-e/un.z)}getViewSize(e,t){return this.getViewBounds(e,sa,aa),t.subVectors(aa,sa)}setViewOffset(e,t,n,i,r,s){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ai*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const s=this.view;if(this.view!==null&&this.view.enabled){const l=s.fullWidth,c=s.fullHeight;r+=s.offsetX*i/l,t-=s.offsetY*n/c,i*=s.width/l,n*=s.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},oa=class extends ra{constructor(e=-1,t=1,n=1,i=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,s=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,a=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,s=r+c*this.view.width,o-=a*this.view.offsetY,l=o-a*this.view.height}this.projectionMatrix.makeOrthographic(r,s,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},qn=-90,Yn=1,fc=class extends Qt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new It(qn,Yn,e,t);i.layers=this.layers,this.add(i);const r=new It(qn,Yn,e,t);r.layers=this.layers,this.add(r);const s=new It(qn,Yn,e,t);s.layers=this.layers,this.add(s);const o=new It(qn,Yn,e,t);o.layers=this.layers,this.add(o);const l=new It(qn,Yn,e,t);l.layers=this.layers,this.add(l);const c=new It(qn,Yn,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,s,o,l]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,s,o,l,c,a]=this.children,u=e.getRenderTarget(),h=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,2,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(u,h,d),e.xr.enabled=f,n.texture.needsPMREMUpdate=!0}},pc=class extends It{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},$r="\\[\\]\\.:\\/",mc=new RegExp("["+$r+"]","g"),qr="[^"+$r+"]",gc="[^"+$r.replace("\\.","")+"]",vc=/((?:WC+[\/:])*)/.source.replace("WC",qr),_c=/(WCOD+)?/.source.replace("WCOD",gc),yc=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qr),xc=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qr),Sc=new RegExp("^"+vc+_c+yc+xc+"$"),bc=["material","materials","bones","map"],Mc=class{constructor(e,t,n){const i=n||nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},nt=class ni{constructor(t,n,i){this.path=n,this.parsedPath=i||ni.parseTrackName(n),this.node=ni.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,i){return t&&t.isAnimationObjectGroup?new ni.Composite(t,n,i):new ni(t,n,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(mc,"")}static parseTrackName(t){const n=Sc.exec(t);if(n===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){const s=i.nodeName.substring(r+1);bc.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,n){if(n===void 0||n===""||n==="."||n===-1||n===t.name||n===t.uuid)return t;if(t.skeleton){const i=t.skeleton.getBoneByName(n);if(i!==void 0)return i}if(t.children){const i=function(s){for(let o=0;o<s.length;o++){const l=s[o];if(l.name===n||l.uuid===n)return l;const c=i(l.children);if(c)return c}return null},r=i(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,n){t[n]=this.targetObject[this.propertyName]}_getValue_array(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)t[n++]=i[r]}_getValue_arrayElement(t,n){t[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,n){this.resolvedProperty.toArray(t,n)}_setValue_direct(t,n){this.targetObject[this.propertyName]=t[n]}_setValue_direct_setNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++]}_setValue_array_setNeedsUpdate(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,n){const i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,n){this.resolvedProperty[this.propertyIndex]=t[n]}_setValue_arrayElement_setNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,n){this.resolvedProperty.fromArray(t,n)}_setValue_fromArray_setNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,n){this.bind(),this.getValue(t,n)}_setValue_unbound(t,n){this.bind(),this.setValue(t,n)}bind(){let t=this.node;const n=this.parsedPath,i=n.objectName,r=n.propertyName;let s=n.propertyIndex;if(t||(t=ni.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Te("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let a=n.objectIndex;switch(i){case"materials":if(!t.material){Ce("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ce("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ce("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===a){a=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ce("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ce("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Ce("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(a!==void 0){if(t[a]===void 0){Ce("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[a]}}const o=t[r];if(o===void 0){const a=n.nodeName;Ce("PropertyBinding: Trying to update property for track: "+a+"."+r+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){Ce("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ce("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};nt.Composite=Mc,nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray],nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ec=class{constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){const r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};us=Ec,us.prototype.isMatrix2=!0;function la(e,t,n,i){const r=Tc(i);switch(n){case po:return e*t;case go:return e*t/r.components*r.byteLength;case xs:return e*t/r.components*r.byteLength;case Ti:return e*t*2/r.components*r.byteLength;case Ss:return e*t*2/r.components*r.byteLength;case mo:return e*t*3/r.components*r.byteLength;case ii:return e*t*4/r.components*r.byteLength;case bs:return e*t*4/r.components*r.byteLength;case vo:case _o:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case yo:case xo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case bo:case Eo:return Math.max(e,16)*Math.max(t,8)/4;case So:case Mo:return Math.max(e,8)*Math.max(t,8)/2;case To:case Ao:case Co:case Ro:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case wo:case Po:case Io:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Lo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Do:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Uo:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case No:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Oo:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Bo:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ko:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case zo:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Vo:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Ho:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Go:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Wo:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Xo:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case $o:case qo:case Yo:return Math.ceil(e/4)*Math.ceil(t/4)*16;case jo:case Ko:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Zo:case Jo:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Tc(e){switch(e){case vn:case lo:return{byteLength:1,components:1};case ms:case co:case yn:return{byteLength:2,components:1};case gs:case vs:return{byteLength:2,components:4};case _n:case uo:case Ei:return{byteLength:4,components:1};case ho:case fo:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"184"}})),typeof window<"u"&&(window.__THREE__?Te("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="184");function ca(){let e=null,t=!1,n=null,i=null;function r(s,o){n(s,o),i=e.requestAnimationFrame(r)}return{start:function(){t!==!0&&n!==null&&e!==null&&(i=e.requestAnimationFrame(r),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){n=s},setContext:function(s){e=s}}}function Ac(e){const t=new WeakMap;function n(l,c){const a=l.array,u=l.usage,h=a.byteLength,d=e.createBuffer();e.bindBuffer(c,d),e.bufferData(c,a,u),l.onUploadCallback();let f;if(a instanceof Float32Array)f=e.FLOAT;else if(typeof Float16Array<"u"&&a instanceof Float16Array)f=e.HALF_FLOAT;else if(a instanceof Uint16Array)l.isFloat16BufferAttribute?f=e.HALF_FLOAT:f=e.UNSIGNED_SHORT;else if(a instanceof Int16Array)f=e.SHORT;else if(a instanceof Uint32Array)f=e.UNSIGNED_INT;else if(a instanceof Int32Array)f=e.INT;else if(a instanceof Int8Array)f=e.BYTE;else if(a instanceof Uint8Array)f=e.UNSIGNED_BYTE;else if(a instanceof Uint8ClampedArray)f=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+a);return{buffer:d,type:f,bytesPerElement:a.BYTES_PER_ELEMENT,version:l.version,size:h}}function i(l,c,a){const u=c.array,h=c.updateRanges;if(e.bindBuffer(a,l),h.length===0)e.bufferSubData(a,0,u);else{h.sort((f,v)=>f.start-v.start);let d=0;for(let f=1;f<h.length;f++){const v=h[d],g=h[f];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++d,h[d]=g)}h.length=d+1;for(let f=0,v=h.length;f<v;f++){const g=h[f];e.bufferSubData(a,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function s(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=t.get(l);c&&(e.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const a=t.get(l);if(a===void 0)t.set(l,n(l,c));else if(a.version<l.version){if(a.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(a.buffer,l,c),a.version=l.version}}return{get:r,remove:s,update:o}}var Fe={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},le={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new V},probesMax:{value:new V},probesResolution:{value:new V}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},$t={basic:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:Fe.meshbasic_vert,fragmentShader:Fe.meshbasic_frag},lambert:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new je(0)},envMapIntensity:{value:1}}]),vertexShader:Fe.meshlambert_vert,fragmentShader:Fe.meshlambert_frag},phong:{uniforms:St([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Fe.meshphong_vert,fragmentShader:Fe.meshphong_frag},standard:{uniforms:St([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag},toon:{uniforms:St([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new je(0)}}]),vertexShader:Fe.meshtoon_vert,fragmentShader:Fe.meshtoon_frag},matcap:{uniforms:St([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:Fe.meshmatcap_vert,fragmentShader:Fe.meshmatcap_frag},points:{uniforms:St([le.points,le.fog]),vertexShader:Fe.points_vert,fragmentShader:Fe.points_frag},dashed:{uniforms:St([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Fe.linedashed_vert,fragmentShader:Fe.linedashed_frag},depth:{uniforms:St([le.common,le.displacementmap]),vertexShader:Fe.depth_vert,fragmentShader:Fe.depth_frag},normal:{uniforms:St([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:Fe.meshnormal_vert,fragmentShader:Fe.meshnormal_frag},sprite:{uniforms:St([le.sprite,le.fog]),vertexShader:Fe.sprite_vert,fragmentShader:Fe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Fe.background_vert,fragmentShader:Fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:Fe.backgroundCube_vert,fragmentShader:Fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Fe.cube_vert,fragmentShader:Fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Fe.equirect_vert,fragmentShader:Fe.equirect_frag},distance:{uniforms:St([le.common,le.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Fe.distance_vert,fragmentShader:Fe.distance_frag},shadow:{uniforms:St([le.lights,le.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:Fe.shadow_vert,fragmentShader:Fe.shadow_frag}};$t.physical={uniforms:St([$t.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag};var Ji={r:0,b:0,g:0},wc=new ft,da=new Ne;da.set(-1,0,0,0,1,0,0,0,1);function Cc(e,t,n,i,r,s){const o=new je(0);let l=r===!0?0:1,c,a,u=null,h=0,d=null;function f(y){let x=y.isScene===!0?y.background:null;if(x&&x.isTexture){const S=y.backgroundBlurriness>0;x=t.get(x,S)}return x}function v(y){let x=!1;const S=f(y);S===null?m(o,l):S&&S.isColor&&(m(S,1),x=!0);const C=e.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,s):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,s),(e.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function g(y,x){const S=f(x);S&&(S.isCubeTexture||S.mapping===306)?(a===void 0&&(a=new Ht(new Gr(1,1,1),new Gt({name:"BackgroundCubeMaterial",uniforms:Xn($t.backgroundCube.uniforms),vertexShader:$t.backgroundCube.vertexShader,fragmentShader:$t.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),a.geometry.deleteAttribute("normal"),a.geometry.deleteAttribute("uv"),a.onBeforeRender=function(C,A,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(a.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(a)),a.material.uniforms.envMap.value=S,a.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,a.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,a.material.uniforms.backgroundRotation.value.setFromMatrix4(wc.makeRotationFromEuler(x.backgroundRotation)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&a.material.uniforms.backgroundRotation.value.premultiply(da),a.material.toneMapped=He.getTransfer(S.colorSpace)!==Ci,(u!==S||h!==S.version||d!==e.toneMapping)&&(a.material.needsUpdate=!0,u=S,h=S.version,d=e.toneMapping),a.layers.enableAll(),y.unshift(a,a.geometry,a.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new Ht(new Qs(2,2),new Gt({name:"BackgroundMaterial",uniforms:Xn($t.background.uniforms),vertexShader:$t.background.vertexShader,fragmentShader:$t.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=He.getTransfer(S.colorSpace)!==Ci,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||h!==S.version||d!==e.toneMapping)&&(c.material.needsUpdate=!0,u=S,h=S.version,d=e.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,x){y.getRGB(Ji,ta(e)),n.buffers.color.setClear(Ji.r,Ji.g,Ji.b,x,s)}function p(){a!==void 0&&(a.geometry.dispose(),a.material.dispose(),a=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,x=1){o.set(y),l=x,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:v,addToRenderList:g,dispose:p}}function Rc(e,t){const n=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},r=d(null);let s=r,o=!1;function l(R,z,$,H,k){let D=!1;const P=h(R,H,$,z);s!==P&&(s=P,a(s.object)),D=f(R,H,$,k),D&&v(R,H,$,k),k!==null&&t.update(k,e.ELEMENT_ARRAY_BUFFER),(D||o)&&(o=!1,S(R,z,$,H),k!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function c(){return e.createVertexArray()}function a(R){return e.bindVertexArray(R)}function u(R){return e.deleteVertexArray(R)}function h(R,z,$,H){const k=H.wireframe===!0;let D=i[z.id];D===void 0&&(D={},i[z.id]=D);const P=R.isInstancedMesh===!0?R.id:0;let X=D[P];X===void 0&&(X={},D[P]=X);let j=X[$.id];j===void 0&&(j={},X[$.id]=j);let Q=j[k];return Q===void 0&&(Q=d(c()),j[k]=Q),Q}function d(R){const z=[],$=[],H=[];for(let k=0;k<n;k++)z[k]=0,$[k]=0,H[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:z,enabledAttributes:$,attributeDivisors:H,object:R,attributes:{},index:null}}function f(R,z,$,H){const k=s.attributes,D=z.attributes;let P=0;const X=$.getAttributes();for(const j in X)if(X[j].location>=0){const Q=k[j];let se=D[j];if(se===void 0&&(j==="instanceMatrix"&&R.instanceMatrix&&(se=R.instanceMatrix),j==="instanceColor"&&R.instanceColor&&(se=R.instanceColor)),Q===void 0||Q.attribute!==se||se&&Q.data!==se.data)return!0;P++}return s.attributesNum!==P||s.index!==H}function v(R,z,$,H){const k={},D=z.attributes;let P=0;const X=$.getAttributes();for(const j in X)if(X[j].location>=0){let Q=D[j];Q===void 0&&(j==="instanceMatrix"&&R.instanceMatrix&&(Q=R.instanceMatrix),j==="instanceColor"&&R.instanceColor&&(Q=R.instanceColor));const se={};se.attribute=Q,Q&&Q.data&&(se.data=Q.data),k[j]=se,P++}s.attributes=k,s.attributesNum=P,s.index=H}function g(){const R=s.newAttributes;for(let z=0,$=R.length;z<$;z++)R[z]=0}function m(R){p(R,0)}function p(R,z){const $=s.newAttributes,H=s.enabledAttributes,k=s.attributeDivisors;$[R]=1,H[R]===0&&(e.enableVertexAttribArray(R),H[R]=1),k[R]!==z&&(e.vertexAttribDivisor(R,z),k[R]=z)}function y(){const R=s.newAttributes,z=s.enabledAttributes;for(let $=0,H=z.length;$<H;$++)z[$]!==R[$]&&(e.disableVertexAttribArray($),z[$]=0)}function x(R,z,$,H,k,D,P){P===!0?e.vertexAttribIPointer(R,z,$,k,D):e.vertexAttribPointer(R,z,$,H,k,D)}function S(R,z,$,H){g();const k=H.attributes,D=$.getAttributes(),P=z.defaultAttributeValues;for(const X in D){const j=D[X];if(j.location>=0){let Q=k[X];if(Q===void 0&&(X==="instanceMatrix"&&R.instanceMatrix&&(Q=R.instanceMatrix),X==="instanceColor"&&R.instanceColor&&(Q=R.instanceColor)),Q!==void 0){const se=Q.normalized,me=Q.itemSize,be=t.get(Q);if(be===void 0)continue;const De=be.buffer,q=be.type,ie=be.bytesPerElement,ye=q===e.INT||q===e.UNSIGNED_INT||Q.gpuType===1013;if(Q.isInterleavedBufferAttribute){const he=Q.data,Ae=he.stride,Le=Q.offset;if(he.isInstancedInterleavedBuffer){for(let Re=0;Re<j.locationSize;Re++)p(j.location+Re,he.meshPerAttribute);R.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let Re=0;Re<j.locationSize;Re++)m(j.location+Re);e.bindBuffer(e.ARRAY_BUFFER,De);for(let Re=0;Re<j.locationSize;Re++)x(j.location+Re,me/j.locationSize,q,se,Ae*ie,(Le+me/j.locationSize*Re)*ie,ye)}else{if(Q.isInstancedBufferAttribute){for(let he=0;he<j.locationSize;he++)p(j.location+he,Q.meshPerAttribute);R.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let he=0;he<j.locationSize;he++)m(j.location+he);e.bindBuffer(e.ARRAY_BUFFER,De);for(let he=0;he<j.locationSize;he++)x(j.location+he,me/j.locationSize,q,se,me*ie,me/j.locationSize*he*ie,ye)}}else if(P!==void 0){const se=P[X];if(se!==void 0)switch(se.length){case 2:e.vertexAttrib2fv(j.location,se);break;case 3:e.vertexAttrib3fv(j.location,se);break;case 4:e.vertexAttrib4fv(j.location,se);break;default:e.vertexAttrib1fv(j.location,se)}}}}y()}function C(){M();for(const R in i){const z=i[R];for(const $ in z){const H=z[$];for(const k in H){const D=H[k];for(const P in D)u(D[P].object),delete D[P];delete H[k]}}delete i[R]}}function A(R){if(i[R.id]===void 0)return;const z=i[R.id];for(const $ in z){const H=z[$];for(const k in H){const D=H[k];for(const P in D)u(D[P].object),delete D[P];delete H[k]}}delete i[R.id]}function T(R){for(const z in i){const $=i[z];for(const H in $){const k=$[H];if(k[R.id]===void 0)continue;const D=k[R.id];for(const P in D)u(D[P].object),delete D[P];delete k[R.id]}}}function _(R){for(const z in i){const $=i[z],H=R.isInstancedMesh===!0?R.id:0,k=$[H];if(k!==void 0){for(const D in k){const P=k[D];for(const X in P)u(P[X].object),delete P[X];delete k[D]}delete $[H],Object.keys($).length===0&&delete i[z]}}}function M(){W(),o=!0,s!==r&&(s=r,a(s.object))}function W(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:l,reset:M,resetDefaultState:W,dispose:C,releaseStatesOfGeometry:A,releaseStatesOfObject:_,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:m,disableUnusedAttributes:y}}function Pc(e,t,n){let i;function r(c){i=c}function s(c,a){e.drawArrays(i,c,a),n.update(a,i,1)}function o(c,a,u){u!==0&&(e.drawArraysInstanced(i,c,a,u),n.update(a,i,u))}function l(c,a,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,a,0,u);let h=0;for(let d=0;d<u;d++)h+=a[d];n.update(h,i,1)}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=l}function Ic(e,t,n,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");r=e.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(T){return!(T!==1023&&i.convert(T)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(T){const _=T===1016&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==1009&&i.convert(T)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==1015&&!_)}function c(T){if(T==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=n.precision!==void 0?n.precision:"highp";const u=c(a);u!==a&&(Te("WebGLRenderer:",a,"not supported, using",u,"instead."),a=u);const h=n.logarithmicDepthBuffer===!0,d=n.reversedDepthBuffer===!0&&t.has("EXT_clip_control");n.reversedDepthBuffer===!0&&d===!1&&Te("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const f=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),v=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=e.getParameter(e.MAX_TEXTURE_SIZE),m=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),p=e.getParameter(e.MAX_VERTEX_ATTRIBS),y=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),x=e.getParameter(e.MAX_VARYING_VECTORS),S=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),C=e.getParameter(e.MAX_SAMPLES),A=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:l,precision:a,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:v,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:x,maxFragmentUniforms:S,maxSamples:C,samples:A}}function Lc(e){const t=this;let n=null,i=0,r=!1,s=!1;const o=new Tn,l=new Ne,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||r;return r=d,i=h.length,f},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){n=u(h,d,0)},this.setState=function(h,d,f){const v=h.clippingPlanes,g=h.clipIntersection,m=h.clipShadows,p=e.get(h);if(!r||v===null||v.length===0||s&&!m)s?u(null):a();else{const y=s?0:i,x=y*4;let S=p.clippingState||null;c.value=S,S=u(v,d,x,f);for(let C=0;C!==x;++C)S[C]=n[C];p.clippingState=S,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function a(){c.value!==n&&(c.value=n,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,d,f,v){const g=h!==null?h.length:0;let m=null;if(g!==0){if(m=c.value,v!==!0||m===null){const p=f+g*4,y=d.matrixWorldInverse;l.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,S=f;x!==g;++x,S+=4)o.copy(h[x]).applyMatrix4(y,l),o.normal.toArray(m,S),m[S+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}var hn=4,ua=[.125,.215,.35,.446,.526,.582],wn=20,Dc=256,yi=new oa,ha=new je,Yr=null,jr=0,Kr=0,Zr=!1,Uc=new V,fa=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){const{size:s=256,position:o=Uc}=r;Yr=this._renderer.getRenderTarget(),jr=this._renderer.getActiveCubeFace(),Kr=this._renderer.getActiveMipmapLevel(),Zr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(s);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,i,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ga(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ma(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Yr,jr,Kr),this._renderer.xr.enabled=Zr,e.scissorTest=!1,jn(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Yr=this._renderer.getRenderTarget(),jr=this._renderer.getActiveCubeFace(),Kr=this._renderer.getActiveMipmapLevel(),Zr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Et,minFilter:Et,generateMipmaps:!1,type:yn,format:ii,colorSpace:pr,depthBuffer:!1},i=pa(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pa(e,t,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Nc(r)),this._blurMaterial=Oc(r,e,t),this._ggxMaterial=Fc(r,e,t)}return i}_compileMaterial(e){const t=new Ht(new cn,e);this._renderer.compile(t,yi)}_sceneToCubeUV(e,t,n,i,r){const s=new It(90,1,t,n),o=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],c=this._renderer,a=c.autoClear,u=c.toneMapping;c.getClearColor(ha),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(i),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ht(new Gr,new zr({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1})));const h=this._backgroundBox,d=h.material;let f=!1;const v=e.background;v?v.isColor&&(d.color.copy(v),e.background=null,f=!0):(d.color.copy(ha),f=!0);for(let g=0;g<6;g++){const m=g%3;m===0?(s.up.set(0,o[g],0),s.position.set(r.x,r.y,r.z),s.lookAt(r.x+l[g],r.y,r.z)):m===1?(s.up.set(0,0,o[g]),s.position.set(r.x,r.y,r.z),s.lookAt(r.x,r.y+l[g],r.z)):(s.up.set(0,o[g],0),s.position.set(r.x,r.y,r.z),s.lookAt(r.x,r.y,r.z+l[g]));const p=this._cubeSize;jn(i,m*p,g>2?p:0,p,p),c.setRenderTarget(i),f&&c.render(h,s),c.render(e,s)}c.toneMapping=u,c.autoClear=a,e.background=v}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===301||e.mapping===302;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ga()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ma());const r=i?this._cubemapMaterial:this._equirectMaterial,s=this._lodMeshes[0];s.material=r;const o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;jn(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(s,yi)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){const i=this._renderer,r=this._pingPongRenderTarget,s=this._ggxMaterial,o=this._lodMeshes[n];o.material=s;const l=s.uniforms,c=n/(this._lodMeshes.length-1),a=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-a*a)*(0+c*1.25),{_lodMax:h}=this,d=this._sizeLods[n],f=3*d*(n>h-hn?n-h+hn:0),v=4*(this._cubeSize-d);l.envMap.value=e.texture,l.roughness.value=u,l.mipInt.value=h-t,jn(r,f,v,3*d,2*d),i.setRenderTarget(r),i.render(o,yi),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=h-n,jn(e,f,v,3*d,2*d),i.setRenderTarget(e),i.render(o,yi)}_blur(e,t,n,i,r){const s=this._pingPongRenderTarget;this._halfBlur(e,s,t,n,i,"latitudinal",r),this._halfBlur(s,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,s,o){const l=this._renderer,c=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&Ce("blur direction must be either latitudinal or longitudinal!");const a=3,u=this._lodMeshes[i];u.material=c;const h=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*wn-1),v=r/f,g=isFinite(r)?1+Math.floor(a*v):wn;g>wn&&Te(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${wn}`);const m=[];let p=0;for(let S=0;S<wn;++S){const C=S/v,A=Math.exp(-C*C/2);m.push(A),S===0?p+=A:S<g&&(p+=2*A)}for(let S=0;S<m.length;S++)m[S]=m[S]/p;h.envMap.value=e.texture,h.samples.value=g,h.weights.value=m,h.latitudinal.value=s==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:y}=this;h.dTheta.value=f,h.mipInt.value=y-n;const x=this._sizeLods[i];jn(t,3*x*(i>y-hn?i-y+hn:0),4*(this._cubeSize-x),3*x,2*x),l.setRenderTarget(t),l.render(u,yi)}};function Nc(e){const t=[],n=[],i=[];let r=e;const s=e-hn+1+ua.length;for(let o=0;o<s;o++){const l=Math.pow(2,r);t.push(l);let c=1/l;o>e-hn?c=ua[o-e+hn-1]:o===0&&(c=0),n.push(c);const a=1/(l-2),u=-a,h=1+a,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,v=6,g=3,m=2,p=1,y=new Float32Array(g*v*f),x=new Float32Array(m*v*f),S=new Float32Array(p*v*f);for(let A=0;A<f;A++){const T=A%3*2/3-1,_=A>2?0:-1,M=[T,_,0,T+2/3,_,0,T+2/3,_+1,0,T,_,0,T+2/3,_+1,0,T,_+1,0];y.set(M,g*v*A),x.set(d,m*v*A);const W=[A,A,A,A,A,A];S.set(W,p*v*A)}const C=new cn;C.setAttribute("position",new Vt(y,g)),C.setAttribute("uv",new Vt(x,m)),C.setAttribute("faceIndex",new Vt(S,p)),i.push(new Ht(C,null)),r>hn&&r--}return{lodMeshes:i,sizeLods:t,sigmas:n}}function pa(e,t,n){const i=new zt(e,t,n);return i.texture.mapping=306,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function jn(e,t,n,i,r){e.viewport.set(t,n,i,r),e.scissor.set(t,n,i,r)}function Fc(e,t,n){return new Gt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Dc,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Qi(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Oc(e,t,n){const i=new Float32Array(wn),r=new V(0,1,0);return new Gt({name:"SphericalGaussianBlur",defines:{n:wn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Qi(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ma(){return new Gt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Qi(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ga(){return new Gt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Qi(){return`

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
	`}var va=class extends zt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Zs(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Gr(5,5,5),r=new Gt({name:"CubemapFromEquirect",uniforms:Xn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=t;const s=new Ht(i,r),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Et),new fc(1,10,this).update(e,s),t.minFilter=o,s.geometry.dispose(),s.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){const r=e.getRenderTarget();for(let s=0;s<6;s++)e.setRenderTarget(this,s),e.clear(t,n,i);e.setRenderTarget(r)}};function Bc(e){let t=new WeakMap,n=new WeakMap,i=null;function r(d,f=!1){return d==null?null:f?o(d):s(d)}function s(d){if(d&&d.isTexture){const f=d.mapping;if(f===303||f===304)if(t.has(d)){const v=t.get(d).texture;return l(v,d.mapping)}else{const v=d.image;if(v&&v.height>0){const g=new va(v.height);return g.fromEquirectangularTexture(e,d),t.set(d,g),d.addEventListener("dispose",a),l(g.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture){const f=d.mapping,v=f===303||f===304,g=f===301||f===302;if(v||g){let m=n.get(d);const p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return i===null&&(i=new fa(e)),m=v?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,n.set(d,m),m.texture;if(m!==void 0)return m.texture;{const y=d.image;return v&&y&&y.height>0||g&&y&&c(y)?(i===null&&(i=new fa(e)),m=v?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,n.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function l(d,f){return f===303?d.mapping=301:f===304&&(d.mapping=302),d}function c(d){let f=0;const v=6;for(let g=0;g<v;g++)d[g]!==void 0&&f++;return f===v}function a(d){const f=d.target;f.removeEventListener("dispose",a);const v=t.get(f);v!==void 0&&(t.delete(f),v.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const v=n.get(f);v!==void 0&&(n.delete(f),v.dispose())}function h(){t=new WeakMap,n=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:h}}function kc(e){const t={};function n(i){if(t[i]!==void 0)return t[i];const r=e.getExtension(i);return t[i]=r,r}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){const r=n(i);return r===null&&gr("WebGLRenderer: "+i+" extension not supported."),r}}}function zc(e,t,n,i){const r={},s=new WeakMap;function o(h){const d=h.target;d.index!==null&&t.remove(d.index);for(const v in d.attributes)t.remove(d.attributes[v]);d.removeEventListener("dispose",o),delete r[d.id];const f=s.get(d);f&&(t.remove(f),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,n.memory.geometries--}function l(h,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,n.memory.geometries++),d}function c(h){const d=h.attributes;for(const f in d)t.update(d[f],e.ARRAY_BUFFER)}function a(h){const d=[],f=h.index,v=h.attributes.position;let g=0;if(v===void 0)return;if(f!==null){const y=f.array;g=f.version;for(let x=0,S=y.length;x<S;x+=3){const C=y[x+0],A=y[x+1],T=y[x+2];d.push(C,A,A,T,T,C)}}else{const y=v.array;g=v.version;for(let x=0,S=y.length/3-1;x<S;x+=3){const C=x+0,A=x+1,T=x+2;d.push(C,A,A,T,T,C)}}const m=new(v.count>=65535?$s:Xs)(d,1);m.version=g;const p=s.get(h);p&&t.remove(p),s.set(h,m)}function u(h){const d=s.get(h);if(d){const f=h.index;f!==null&&d.version<f.version&&a(h)}else a(h);return s.get(h)}return{get:l,update:c,getWireframeAttribute:u}}function Vc(e,t,n){let i;function r(h){i=h}let s,o;function l(h){s=h.type,o=h.bytesPerElement}function c(h,d){e.drawElements(i,d,s,h*o),n.update(d,i,1)}function a(h,d,f){f!==0&&(e.drawElementsInstanced(i,d,s,h*o,f),n.update(d,i,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,h,0,f);let v=0;for(let g=0;g<f;g++)v+=d[g];n.update(v,i,1)}this.setMode=r,this.setIndex=l,this.render=c,this.renderInstances=a,this.renderMultiDraw=u}function Hc(e){const t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,l){switch(n.calls++,o){case e.TRIANGLES:n.triangles+=l*(s/3);break;case e.LINES:n.lines+=l*(s/2);break;case e.LINE_STRIP:n.lines+=l*(s-1);break;case e.LINE_LOOP:n.lines+=l*s;break;case e.POINTS:n.points+=l*s;break;default:Ce("WebGLInfo: Unknown draw mode:",o);break}}function r(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:r,update:i}}function Gc(e,t,n){const i=new WeakMap,r=new ot;function s(o,l,c){const a=o.morphTargetInfluences,u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(l);if(d===void 0||d.count!==h){let W=function(){_.dispose(),i.delete(l),l.removeEventListener("dispose",W)};var f=W;d!==void 0&&d.texture.dispose();const v=l.morphAttributes.position!==void 0,g=l.morphAttributes.normal!==void 0,m=l.morphAttributes.color!==void 0,p=l.morphAttributes.position||[],y=l.morphAttributes.normal||[],x=l.morphAttributes.color||[];let S=0;v===!0&&(S=1),g===!0&&(S=2),m===!0&&(S=3);let C=l.attributes.position.count*S,A=1;C>t.maxTextureSize&&(A=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const T=new Float32Array(C*A*4*h),_=new Us(T,C,A,h);_.type=Ei,_.needsUpdate=!0;const M=S*4;for(let R=0;R<h;R++){const z=p[R],$=y[R],H=x[R],k=C*A*4*R;for(let D=0;D<z.count;D++){const P=D*M;v===!0&&(r.fromBufferAttribute(z,D),T[k+P+0]=r.x,T[k+P+1]=r.y,T[k+P+2]=r.z,T[k+P+3]=0),g===!0&&(r.fromBufferAttribute($,D),T[k+P+4]=r.x,T[k+P+5]=r.y,T[k+P+6]=r.z,T[k+P+7]=0),m===!0&&(r.fromBufferAttribute(H,D),T[k+P+8]=r.x,T[k+P+9]=r.y,T[k+P+10]=r.z,T[k+P+11]=H.itemSize===4?r.w:1)}}d={count:h,texture:_,size:new Ze(C,A)},i.set(l,d),l.addEventListener("dispose",W)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(e,"morphTexture",o.morphTexture,n);else{let v=0;for(let m=0;m<a.length;m++)v+=a[m];const g=l.morphTargetsRelative?1:1-v;c.getUniforms().setValue(e,"morphTargetBaseInfluence",g),c.getUniforms().setValue(e,"morphTargetInfluences",a)}c.getUniforms().setValue(e,"morphTargetsTexture",d.texture,n),c.getUniforms().setValue(e,"morphTargetsTextureSize",d.size)}return{update:s}}function Wc(e,t,n,i,r){let s=new WeakMap;function o(a){const u=r.render.frame,h=a.geometry,d=t.get(a,h);if(s.get(d)!==u&&(t.update(d),s.set(d,u)),a.isInstancedMesh&&(a.hasEventListener("dispose",c)===!1&&a.addEventListener("dispose",c),s.get(a)!==u&&(n.update(a.instanceMatrix,e.ARRAY_BUFFER),a.instanceColor!==null&&n.update(a.instanceColor,e.ARRAY_BUFFER),s.set(a,u))),a.isSkinnedMesh){const f=a.skeleton;s.get(f)!==u&&(f.update(),s.set(f,u))}return d}function l(){s=new WeakMap}function c(a){const u=a.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),n.remove(u.instanceMatrix),u.instanceColor!==null&&n.remove(u.instanceColor)}return{update:o,dispose:l}}var Xc={1:"LINEAR_TONE_MAPPING",2:"REINHARD_TONE_MAPPING",3:"CINEON_TONE_MAPPING",4:"ACES_FILMIC_TONE_MAPPING",6:"AGX_TONE_MAPPING",7:"NEUTRAL_TONE_MAPPING",5:"CUSTOM_TONE_MAPPING"};function $c(e,t,n,i,r){const s=new zt(t,n,{type:e,depthBuffer:i,stencilBuffer:r,depthTexture:i?new Wn(t,n):void 0}),o=new zt(t,n,{type:yn,depthBuffer:!1,stencilBuffer:!1}),l=new cn;l.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Rt([0,2,0,0,2,0],2));const c=new Jl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),a=new Ht(l,c),u=new oa(-1,1,1,-1,0,1);let h=null,d=null,f=!1,v,g=null,m=[],p=!1;this.setSize=function(y,x){s.setSize(y,x),o.setSize(y,x);for(let S=0;S<m.length;S++){const C=m[S];C.setSize&&C.setSize(y,x)}},this.setEffects=function(y){m=y,p=m.length>0&&m[0].isRenderPass===!0;const x=s.width,S=s.height;for(let C=0;C<m.length;C++){const A=m[C];A.setSize&&A.setSize(x,S)}},this.begin=function(y,x){if(f||y.toneMapping===0&&m.length===0)return!1;if(g=x,x!==null){const S=x.width,C=x.height;(s.width!==S||s.height!==C)&&this.setSize(S,C)}return p===!1&&y.setRenderTarget(s),v=y.toneMapping,y.toneMapping=0,!0},this.hasRenderPass=function(){return p},this.end=function(y,x){y.toneMapping=v,f=!0;let S=s,C=o;for(let A=0;A<m.length;A++){const T=m[A];if(T.enabled!==!1&&(T.render(y,C,S,x),T.needsSwap!==!1)){const _=S;S=C,C=_}}if(h!==y.outputColorSpace||d!==y.toneMapping){h=y.outputColorSpace,d=y.toneMapping,c.defines={},He.getTransfer(h)==="srgb"&&(c.defines.SRGB_TRANSFER="");const A=Xc[d];A&&(c.defines[A]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=S.texture,y.setRenderTarget(g),y.render(a,u),g=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){s.depthTexture&&s.depthTexture.dispose(),s.dispose(),o.dispose(),l.dispose(),c.dispose()}}var _a=new Ct,Jr=new Wn(1,1),ya=new Us,xa=new wl,Sa=new Zs,ba=[],Ma=[],Ea=new Float32Array(16),Ta=new Float32Array(9),Aa=new Float32Array(4);function Kn(e,t,n){const i=e[0];if(i<=0||i>0)return e;const r=t*n;let s=ba[r];if(s===void 0&&(s=new Float32Array(r),ba[r]=s),t!==0){i.toArray(s,0);for(let o=1,l=0;o!==t;++o)l+=n,e[o].toArray(s,l)}return s}function dt(e,t){if(e.length!==t.length)return!1;for(let n=0,i=e.length;n<i;n++)if(e[n]!==t[n])return!1;return!0}function ut(e,t){for(let n=0,i=t.length;n<i;n++)e[n]=t[n]}function er(e,t){let n=Ma[t];n===void 0&&(n=new Int32Array(t),Ma[t]=n);for(let i=0;i!==t;++i)n[i]=e.allocateTextureUnit();return n}function qc(e,t){const n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Yc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dt(n,t))return;e.uniform2fv(this.addr,t),ut(n,t)}}function jc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(dt(n,t))return;e.uniform3fv(this.addr,t),ut(n,t)}}function Kc(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dt(n,t))return;e.uniform4fv(this.addr,t),ut(n,t)}}function Zc(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(dt(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ut(n,t)}else{if(dt(n,i))return;Aa.set(i),e.uniformMatrix2fv(this.addr,!1,Aa),ut(n,i)}}function Jc(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(dt(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ut(n,t)}else{if(dt(n,i))return;Ta.set(i),e.uniformMatrix3fv(this.addr,!1,Ta),ut(n,i)}}function Qc(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(dt(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ut(n,t)}else{if(dt(n,i))return;Ea.set(i),e.uniformMatrix4fv(this.addr,!1,Ea),ut(n,i)}}function ed(e,t){const n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function td(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dt(n,t))return;e.uniform2iv(this.addr,t),ut(n,t)}}function nd(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(dt(n,t))return;e.uniform3iv(this.addr,t),ut(n,t)}}function id(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dt(n,t))return;e.uniform4iv(this.addr,t),ut(n,t)}}function rd(e,t){const n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function sd(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(dt(n,t))return;e.uniform2uiv(this.addr,t),ut(n,t)}}function ad(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(dt(n,t))return;e.uniform3uiv(this.addr,t),ut(n,t)}}function od(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(dt(n,t))return;e.uniform4uiv(this.addr,t),ut(n,t)}}function ld(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let s;this.type===e.SAMPLER_2D_SHADOW?(Jr.compareFunction=n.isReversedDepthBuffer()?518:515,s=Jr):s=_a,n.setTexture2D(t||s,r)}function cd(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTexture3D(t||xa,r)}function dd(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTextureCube(t||Sa,r)}function ud(e,t,n){const i=this.cache,r=n.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),n.setTexture2DArray(t||ya,r)}function hd(e){switch(e){case 5126:return qc;case 35664:return Yc;case 35665:return jc;case 35666:return Kc;case 35674:return Zc;case 35675:return Jc;case 35676:return Qc;case 5124:case 35670:return ed;case 35667:case 35671:return td;case 35668:case 35672:return nd;case 35669:case 35673:return id;case 5125:return rd;case 36294:return sd;case 36295:return ad;case 36296:return od;case 35678:case 36198:case 36298:case 36306:case 35682:return ld;case 35679:case 36299:case 36307:return cd;case 35680:case 36300:case 36308:case 36293:return dd;case 36289:case 36303:case 36311:case 36292:return ud}}function fd(e,t){e.uniform1fv(this.addr,t)}function pd(e,t){const n=Kn(t,this.size,2);e.uniform2fv(this.addr,n)}function md(e,t){const n=Kn(t,this.size,3);e.uniform3fv(this.addr,n)}function gd(e,t){const n=Kn(t,this.size,4);e.uniform4fv(this.addr,n)}function vd(e,t){const n=Kn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function _d(e,t){const n=Kn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function yd(e,t){const n=Kn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function xd(e,t){e.uniform1iv(this.addr,t)}function Sd(e,t){e.uniform2iv(this.addr,t)}function bd(e,t){e.uniform3iv(this.addr,t)}function Md(e,t){e.uniform4iv(this.addr,t)}function Ed(e,t){e.uniform1uiv(this.addr,t)}function Td(e,t){e.uniform2uiv(this.addr,t)}function Ad(e,t){e.uniform3uiv(this.addr,t)}function wd(e,t){e.uniform4uiv(this.addr,t)}function Cd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);dt(i,s)||(e.uniform1iv(this.addr,s),ut(i,s));let o;this.type===e.SAMPLER_2D_SHADOW?o=Jr:o=_a;for(let l=0;l!==r;++l)n.setTexture2D(t[l]||o,s[l])}function Rd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);dt(i,s)||(e.uniform1iv(this.addr,s),ut(i,s));for(let o=0;o!==r;++o)n.setTexture3D(t[o]||xa,s[o])}function Pd(e,t,n){const i=this.cache,r=t.length,s=er(n,r);dt(i,s)||(e.uniform1iv(this.addr,s),ut(i,s));for(let o=0;o!==r;++o)n.setTextureCube(t[o]||Sa,s[o])}function Id(e,t,n){const i=this.cache,r=t.length,s=er(n,r);dt(i,s)||(e.uniform1iv(this.addr,s),ut(i,s));for(let o=0;o!==r;++o)n.setTexture2DArray(t[o]||ya,s[o])}function Ld(e){switch(e){case 5126:return fd;case 35664:return pd;case 35665:return md;case 35666:return gd;case 35674:return vd;case 35675:return _d;case 35676:return yd;case 5124:case 35670:return xd;case 35667:case 35671:return Sd;case 35668:case 35672:return bd;case 35669:case 35673:return Md;case 5125:return Ed;case 36294:return Td;case 36295:return Ad;case 36296:return wd;case 35678:case 36198:case 36298:case 36306:case 35682:return Cd;case 35679:case 36299:case 36307:return Rd;case 35680:case 36300:case 36308:case 36293:return Pd;case 36289:case 36303:case 36311:case 36292:return Id}}var Dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=hd(t.type)}},Ud=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ld(t.type)}},Nd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,s=i.length;r!==s;++r){const o=i[r];o.setValue(e,t[o.id],n)}}},Qr=/(\w+)(\])?(\[|\.)?/g;function wa(e,t){e.seq.push(t),e.map[t.id]=t}function Fd(e,t,n){const i=e.name,r=i.length;for(Qr.lastIndex=0;;){const s=Qr.exec(i),o=Qr.lastIndex;let l=s[1];const c=s[2]==="]",a=s[3];if(c&&(l=l|0),a===void 0||a==="["&&o+2===r){wa(n,a===void 0?new Dd(l,e,t):new Ud(l,e,t));break}else{let u=n.map[l];u===void 0&&(u=new Nd(l),wa(n,u)),n=u}}}var tr=class{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const o=e.getActiveUniform(t,s);Fd(o,e.getUniformLocation(t,o.name),this)}const i=[],r=[];for(const s of this.seq)s.type===e.SAMPLER_2D_SHADOW||s.type===e.SAMPLER_CUBE_SHADOW||s.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(s):r.push(s);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,s=t.length;r!==s;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const s=e[i];s.id in t&&n.push(s)}return n}};function Ca(e,t,n){const i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),i}var Od=37297,Bd=0;function kd(e,t){const n=e.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,n.length);for(let o=r;o<s;o++){const l=o+1;i.push(`${l===t?">":" "} ${l}: ${n[o]}`)}return i.join(`
`)}var Ra=new Ne;function zd(e){He._getMatrix(Ra,He.workingColorSpace,e);const t=`mat3( ${Ra.elements.map(n=>n.toFixed(4))} )`;switch(He.getTransfer(e)){case wi:return[t,"LinearTransferOETF"];case Ci:return[t,"sRGBTransferOETF"];default:return Te("WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function Pa(e,t,n){const i=e.getShaderParameter(t,e.COMPILE_STATUS),r=(e.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const o=parseInt(s[1]);return n.toUpperCase()+`

`+r+`

`+kd(e.getShaderSource(t),o)}else return r}function Vd(e,t){const n=zd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,"}"].join(`
`)}var Hd={1:"Linear",2:"Reinhard",3:"Cineon",4:"ACESFilmic",6:"AgX",7:"Neutral",5:"Custom"};function Gd(e,t){const n=Hd[t];return n===void 0?(Te("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var nr=new V;function Wd(){return He.getLuminanceCoefficients(nr),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${nr.x.toFixed(4)}, ${nr.y.toFixed(4)}, ${nr.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xd(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xi).join(`
`)}function $d(e){const t=[];for(const n in e){const i=e[n];i!==!1&&t.push("#define "+n+" "+i)}return t.join(`
`)}function qd(e,t){const n={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=e.getActiveAttrib(t,r),o=s.name;let l=1;s.type===e.FLOAT_MAT2&&(l=2),s.type===e.FLOAT_MAT3&&(l=3),s.type===e.FLOAT_MAT4&&(l=4),n[o]={type:s.type,location:e.getAttribLocation(t,o),locationSize:l}}return n}function xi(e){return e!==""}function Ia(e,t){const n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function La(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Yd=/^[ \t]*#include +<([\w\d./]+)>/gm;function es(e){return e.replace(Yd,Kd)}var jd=new Map;function Kd(e,t){let n=Fe[t];if(n===void 0){const i=jd.get(t);if(i!==void 0)n=Fe[i],Te('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return es(n)}var Zd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Da(e){return e.replace(Zd,Jd)}function Jd(e,t,n,i){let r="";for(let s=parseInt(t);s<parseInt(n);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Ua(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Qd={1:"SHADOWMAP_TYPE_PCF",3:"SHADOWMAP_TYPE_VSM"};function eu(e){return Qd[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var tu={301:"ENVMAP_TYPE_CUBE",302:"ENVMAP_TYPE_CUBE",306:"ENVMAP_TYPE_CUBE_UV"};function nu(e){return e.envMap===!1?"ENVMAP_TYPE_CUBE":tu[e.envMapMode]||"ENVMAP_TYPE_CUBE"}var iu={302:"ENVMAP_MODE_REFRACTION"};function ru(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":iu[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}var su={0:"ENVMAP_BLENDING_MULTIPLY",1:"ENVMAP_BLENDING_MIX",2:"ENVMAP_BLENDING_ADD"};function au(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":su[e.combine]||"ENVMAP_BLENDING_NONE"}function ou(e){const t=e.envMapCubeUVHeight;if(t===null)return null;const n=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,n),112)),texelHeight:i,maxMip:n}}function lu(e,t,n,i){const r=e.getContext(),s=n.defines;let o=n.vertexShader,l=n.fragmentShader;const c=eu(n),a=nu(n),u=ru(n),h=au(n),d=ou(n),f=Xd(n),v=$d(s),g=r.createProgram();let m,p,y=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(m=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v].filter(xi).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v].filter(xi).join(`
`),p.length>0&&(p+=`
`)):(m=[Ua(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+u:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xi).join(`
`),p=[Ua(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+a:"",n.envMap?"#define "+u:"",n.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==0?"#define TONE_MAPPING":"",n.toneMapping!==0?Fe.tonemapping_pars_fragment:"",n.toneMapping!==0?Gd("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Fe.colorspace_pars_fragment,Vd("linearToOutputTexel",n.outputColorSpace),Wd(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(xi).join(`
`)),o=es(o),o=Ia(o,n),o=La(o,n),l=es(l),l=Ia(l,n),l=La(l,n),o=Da(o),l=Da(l),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",n.glslVersion==="300 es"?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion==="300 es"?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=y+m+o,S=y+p+l,C=Ca(r,r.VERTEX_SHADER,x),A=Ca(r,r.FRAGMENT_SHADER,S);r.attachShader(g,C),r.attachShader(g,A),n.index0AttributeName!==void 0?r.bindAttribLocation(g,0,n.index0AttributeName):n.morphTargets===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function T(R){if(e.debug.checkShaderErrors){const z=r.getProgramInfoLog(g)||"",$=r.getShaderInfoLog(C)||"",H=r.getShaderInfoLog(A)||"",k=z.trim(),D=$.trim(),P=H.trim();let X=!0,j=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(X=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(r,g,C,A);else{const Q=Pa(r,C,"vertex"),se=Pa(r,A,"fragment");Ce("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+k+`
`+Q+`
`+se)}else k!==""?Te("WebGLProgram: Program Info Log:",k):(D===""||P==="")&&(j=!1);j&&(R.diagnostics={runnable:X,programLog:k,vertexShader:{log:D,prefix:m},fragmentShader:{log:P,prefix:p}})}r.deleteShader(C),r.deleteShader(A),_=new tr(r,g),M=qd(r,g)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let W=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return W===!1&&(W=r.getProgramParameter(g,Od)),W},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Bd++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=C,this.fragmentShader=A,this}var cu=0,du=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),s=this._getShaderCacheForMaterial(e);return s.has(i)===!1&&(s.add(i),i.usedTimes++),s.has(r)===!1&&(s.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new uu(e),t.set(e,n)),n}},uu=class{constructor(e){this.id=cu++,this.code=e,this.usedTimes=0}};function hu(e){return e===1030||e===37490||e===36285}function fu(e,t,n,i,r,s){const o=new Os,l=new du,c=new Set,a=[],u=new Map,h=i.logarithmicDepthBuffer;let d=i.precision;const f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return c.add(_),_===0?"uv":`uv${_}`}function g(_,M,W,R,z,$){const H=R.fog,k=z.geometry,D=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,P=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,X=t.get(_.envMap||D,P),j=X&&X.mapping===306?X.image.height:null,Q=f[_.type];_.precision!==null&&(d=i.getMaxPrecision(_.precision),d!==_.precision&&Te("WebGLProgram.getParameters:",_.precision,"not supported, using",d,"instead."));const se=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,me=se!==void 0?se.length:0;let be=0;k.morphAttributes.position!==void 0&&(be=1),k.morphAttributes.normal!==void 0&&(be=2),k.morphAttributes.color!==void 0&&(be=3);let De,q,ie,ye;if(Q){const Pe=$t[Q];De=Pe.vertexShader,q=Pe.fragmentShader}else De=_.vertexShader,q=_.fragmentShader,l.update(_),ie=l.getVertexShaderID(_),ye=l.getFragmentShaderID(_);const he=e.getRenderTarget(),Ae=e.state.buffers.depth.getReversed(),Le=z.isInstancedMesh===!0,Re=z.isBatchedMesh===!0,Ye=!!_.map,Ve=!!_.matcap,ht=!!X,st=!!_.aoMap,wt=!!_.lightMap,vt=!!_.bumpMap,ct=!!_.normalMap,L=!!_.displacementMap,bt=!!_.emissiveMap,Ge=!!_.metalnessMap,Xe=!!_.roughnessMap,ue=_.anisotropy>0,tt=_.clearcoat>0,Me=_.dispersion>0,w=_.iridescence>0,b=_.sheen>0,F=_.transmission>0,K=ue&&!!_.anisotropyMap,J=tt&&!!_.clearcoatMap,ne=tt&&!!_.clearcoatNormalMap,ce=tt&&!!_.clearcoatRoughnessMap,U=w&&!!_.iridescenceMap,ae=w&&!!_.iridescenceThicknessMap,de=b&&!!_.sheenColorMap,pe=b&&!!_.sheenRoughnessMap,Z=!!_.specularMap,we=!!_.specularColorMap,Ue=!!_.specularIntensityMap,We=F&&!!_.transmissionMap,Oe=F&&!!_.thicknessMap,I=!!_.gradientMap,Y=!!_.alphaMap,te=_.alphaTest>0,oe=!!_.alphaHash,xe=!!_.extensions;let ee=0;_.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(ee=e.toneMapping);const Se={shaderID:Q,shaderType:_.type,shaderName:_.name,vertexShader:De,fragmentShader:q,defines:_.defines,customVertexShaderID:ie,customFragmentShaderID:ye,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:d,batching:Re,batchingColor:Re&&z._colorsTexture!==null,instancing:Le,instancingColor:Le&&z.instanceColor!==null,instancingMorph:Le&&z.morphTexture!==null,outputColorSpace:he===null?e.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:He.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ye,matcap:Ve,envMap:ht,envMapMode:ht&&X.mapping,envMapCubeUVHeight:j,aoMap:st,lightMap:wt,bumpMap:vt,normalMap:ct,displacementMap:L,emissiveMap:bt,normalMapObjectSpace:ct&&_.normalMapType===1,normalMapTangentSpace:ct&&_.normalMapType===0,packedNormalMap:ct&&_.normalMapType===0&&hu(_.normalMap.format),metalnessMap:Ge,roughnessMap:Xe,anisotropy:ue,anisotropyMap:K,clearcoat:tt,clearcoatMap:J,clearcoatNormalMap:ne,clearcoatRoughnessMap:ce,dispersion:Me,iridescence:w,iridescenceMap:U,iridescenceThicknessMap:ae,sheen:b,sheenColorMap:de,sheenRoughnessMap:pe,specularMap:Z,specularColorMap:we,specularIntensityMap:Ue,transmission:F,transmissionMap:We,thicknessMap:Oe,gradientMap:I,opaque:_.transparent===!1&&_.blending===1&&_.alphaToCoverage===!1,alphaMap:Y,alphaTest:te,alphaHash:oe,combine:_.combine,mapUv:Ye&&v(_.map.channel),aoMapUv:st&&v(_.aoMap.channel),lightMapUv:wt&&v(_.lightMap.channel),bumpMapUv:vt&&v(_.bumpMap.channel),normalMapUv:ct&&v(_.normalMap.channel),displacementMapUv:L&&v(_.displacementMap.channel),emissiveMapUv:bt&&v(_.emissiveMap.channel),metalnessMapUv:Ge&&v(_.metalnessMap.channel),roughnessMapUv:Xe&&v(_.roughnessMap.channel),anisotropyMapUv:K&&v(_.anisotropyMap.channel),clearcoatMapUv:J&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:ne&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ce&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:U&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:de&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:pe&&v(_.sheenRoughnessMap.channel),specularMapUv:Z&&v(_.specularMap.channel),specularColorMapUv:we&&v(_.specularColorMap.channel),specularIntensityMapUv:Ue&&v(_.specularIntensityMap.channel),transmissionMapUv:We&&v(_.transmissionMap.channel),thicknessMapUv:Oe&&v(_.thicknessMap.channel),alphaMapUv:Y&&v(_.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(ct||ue),vertexNormals:!!k.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!k.attributes.uv&&(Ye||Y),fog:!!H,useFog:_.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||k.attributes.normal===void 0&&ct===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Ae,skinning:z.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:be,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:$.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:e.shadowMap.enabled&&W.length>0,shadowMapType:e.shadowMap.type,toneMapping:ee,decodeVideoTexture:Ye&&_.map.isVideoTexture===!0&&He.getTransfer(_.map.colorSpace)==="srgb",decodeVideoTextureEmissive:bt&&_.emissiveMap.isVideoTexture===!0&&He.getTransfer(_.emissiveMap.colorSpace)==="srgb",premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===2,flipSided:_.side===1,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:xe&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xe&&_.extensions.multiDraw===!0||Re)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Se.vertexUv1s=c.has(1),Se.vertexUv2s=c.has(2),Se.vertexUv3s=c.has(3),c.clear(),Se}function m(_){const M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(const W in _.defines)M.push(W),M.push(_.defines[W]);return _.isRawShaderMaterial===!1&&(p(M,_),y(M,_),M.push(e.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function p(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function y(_,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),_.push(o.mask)}function x(_){const M=f[_.type];let W;if(M){const R=$t[M];W=jl.clone(R.uniforms)}else W=_.uniforms;return W}function S(_,M){let W=u.get(M);return W!==void 0?++W.usedTimes:(W=new lu(e,M,_,r),a.push(W),u.set(M,W)),W}function C(_){if(--_.usedTimes===0){const M=a.indexOf(_);a[M]=a[a.length-1],a.pop(),u.delete(_.cacheKey),_.destroy()}}function A(_){l.remove(_)}function T(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:x,acquireProgram:S,releaseProgram:C,releaseShaderCache:A,programs:a,dispose:T}}function pu(){let e=new WeakMap;function t(o){return e.has(o)}function n(o){let l=e.get(o);return l===void 0&&(l={},e.set(o,l)),l}function i(o){e.delete(o)}function r(o,l,c){e.get(o)[l]=c}function s(){e=new WeakMap}return{has:t,get:n,remove:i,update:r,dispose:s}}function mu(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.material.id!==t.material.id?e.material.id-t.material.id:e.materialVariant!==t.materialVariant?e.materialVariant-t.materialVariant:e.z!==t.z?e.z-t.z:e.id-t.id}function Na(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.z!==t.z?t.z-e.z:e.id-t.id}function Fa(){const e=[];let t=0;const n=[],i=[],r=[];function s(){t=0,n.length=0,i.length=0,r.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function l(d,f,v,g,m,p){let y=e[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:v,materialVariant:o(d),groupOrder:g,renderOrder:d.renderOrder,z:m,group:p},e[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=v,y.materialVariant=o(d),y.groupOrder=g,y.renderOrder=d.renderOrder,y.z=m,y.group=p),t++,y}function c(d,f,v,g,m,p){const y=l(d,f,v,g,m,p);v.transmission>0?i.push(y):v.transparent===!0?r.push(y):n.push(y)}function a(d,f,v,g,m,p){const y=l(d,f,v,g,m,p);v.transmission>0?i.unshift(y):v.transparent===!0?r.unshift(y):n.unshift(y)}function u(d,f){n.length>1&&n.sort(d||mu),i.length>1&&i.sort(f||Na),r.length>1&&r.sort(f||Na)}function h(){for(let d=t,f=e.length;d<f;d++){const v=e[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:n,transmissive:i,transparent:r,init:s,push:c,unshift:a,finish:h,sort:u}}function gu(){let e=new WeakMap;function t(i,r){const s=e.get(i);let o;return s===void 0?(o=new Fa,e.set(i,[o])):r>=s.length?(o=new Fa,s.push(o)):o=s[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}function vu(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={direction:new V,color:new je};break;case"SpotLight":n={position:new V,direction:new V,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new V,color:new je,distance:0,decay:0};break;case"HemisphereLight":n={direction:new V,skyColor:new je,groundColor:new je};break;case"RectAreaLight":n={color:new je,position:new V,halfWidth:new V,halfHeight:new V};break}return e[t.id]=n,n}}}function _u(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[t.id]=n,n}}}var yu=0;function xu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function Su(e){const t=new vu,n=_u(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let a=0;a<9;a++)i.probe.push(new V);const r=new V,s=new ft,o=new ft;function l(a){let u=0,h=0,d=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let f=0,v=0,g=0,m=0,p=0,y=0,x=0,S=0,C=0,A=0,T=0;a.sort(xu);for(let M=0,W=a.length;M<W;M++){const R=a[M],z=R.color,$=R.intensity,H=R.distance;let k=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===1030?k=R.shadow.map.texture:k=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)u+=z.r*$,h+=z.g*$,d+=z.b*$;else if(R.isLightProbe){for(let D=0;D<9;D++)i.probe[D].addScaledVector(R.sh.coefficients[D],$);T++}else if(R.isDirectionalLight){const D=t.get(R);if(D.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const P=R.shadow,X=n.get(R);X.shadowIntensity=P.intensity,X.shadowBias=P.bias,X.shadowNormalBias=P.normalBias,X.shadowRadius=P.radius,X.shadowMapSize=P.mapSize,i.directionalShadow[f]=X,i.directionalShadowMap[f]=k,i.directionalShadowMatrix[f]=R.shadow.matrix,y++}i.directional[f]=D,f++}else if(R.isSpotLight){const D=t.get(R);D.position.setFromMatrixPosition(R.matrixWorld),D.color.copy(z).multiplyScalar($),D.distance=H,D.coneCos=Math.cos(R.angle),D.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),D.decay=R.decay,i.spot[g]=D;const P=R.shadow;if(R.map&&(i.spotLightMap[C]=R.map,C++,P.updateMatrices(R),R.castShadow&&A++),i.spotLightMatrix[g]=P.matrix,R.castShadow){const X=n.get(R);X.shadowIntensity=P.intensity,X.shadowBias=P.bias,X.shadowNormalBias=P.normalBias,X.shadowRadius=P.radius,X.shadowMapSize=P.mapSize,i.spotShadow[g]=X,i.spotShadowMap[g]=k,S++}g++}else if(R.isRectAreaLight){const D=t.get(R);D.color.copy(z).multiplyScalar($),D.halfWidth.set(R.width*.5,0,0),D.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=D,m++}else if(R.isPointLight){const D=t.get(R);if(D.color.copy(R.color).multiplyScalar(R.intensity),D.distance=R.distance,D.decay=R.decay,R.castShadow){const P=R.shadow,X=n.get(R);X.shadowIntensity=P.intensity,X.shadowBias=P.bias,X.shadowNormalBias=P.normalBias,X.shadowRadius=P.radius,X.shadowMapSize=P.mapSize,X.shadowCameraNear=P.camera.near,X.shadowCameraFar=P.camera.far,i.pointShadow[v]=X,i.pointShadowMap[v]=k,i.pointShadowMatrix[v]=R.shadow.matrix,x++}i.point[v]=D,v++}else if(R.isHemisphereLight){const D=t.get(R);D.skyColor.copy(R.color).multiplyScalar($),D.groundColor.copy(R.groundColor).multiplyScalar($),i.hemi[p]=D,p++}}m>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=le.LTC_FLOAT_1,i.rectAreaLTC2=le.LTC_FLOAT_2):(i.rectAreaLTC1=le.LTC_HALF_1,i.rectAreaLTC2=le.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const _=i.hash;(_.directionalLength!==f||_.pointLength!==v||_.spotLength!==g||_.rectAreaLength!==m||_.hemiLength!==p||_.numDirectionalShadows!==y||_.numPointShadows!==x||_.numSpotShadows!==S||_.numSpotMaps!==C||_.numLightProbes!==T)&&(i.directional.length=f,i.spot.length=g,i.rectArea.length=m,i.point.length=v,i.hemi.length=p,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=x,i.pointShadowMap.length=x,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=x,i.spotLightMatrix.length=S+C-A,i.spotLightMap.length=C,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=T,_.directionalLength=f,_.pointLength=v,_.spotLength=g,_.rectAreaLength=m,_.hemiLength=p,_.numDirectionalShadows=y,_.numPointShadows=x,_.numSpotShadows=S,_.numSpotMaps=C,_.numLightProbes=T,i.version=yu++)}function c(a,u){let h=0,d=0,f=0,v=0,g=0;const m=u.matrixWorldInverse;for(let p=0,y=a.length;p<y;p++){const x=a[p];if(x.isDirectionalLight){const S=i.directional[h];S.direction.setFromMatrixPosition(x.matrixWorld),r.setFromMatrixPosition(x.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(m),h++}else if(x.isSpotLight){const S=i.spot[f];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(x.matrixWorld),r.setFromMatrixPosition(x.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(m),f++}else if(x.isRectAreaLight){const S=i.rectArea[v];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(m),o.identity(),s.copy(x.matrixWorld),s.premultiply(m),o.extractRotation(s),S.halfWidth.set(x.width*.5,0,0),S.halfHeight.set(0,x.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),v++}else if(x.isPointLight){const S=i.point[d];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){const S=i.hemi[g];S.direction.setFromMatrixPosition(x.matrixWorld),S.direction.transformDirection(m),g++}}}return{setup:l,setupView:c,state:i}}function Oa(e){const t=new Su(e),n=[],i=[],r=[];function s(d){h.camera=d,n.length=0,i.length=0,r.length=0}function o(d){n.push(d)}function l(d){i.push(d)}function c(d){r.push(d)}function a(){t.setup(n)}function u(d){t.setupView(n,d)}const h={lightsArray:n,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:a,setupLightsView:u,pushLight:o,pushShadow:l,pushLightProbeGrid:c}}function bu(e){let t=new WeakMap;function n(r,s=0){const o=t.get(r);let l;return o===void 0?(l=new Oa(e),t.set(r,[l])):s>=o.length?(l=new Oa(e),o.push(l)):l=o[s],l}function i(){t=new WeakMap}return{get:n,dispose:i}}var Mu=`void main() {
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
}`,Tu=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],Au=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],Ba=new ft,Si=new V,ts=new V;function wu(e,t,n){let i=new Ks;const r=new Ze,s=new Ze,o=new ot,l=new Ql,c=new ec,a={},u=n.maxTextureSize,h={0:1,1:0,2:2},d=new Gt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:Mu,fragmentShader:Eu}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const v=new cn;v.setAttribute("position",new Vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Ht(v,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let p=this.type;this.render=function(A,T,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===2&&(Te("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=1);const M=e.getRenderTarget(),W=e.getActiveCubeFace(),R=e.getActiveMipmapLevel(),z=e.state;z.setBlending(0),z.buffers.depth.getReversed()===!0?z.buffers.color.setClear(0,0,0,0):z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const $=p!==this.type;$&&T.traverse(function(H){H.material&&(Array.isArray(H.material)?H.material.forEach(k=>k.needsUpdate=!0):H.material.needsUpdate=!0)});for(let H=0,k=A.length;H<k;H++){const D=A[H],P=D.shadow;if(P===void 0){Te("WebGLShadowMap:",D,"has no shadow.");continue}if(P.autoUpdate===!1&&P.needsUpdate===!1)continue;r.copy(P.mapSize);const X=P.getFrameExtents();r.multiply(X),s.copy(P.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/X.x),r.x=s.x*X.x,P.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/X.y),r.y=s.y*X.y,P.mapSize.y=s.y));const j=e.state.buffers.depth.getReversed();if(P.camera._reversedDepth=j,P.map===null||$===!0){if(P.map!==null&&(P.map.depthTexture!==null&&(P.map.depthTexture.dispose(),P.map.depthTexture=null),P.map.dispose()),this.type===3){if(D.isPointLight){Te("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}P.map=new zt(r.x,r.y,{format:Ti,type:yn,minFilter:Et,magFilter:Et,generateMipmaps:!1}),P.map.texture.name=D.name+".shadowMap",P.map.depthTexture=new Wn(r.x,r.y,Ei),P.map.depthTexture.name=D.name+".shadowMapDepth",P.map.depthTexture.format=ri,P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=yt,P.map.depthTexture.magFilter=yt}else D.isPointLight?(P.map=new va(r.x),P.map.depthTexture=new $l(r.x,_n)):(P.map=new zt(r.x,r.y),P.map.depthTexture=new Wn(r.x,r.y,_n)),P.map.depthTexture.name=D.name+".shadowMap",P.map.depthTexture.format=ri,this.type===1?(P.map.depthTexture.compareFunction=j?518:515,P.map.depthTexture.minFilter=Et,P.map.depthTexture.magFilter=Et):(P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=yt,P.map.depthTexture.magFilter=yt);P.camera.updateProjectionMatrix()}const Q=P.map.isWebGLCubeRenderTarget?6:1;for(let se=0;se<Q;se++){if(P.map.isWebGLCubeRenderTarget)e.setRenderTarget(P.map,se),e.clear();else{se===0&&(e.setRenderTarget(P.map),e.clear());const me=P.getViewport(se);o.set(s.x*me.x,s.y*me.y,s.x*me.z,s.y*me.w),z.viewport(o)}if(D.isPointLight){const me=P.camera,be=P.matrix,De=D.distance||me.far;De!==me.far&&(me.far=De,me.updateProjectionMatrix()),Si.setFromMatrixPosition(D.matrixWorld),me.position.copy(Si),ts.copy(me.position),ts.add(Tu[se]),me.up.copy(Au[se]),me.lookAt(ts),me.updateMatrixWorld(),be.makeTranslation(-Si.x,-Si.y,-Si.z),Ba.multiplyMatrices(me.projectionMatrix,me.matrixWorldInverse),P._frustum.setFromProjectionMatrix(Ba,me.coordinateSystem,me.reversedDepth)}else P.updateMatrices(D);i=P.getFrustum(),S(T,_,P.camera,D,this.type)}P.isPointLightShadow!==!0&&this.type===3&&y(P,_),P.needsUpdate=!1}p=this.type,m.needsUpdate=!1,e.setRenderTarget(M,W,R)};function y(A,T){const _=t.update(g);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new zt(r.x,r.y,{format:Ti,type:yn})),d.uniforms.shadow_pass.value=A.map.depthTexture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,e.setRenderTarget(A.mapPass),e.clear(),e.renderBufferDirect(T,null,_,d,g,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,e.setRenderTarget(A.map),e.clear(),e.renderBufferDirect(T,null,_,f,g,null)}function x(A,T,_,M){let W=null;const R=_.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(R!==void 0)W=R;else if(W=_.isPointLight===!0?c:l,e.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const z=W.uuid,$=T.uuid;let H=a[z];H===void 0&&(H={},a[z]=H);let k=H[$];k===void 0&&(k=W.clone(),H[$]=k,T.addEventListener("dispose",C)),W=k}if(W.visible=T.visible,W.wireframe=T.wireframe,M===3?W.side=T.shadowSide!==null?T.shadowSide:T.side:W.side=T.shadowSide!==null?T.shadowSide:h[T.side],W.alphaMap=T.alphaMap,W.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,W.map=T.map,W.clipShadows=T.clipShadows,W.clippingPlanes=T.clippingPlanes,W.clipIntersection=T.clipIntersection,W.displacementMap=T.displacementMap,W.displacementScale=T.displacementScale,W.displacementBias=T.displacementBias,W.wireframeLinewidth=T.wireframeLinewidth,W.linewidth=T.linewidth,_.isPointLight===!0&&W.isMeshDistanceMaterial===!0){const z=e.properties.get(W);z.light=_}return W}function S(A,T,_,M,W){if(A.visible===!1)return;if(A.layers.test(T.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&W===3)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,A.matrixWorld);const z=t.update(A),$=A.material;if(Array.isArray($)){const H=z.groups;for(let k=0,D=H.length;k<D;k++){const P=H[k],X=$[P.materialIndex];if(X&&X.visible){const j=x(A,X,M,W);A.onBeforeShadow(e,A,T,_,z,j,P),e.renderBufferDirect(_,null,z,j,A,P),A.onAfterShadow(e,A,T,_,z,j,P)}}}else if($.visible){const H=x(A,$,M,W);A.onBeforeShadow(e,A,T,_,z,H,null),e.renderBufferDirect(_,null,z,H,A,null),A.onAfterShadow(e,A,T,_,z,H,null)}}const R=A.children;for(let z=0,$=R.length;z<$;z++)S(R[z],T,_,M,W)}function C(A){A.target.removeEventListener("dispose",C);for(const T in a){const _=a[T],M=A.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}function Cu(e,t){function n(){let I=!1;const Y=new ot;let te=null;const oe=new ot(0,0,0,0);return{setMask:function(xe){te!==xe&&!I&&(e.colorMask(xe,xe,xe,xe),te=xe)},setLocked:function(xe){I=xe},setClear:function(xe,ee,Se,Pe,Mt){Mt===!0&&(xe*=Pe,ee*=Pe,Se*=Pe),Y.set(xe,ee,Se,Pe),oe.equals(Y)===!1&&(e.clearColor(xe,ee,Se,Pe),oe.copy(Y))},reset:function(){I=!1,te=null,oe.set(-1,0,0,0)}}}function i(){let I=!1,Y=!1,te=null,oe=null,xe=null;return{setReversed:function(ee){if(Y!==ee){const Se=t.get("EXT_clip_control");ee?Se.clipControlEXT(Se.LOWER_LEFT_EXT,Se.ZERO_TO_ONE_EXT):Se.clipControlEXT(Se.LOWER_LEFT_EXT,Se.NEGATIVE_ONE_TO_ONE_EXT),Y=ee;const Pe=xe;xe=null,this.setClear(Pe)}},getReversed:function(){return Y},setTest:function(ee){ee?he(e.DEPTH_TEST):Ae(e.DEPTH_TEST)},setMask:function(ee){te!==ee&&!I&&(e.depthMask(ee),te=ee)},setFunc:function(ee){if(Y&&(ee=sl[ee]),oe!==ee){switch(ee){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}oe=ee}},setLocked:function(ee){I=ee},setClear:function(ee){xe!==ee&&(xe=ee,Y&&(ee=1-ee),e.clearDepth(ee))},reset:function(){I=!1,te=null,oe=null,xe=null,Y=!1}}}function r(){let I=!1,Y=null,te=null,oe=null,xe=null,ee=null,Se=null,Pe=null,Mt=null;return{setTest:function(et){I||(et?he(e.STENCIL_TEST):Ae(e.STENCIL_TEST))},setMask:function(et){Y!==et&&!I&&(e.stencilMask(et),Y=et)},setFunc:function(et,Yt,Bt){(te!==et||oe!==Yt||xe!==Bt)&&(e.stencilFunc(et,Yt,Bt),te=et,oe=Yt,xe=Bt)},setOp:function(et,Yt,Bt){(ee!==et||Se!==Yt||Pe!==Bt)&&(e.stencilOp(et,Yt,Bt),ee=et,Se=Yt,Pe=Bt)},setLocked:function(et){I=et},setClear:function(et){Mt!==et&&(e.clearStencil(et),Mt=et)},reset:function(){I=!1,Y=null,te=null,oe=null,xe=null,ee=null,Se=null,Pe=null,Mt=null}}}const s=new n,o=new i,l=new r,c=new WeakMap,a=new WeakMap;let u={},h={},d={},f=new WeakMap,v=[],g=null,m=!1,p=null,y=null,x=null,S=null,C=null,A=null,T=null,_=new je(0,0,0),M=0,W=!1,R=null,z=null,$=null,H=null,k=null;const D=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let P=!1,X=0;const j=e.getParameter(e.VERSION);j.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(j)[1]),P=X>=1):j.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),P=X>=2);let Q=null,se={};const me=e.getParameter(e.SCISSOR_BOX),be=e.getParameter(e.VIEWPORT),De=new ot().fromArray(me),q=new ot().fromArray(be);function ie(I,Y,te,oe){const xe=new Uint8Array(4),ee=e.createTexture();e.bindTexture(I,ee),e.texParameteri(I,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(I,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Se=0;Se<te;Se++)I===e.TEXTURE_3D||I===e.TEXTURE_2D_ARRAY?e.texImage3D(Y,0,e.RGBA,1,1,oe,0,e.RGBA,e.UNSIGNED_BYTE,xe):e.texImage2D(Y+Se,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,xe);return ee}const ye={};ye[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ye[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ye[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ye[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),l.setClear(0),he(e.DEPTH_TEST),o.setFunc(3),vt(!1),ct(1),he(e.CULL_FACE),st(0);function he(I){u[I]!==!0&&(e.enable(I),u[I]=!0)}function Ae(I){u[I]!==!1&&(e.disable(I),u[I]=!1)}function Le(I,Y){return d[I]!==Y?(e.bindFramebuffer(I,Y),d[I]=Y,I===e.DRAW_FRAMEBUFFER&&(d[e.FRAMEBUFFER]=Y),I===e.FRAMEBUFFER&&(d[e.DRAW_FRAMEBUFFER]=Y),!0):!1}function Re(I,Y){let te=v,oe=!1;if(I){te=f.get(Y),te===void 0&&(te=[],f.set(Y,te));const xe=I.textures;if(te.length!==xe.length||te[0]!==e.COLOR_ATTACHMENT0){for(let ee=0,Se=xe.length;ee<Se;ee++)te[ee]=e.COLOR_ATTACHMENT0+ee;te.length=xe.length,oe=!0}}else te[0]!==e.BACK&&(te[0]=e.BACK,oe=!0);oe&&e.drawBuffers(te)}function Ye(I){return g!==I?(e.useProgram(I),g=I,!0):!1}const Ve={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};Ve[103]=e.MIN,Ve[104]=e.MAX;const ht={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function st(I,Y,te,oe,xe,ee,Se,Pe,Mt,et){if(I===0){m===!0&&(Ae(e.BLEND),m=!1);return}if(m===!1&&(he(e.BLEND),m=!0),I!==5){if(I!==p||et!==W){if((y!==100||C!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,C=100),et)switch(I){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Ce("WebGLState: Invalid blending: ",I);break}else switch(I){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Ce("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case 4:Ce("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ce("WebGLState: Invalid blending: ",I);break}x=null,S=null,A=null,T=null,_.set(0,0,0),M=0,p=I,W=et}return}xe=xe||Y,ee=ee||te,Se=Se||oe,(Y!==y||xe!==C)&&(e.blendEquationSeparate(Ve[Y],Ve[xe]),y=Y,C=xe),(te!==x||oe!==S||ee!==A||Se!==T)&&(e.blendFuncSeparate(ht[te],ht[oe],ht[ee],ht[Se]),x=te,S=oe,A=ee,T=Se),(Pe.equals(_)===!1||Mt!==M)&&(e.blendColor(Pe.r,Pe.g,Pe.b,Mt),_.copy(Pe),M=Mt),p=I,W=!1}function wt(I,Y){I.side===2?Ae(e.CULL_FACE):he(e.CULL_FACE);let te=I.side===1;Y&&(te=!te),vt(te),I.blending===1&&I.transparent===!1?st(0):st(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),s.setMask(I.colorWrite);const oe=I.stencilWrite;l.setTest(oe),oe&&(l.setMask(I.stencilWriteMask),l.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),l.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),bt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?he(e.SAMPLE_ALPHA_TO_COVERAGE):Ae(e.SAMPLE_ALPHA_TO_COVERAGE)}function vt(I){R!==I&&(I?e.frontFace(e.CW):e.frontFace(e.CCW),R=I)}function ct(I){I!==0?(he(e.CULL_FACE),I!==z&&(I===1?e.cullFace(e.BACK):I===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):Ae(e.CULL_FACE),z=I}function L(I){I!==$&&(P&&e.lineWidth(I),$=I)}function bt(I,Y,te){I?(he(e.POLYGON_OFFSET_FILL),(H!==Y||k!==te)&&(H=Y,k=te,o.getReversed()&&(Y=-Y),e.polygonOffset(Y,te))):Ae(e.POLYGON_OFFSET_FILL)}function Ge(I){I?he(e.SCISSOR_TEST):Ae(e.SCISSOR_TEST)}function Xe(I){I===void 0&&(I=e.TEXTURE0+D-1),Q!==I&&(e.activeTexture(I),Q=I)}function ue(I,Y,te){te===void 0&&(Q===null?te=e.TEXTURE0+D-1:te=Q);let oe=se[te];oe===void 0&&(oe={type:void 0,texture:void 0},se[te]=oe),(oe.type!==I||oe.texture!==Y)&&(Q!==te&&(e.activeTexture(te),Q=te),e.bindTexture(I,Y||ye[I]),oe.type=I,oe.texture=Y)}function tt(){const I=se[Q];I!==void 0&&I.type!==void 0&&(e.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Me(){try{e.compressedTexImage2D(...arguments)}catch(I){Ce("WebGLState:",I)}}function w(){try{e.compressedTexImage3D(...arguments)}catch(I){Ce("WebGLState:",I)}}function b(){try{e.texSubImage2D(...arguments)}catch(I){Ce("WebGLState:",I)}}function F(){try{e.texSubImage3D(...arguments)}catch(I){Ce("WebGLState:",I)}}function K(){try{e.compressedTexSubImage2D(...arguments)}catch(I){Ce("WebGLState:",I)}}function J(){try{e.compressedTexSubImage3D(...arguments)}catch(I){Ce("WebGLState:",I)}}function ne(){try{e.texStorage2D(...arguments)}catch(I){Ce("WebGLState:",I)}}function ce(){try{e.texStorage3D(...arguments)}catch(I){Ce("WebGLState:",I)}}function U(){try{e.texImage2D(...arguments)}catch(I){Ce("WebGLState:",I)}}function ae(){try{e.texImage3D(...arguments)}catch(I){Ce("WebGLState:",I)}}function de(I){return h[I]!==void 0?h[I]:e.getParameter(I)}function pe(I,Y){h[I]!==Y&&(e.pixelStorei(I,Y),h[I]=Y)}function Z(I){De.equals(I)===!1&&(e.scissor(I.x,I.y,I.z,I.w),De.copy(I))}function we(I){q.equals(I)===!1&&(e.viewport(I.x,I.y,I.z,I.w),q.copy(I))}function Ue(I,Y){let te=a.get(Y);te===void 0&&(te=new WeakMap,a.set(Y,te));let oe=te.get(I);oe===void 0&&(oe=e.getUniformBlockIndex(Y,I.name),te.set(I,oe))}function We(I,Y){const te=a.get(Y).get(I);c.get(Y)!==te&&(e.uniformBlockBinding(Y,te,I.__bindingPointIndex),c.set(Y,te))}function Oe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},h={},Q=null,se={},d={},f=new WeakMap,v=[],g=null,m=!1,p=null,y=null,x=null,S=null,C=null,A=null,T=null,_=new je(0,0,0),M=0,W=!1,R=null,z=null,$=null,H=null,k=null,De.set(0,0,e.canvas.width,e.canvas.height),q.set(0,0,e.canvas.width,e.canvas.height),s.reset(),o.reset(),l.reset()}return{buffers:{color:s,depth:o,stencil:l},enable:he,disable:Ae,bindFramebuffer:Le,drawBuffers:Re,useProgram:Ye,setBlending:st,setMaterial:wt,setFlipSided:vt,setCullFace:ct,setLineWidth:L,setPolygonOffset:bt,setScissorTest:Ge,activeTexture:Xe,bindTexture:ue,unbindTexture:tt,compressedTexImage2D:Me,compressedTexImage3D:w,texImage2D:U,texImage3D:ae,pixelStorei:pe,getParameter:de,updateUBOMapping:Ue,uniformBlockBinding:We,texStorage2D:ne,texStorage3D:ce,texSubImage2D:b,texSubImage3D:F,compressedTexSubImage2D:K,compressedTexSubImage3D:J,scissor:Z,viewport:we,reset:Oe}}function Ru(e,t,n,i,r,s,o){const l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),a=new Ze,u=new WeakMap,h=new Set;let d;const f=new WeakMap;let v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,b){return v?new OffscreenCanvas(w,b):si("canvas")}function m(w,b,F){let K=1;const J=Me(w);if((J.width>F||J.height>F)&&(K=F/Math.max(J.width,J.height)),K<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const ne=Math.floor(K*J.width),ce=Math.floor(K*J.height);d===void 0&&(d=g(ne,ce));const U=b?g(ne,ce):d;return U.width=ne,U.height=ce,U.getContext("2d").drawImage(w,0,0,ne,ce),Te("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+ne+"x"+ce+")."),U}else return"data"in w&&Te("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),w;return w}function p(w){return w.generateMipmaps}function y(w){e.generateMipmap(w)}function x(w){return w.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?e.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(w,b,F,K,J,ne=!1){if(w!==null){if(e[w]!==void 0)return e[w];Te("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let ce;K&&(ce=t.get("EXT_texture_norm16"),ce||Te("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let U=b;if(b===e.RED&&(F===e.FLOAT&&(U=e.R32F),F===e.HALF_FLOAT&&(U=e.R16F),F===e.UNSIGNED_BYTE&&(U=e.R8),F===e.UNSIGNED_SHORT&&ce&&(U=ce.R16_EXT),F===e.SHORT&&ce&&(U=ce.R16_SNORM_EXT)),b===e.RED_INTEGER&&(F===e.UNSIGNED_BYTE&&(U=e.R8UI),F===e.UNSIGNED_SHORT&&(U=e.R16UI),F===e.UNSIGNED_INT&&(U=e.R32UI),F===e.BYTE&&(U=e.R8I),F===e.SHORT&&(U=e.R16I),F===e.INT&&(U=e.R32I)),b===e.RG&&(F===e.FLOAT&&(U=e.RG32F),F===e.HALF_FLOAT&&(U=e.RG16F),F===e.UNSIGNED_BYTE&&(U=e.RG8),F===e.UNSIGNED_SHORT&&ce&&(U=ce.RG16_EXT),F===e.SHORT&&ce&&(U=ce.RG16_SNORM_EXT)),b===e.RG_INTEGER&&(F===e.UNSIGNED_BYTE&&(U=e.RG8UI),F===e.UNSIGNED_SHORT&&(U=e.RG16UI),F===e.UNSIGNED_INT&&(U=e.RG32UI),F===e.BYTE&&(U=e.RG8I),F===e.SHORT&&(U=e.RG16I),F===e.INT&&(U=e.RG32I)),b===e.RGB_INTEGER&&(F===e.UNSIGNED_BYTE&&(U=e.RGB8UI),F===e.UNSIGNED_SHORT&&(U=e.RGB16UI),F===e.UNSIGNED_INT&&(U=e.RGB32UI),F===e.BYTE&&(U=e.RGB8I),F===e.SHORT&&(U=e.RGB16I),F===e.INT&&(U=e.RGB32I)),b===e.RGBA_INTEGER&&(F===e.UNSIGNED_BYTE&&(U=e.RGBA8UI),F===e.UNSIGNED_SHORT&&(U=e.RGBA16UI),F===e.UNSIGNED_INT&&(U=e.RGBA32UI),F===e.BYTE&&(U=e.RGBA8I),F===e.SHORT&&(U=e.RGBA16I),F===e.INT&&(U=e.RGBA32I)),b===e.RGB&&(F===e.UNSIGNED_SHORT&&ce&&(U=ce.RGB16_EXT),F===e.SHORT&&ce&&(U=ce.RGB16_SNORM_EXT),F===e.UNSIGNED_INT_5_9_9_9_REV&&(U=e.RGB9_E5),F===e.UNSIGNED_INT_10F_11F_11F_REV&&(U=e.R11F_G11F_B10F)),b===e.RGBA){const ae=ne?wi:He.getTransfer(J);F===e.FLOAT&&(U=e.RGBA32F),F===e.HALF_FLOAT&&(U=e.RGBA16F),F===e.UNSIGNED_BYTE&&(U=ae==="srgb"?e.SRGB8_ALPHA8:e.RGBA8),F===e.UNSIGNED_SHORT&&ce&&(U=ce.RGBA16_EXT),F===e.SHORT&&ce&&(U=ce.RGBA16_SNORM_EXT),F===e.UNSIGNED_SHORT_4_4_4_4&&(U=e.RGBA4),F===e.UNSIGNED_SHORT_5_5_5_1&&(U=e.RGB5_A1)}return(U===e.R16F||U===e.R32F||U===e.RG16F||U===e.RG32F||U===e.RGBA16F||U===e.RGBA32F)&&t.get("EXT_color_buffer_float"),U}function C(w,b){let F;return w?b===null||b===1014||b===1020?F=e.DEPTH24_STENCIL8:b===1015?F=e.DEPTH32F_STENCIL8:b===1012&&(F=e.DEPTH24_STENCIL8,Te("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===1014||b===1020?F=e.DEPTH_COMPONENT24:b===1015?F=e.DEPTH_COMPONENT32F:b===1012&&(F=e.DEPTH_COMPONENT16),F}function A(w,b){return p(w)===!0||w.isFramebufferTexture&&w.minFilter!==1003&&w.minFilter!==1006?Math.log2(Math.max(b.width,b.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?b.mipmaps.length:1}function T(w){const b=w.target;b.removeEventListener("dispose",T),M(b),b.isVideoTexture&&u.delete(b),b.isHTMLTexture&&h.delete(b)}function _(w){const b=w.target;b.removeEventListener("dispose",_),R(b)}function M(w){const b=i.get(w);if(b.__webglInit===void 0)return;const F=w.source,K=f.get(F);if(K){const J=K[b.__cacheKey];J.usedTimes--,J.usedTimes===0&&W(w),Object.keys(K).length===0&&f.delete(F)}i.remove(w)}function W(w){const b=i.get(w);e.deleteTexture(b.__webglTexture);const F=w.source,K=f.get(F);delete K[b.__cacheKey],o.memory.textures--}function R(w){const b=i.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),i.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(b.__webglFramebuffer[K]))for(let J=0;J<b.__webglFramebuffer[K].length;J++)e.deleteFramebuffer(b.__webglFramebuffer[K][J]);else e.deleteFramebuffer(b.__webglFramebuffer[K]);b.__webglDepthbuffer&&e.deleteRenderbuffer(b.__webglDepthbuffer[K])}else{if(Array.isArray(b.__webglFramebuffer))for(let K=0;K<b.__webglFramebuffer.length;K++)e.deleteFramebuffer(b.__webglFramebuffer[K]);else e.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&e.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&e.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let K=0;K<b.__webglColorRenderbuffer.length;K++)b.__webglColorRenderbuffer[K]&&e.deleteRenderbuffer(b.__webglColorRenderbuffer[K]);b.__webglDepthRenderbuffer&&e.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const F=w.textures;for(let K=0,J=F.length;K<J;K++){const ne=i.get(F[K]);ne.__webglTexture&&(e.deleteTexture(ne.__webglTexture),o.memory.textures--),i.remove(F[K])}i.remove(w)}let z=0;function $(){z=0}function H(){return z}function k(w){z=w}function D(){const w=z;return w>=r.maxTextures&&Te("WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+r.maxTextures),z+=1,w}function P(w){const b=[];return b.push(w.wrapS),b.push(w.wrapT),b.push(w.wrapR||0),b.push(w.magFilter),b.push(w.minFilter),b.push(w.anisotropy),b.push(w.internalFormat),b.push(w.format),b.push(w.type),b.push(w.generateMipmaps),b.push(w.premultiplyAlpha),b.push(w.flipY),b.push(w.unpackAlignment),b.push(w.colorSpace),b.join()}function X(w,b){const F=i.get(w);if(w.isVideoTexture&&ue(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&F.__version!==w.version){const K=w.image;if(K===null)Te("WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)Te("WebGLRenderer: Texture marked for update but image is incomplete");else{Ae(F,w,b);return}}else w.isExternalTexture&&(F.__webglTexture=w.sourceTexture?w.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,F.__webglTexture,e.TEXTURE0+b)}function j(w,b){const F=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&F.__version!==w.version){Ae(F,w,b);return}else w.isExternalTexture&&(F.__webglTexture=w.sourceTexture?w.sourceTexture:null);n.bindTexture(e.TEXTURE_2D_ARRAY,F.__webglTexture,e.TEXTURE0+b)}function Q(w,b){const F=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&F.__version!==w.version){Ae(F,w,b);return}n.bindTexture(e.TEXTURE_3D,F.__webglTexture,e.TEXTURE0+b)}function se(w,b){const F=i.get(w);if(w.isCubeDepthTexture!==!0&&w.version>0&&F.__version!==w.version){Le(F,w,b);return}n.bindTexture(e.TEXTURE_CUBE_MAP,F.__webglTexture,e.TEXTURE0+b)}const me={[cr]:e.REPEAT,[Kt]:e.CLAMP_TO_EDGE,[dr]:e.MIRRORED_REPEAT},be={[yt]:e.NEAREST,[so]:e.NEAREST_MIPMAP_NEAREST,[ao]:e.NEAREST_MIPMAP_LINEAR,[Et]:e.LINEAR,[oo]:e.LINEAR_MIPMAP_NEAREST,[ur]:e.LINEAR_MIPMAP_LINEAR},De={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function q(w,b){if(b.type===1015&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===1006||b.magFilter===1007||b.magFilter===1005||b.magFilter===1008||b.minFilter===1006||b.minFilter===1007||b.minFilter===1005||b.minFilter===1008)&&Te("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(w,e.TEXTURE_WRAP_S,me[b.wrapS]),e.texParameteri(w,e.TEXTURE_WRAP_T,me[b.wrapT]),(w===e.TEXTURE_3D||w===e.TEXTURE_2D_ARRAY)&&e.texParameteri(w,e.TEXTURE_WRAP_R,me[b.wrapR]),e.texParameteri(w,e.TEXTURE_MAG_FILTER,be[b.magFilter]),e.texParameteri(w,e.TEXTURE_MIN_FILTER,be[b.minFilter]),b.compareFunction&&(e.texParameteri(w,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(w,e.TEXTURE_COMPARE_FUNC,De[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===1003||b.minFilter!==1005&&b.minFilter!==1008||b.type===1015&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const F=t.get("EXT_texture_filter_anisotropic");e.texParameterf(w,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function ie(w,b){let F=!1;w.__webglInit===void 0&&(w.__webglInit=!0,b.addEventListener("dispose",T));const K=b.source;let J=f.get(K);J===void 0&&(J={},f.set(K,J));const ne=P(b);if(ne!==w.__cacheKey){J[ne]===void 0&&(J[ne]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,F=!0),J[ne].usedTimes++;const ce=J[w.__cacheKey];ce!==void 0&&(J[w.__cacheKey].usedTimes--,ce.usedTimes===0&&W(b)),w.__cacheKey=ne,w.__webglTexture=J[ne].texture}return F}function ye(w,b,F){return Math.floor(Math.floor(w/F)/b)}function he(w,b,F,K){const ne=w.updateRanges;if(ne.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,b.width,b.height,F,K,b.data);else{ne.sort((pe,Z)=>pe.start-Z.start);let ce=0;for(let pe=1;pe<ne.length;pe++){const Z=ne[ce],we=ne[pe],Ue=Z.start+Z.count,We=ye(we.start,b.width,4),Oe=ye(Z.start,b.width,4);we.start<=Ue+1&&We===Oe&&ye(we.start+we.count-1,b.width,4)===We?Z.count=Math.max(Z.count,we.start+we.count-Z.start):(++ce,ne[ce]=we)}ne.length=ce+1;const U=n.getParameter(e.UNPACK_ROW_LENGTH),ae=n.getParameter(e.UNPACK_SKIP_PIXELS),de=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,b.width);for(let pe=0,Z=ne.length;pe<Z;pe++){const we=ne[pe],Ue=Math.floor(we.start/4),We=Math.ceil(we.count/4),Oe=Ue%b.width,I=Math.floor(Ue/b.width),Y=We,te=1;n.pixelStorei(e.UNPACK_SKIP_PIXELS,Oe),n.pixelStorei(e.UNPACK_SKIP_ROWS,I),n.texSubImage2D(e.TEXTURE_2D,0,Oe,I,Y,te,F,K,b.data)}w.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,U),n.pixelStorei(e.UNPACK_SKIP_PIXELS,ae),n.pixelStorei(e.UNPACK_SKIP_ROWS,de)}}function Ae(w,b,F){let K=e.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(K=e.TEXTURE_2D_ARRAY),b.isData3DTexture&&(K=e.TEXTURE_3D);const J=ie(w,b),ne=b.source;n.bindTexture(K,w.__webglTexture,e.TEXTURE0+F);const ce=i.get(ne);if(ne.version!==ce.__version||J===!0){if(n.activeTexture(e.TEXTURE0+F),!(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)){const Y=He.getPrimaries(He.workingColorSpace),te=b.colorSpace===""?null:He.getPrimaries(b.colorSpace),oe=b.colorSpace===""||Y===te?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe)}n.pixelStorei(e.UNPACK_ALIGNMENT,b.unpackAlignment);let U=m(b.image,!1,r.maxTextureSize);U=tt(b,U);const ae=s.convert(b.format,b.colorSpace),de=s.convert(b.type);let pe=S(b.internalFormat,ae,de,b.normalized,b.colorSpace,b.isVideoTexture);q(K,b);let Z;const we=b.mipmaps,Ue=b.isVideoTexture!==!0,We=ce.__version===void 0||J===!0,Oe=ne.dataReady,I=A(b,U);if(b.isDepthTexture)pe=C(b.format===ys,b.type),We&&(Ue?n.texStorage2D(e.TEXTURE_2D,1,pe,U.width,U.height):n.texImage2D(e.TEXTURE_2D,0,pe,U.width,U.height,0,ae,de,null));else if(b.isDataTexture)if(we.length>0){Ue&&We&&n.texStorage2D(e.TEXTURE_2D,I,pe,we[0].width,we[0].height);for(let Y=0,te=we.length;Y<te;Y++)Z=we[Y],Ue?Oe&&n.texSubImage2D(e.TEXTURE_2D,Y,0,0,Z.width,Z.height,ae,de,Z.data):n.texImage2D(e.TEXTURE_2D,Y,pe,Z.width,Z.height,0,ae,de,Z.data);b.generateMipmaps=!1}else Ue?(We&&n.texStorage2D(e.TEXTURE_2D,I,pe,U.width,U.height),Oe&&he(b,U,ae,de)):n.texImage2D(e.TEXTURE_2D,0,pe,U.width,U.height,0,ae,de,U.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Ue&&We&&n.texStorage3D(e.TEXTURE_2D_ARRAY,I,pe,we[0].width,we[0].height,U.depth);for(let Y=0,te=we.length;Y<te;Y++)if(Z=we[Y],b.format!==1023)if(ae!==null)if(Ue){if(Oe)if(b.layerUpdates.size>0){const oe=la(Z.width,Z.height,b.format,b.type);for(const xe of b.layerUpdates){const ee=Z.data.subarray(xe*oe/Z.data.BYTES_PER_ELEMENT,(xe+1)*oe/Z.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Y,0,0,xe,Z.width,Z.height,1,ae,ee)}b.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Y,0,0,0,Z.width,Z.height,U.depth,ae,Z.data)}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,Y,pe,Z.width,Z.height,U.depth,0,Z.data,0,0);else Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ue?Oe&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,Y,0,0,0,Z.width,Z.height,U.depth,ae,de,Z.data):n.texImage3D(e.TEXTURE_2D_ARRAY,Y,pe,Z.width,Z.height,U.depth,0,ae,de,Z.data)}else{Ue&&We&&n.texStorage2D(e.TEXTURE_2D,I,pe,we[0].width,we[0].height);for(let Y=0,te=we.length;Y<te;Y++)Z=we[Y],b.format!==1023?ae!==null?Ue?Oe&&n.compressedTexSubImage2D(e.TEXTURE_2D,Y,0,0,Z.width,Z.height,ae,Z.data):n.compressedTexImage2D(e.TEXTURE_2D,Y,pe,Z.width,Z.height,0,Z.data):Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ue?Oe&&n.texSubImage2D(e.TEXTURE_2D,Y,0,0,Z.width,Z.height,ae,de,Z.data):n.texImage2D(e.TEXTURE_2D,Y,pe,Z.width,Z.height,0,ae,de,Z.data)}else if(b.isDataArrayTexture)if(Ue){if(We&&n.texStorage3D(e.TEXTURE_2D_ARRAY,I,pe,U.width,U.height,U.depth),Oe)if(b.layerUpdates.size>0){const Y=la(U.width,U.height,b.format,b.type);for(const te of b.layerUpdates){const oe=U.data.subarray(te*Y/U.data.BYTES_PER_ELEMENT,(te+1)*Y/U.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,te,U.width,U.height,1,ae,de,oe)}b.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,U.width,U.height,U.depth,ae,de,U.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,pe,U.width,U.height,U.depth,0,ae,de,U.data);else if(b.isData3DTexture)Ue?(We&&n.texStorage3D(e.TEXTURE_3D,I,pe,U.width,U.height,U.depth),Oe&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,U.width,U.height,U.depth,ae,de,U.data)):n.texImage3D(e.TEXTURE_3D,0,pe,U.width,U.height,U.depth,0,ae,de,U.data);else if(b.isFramebufferTexture){if(We)if(Ue)n.texStorage2D(e.TEXTURE_2D,I,pe,U.width,U.height);else{let Y=U.width,te=U.height;for(let oe=0;oe<I;oe++)n.texImage2D(e.TEXTURE_2D,oe,pe,Y,te,0,ae,de,null),Y>>=1,te>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in e){const Y=e.canvas;if(Y.hasAttribute("layoutsubtree")||Y.setAttribute("layoutsubtree","true"),U.parentNode!==Y){Y.appendChild(U),h.add(b),Y.onpaint=Se=>{const Pe=Se.changedElements;for(const Mt of h)Pe.includes(Mt.image)&&(Mt.needsUpdate=!0)},Y.requestPaint();return}const te=0,oe=e.RGBA,xe=e.RGBA,ee=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,te,oe,xe,ee,U),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(we.length>0){if(Ue&&We){const Y=Me(we[0]);n.texStorage2D(e.TEXTURE_2D,I,pe,Y.width,Y.height)}for(let Y=0,te=we.length;Y<te;Y++)Z=we[Y],Ue?Oe&&n.texSubImage2D(e.TEXTURE_2D,Y,0,0,ae,de,Z):n.texImage2D(e.TEXTURE_2D,Y,pe,ae,de,Z);b.generateMipmaps=!1}else if(Ue){if(We){const Y=Me(U);n.texStorage2D(e.TEXTURE_2D,I,pe,Y.width,Y.height)}Oe&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,ae,de,U)}else n.texImage2D(e.TEXTURE_2D,0,pe,ae,de,U);p(b)&&y(K),ce.__version=ne.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function Le(w,b,F){if(b.image.length!==6)return;const K=ie(w,b),J=b.source;n.bindTexture(e.TEXTURE_CUBE_MAP,w.__webglTexture,e.TEXTURE0+F);const ne=i.get(J);if(J.version!==ne.__version||K===!0){n.activeTexture(e.TEXTURE0+F);const ce=He.getPrimaries(He.workingColorSpace),U=b.colorSpace===""?null:He.getPrimaries(b.colorSpace),ae=b.colorSpace===""||ce===U?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae);const de=b.isCompressedTexture||b.image[0].isCompressedTexture,pe=b.image[0]&&b.image[0].isDataTexture,Z=[];for(let ee=0;ee<6;ee++)!de&&!pe?Z[ee]=m(b.image[ee],!0,r.maxCubemapSize):Z[ee]=pe?b.image[ee].image:b.image[ee],Z[ee]=tt(b,Z[ee]);const we=Z[0],Ue=s.convert(b.format,b.colorSpace),We=s.convert(b.type),Oe=S(b.internalFormat,Ue,We,b.normalized,b.colorSpace),I=b.isVideoTexture!==!0,Y=ne.__version===void 0||K===!0,te=J.dataReady;let oe=A(b,we);q(e.TEXTURE_CUBE_MAP,b);let xe;if(de){I&&Y&&n.texStorage2D(e.TEXTURE_CUBE_MAP,oe,Oe,we.width,we.height);for(let ee=0;ee<6;ee++){xe=Z[ee].mipmaps;for(let Se=0;Se<xe.length;Se++){const Pe=xe[Se];b.format!==1023?Ue!==null?I?te&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se,0,0,Pe.width,Pe.height,Ue,Pe.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se,Oe,Pe.width,Pe.height,0,Pe.data):Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?te&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se,0,0,Pe.width,Pe.height,Ue,We,Pe.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se,Oe,Pe.width,Pe.height,0,Ue,We,Pe.data)}}}else{if(xe=b.mipmaps,I&&Y){xe.length>0&&oe++;const ee=Me(Z[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,oe,Oe,ee.width,ee.height)}for(let ee=0;ee<6;ee++)if(pe){I?te&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,Z[ee].width,Z[ee].height,Ue,We,Z[ee].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Oe,Z[ee].width,Z[ee].height,0,Ue,We,Z[ee].data);for(let Se=0;Se<xe.length;Se++){const Pe=xe[Se].image[ee].image;I?te&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se+1,0,0,Pe.width,Pe.height,Ue,We,Pe.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se+1,Oe,Pe.width,Pe.height,0,Ue,We,Pe.data)}}else{I?te&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,Ue,We,Z[ee]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Oe,Ue,We,Z[ee]);for(let Se=0;Se<xe.length;Se++){const Pe=xe[Se];I?te&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se+1,0,0,Ue,We,Pe.image[ee]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,Se+1,Oe,Ue,We,Pe.image[ee])}}}p(b)&&y(e.TEXTURE_CUBE_MAP),ne.__version=J.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function Re(w,b,F,K,J,ne){const ce=s.convert(F.format,F.colorSpace),U=s.convert(F.type),ae=S(F.internalFormat,ce,U,F.normalized,F.colorSpace),de=i.get(b),pe=i.get(F);if(pe.__renderTarget=b,!de.__hasExternalTextures){const Z=Math.max(1,b.width>>ne),we=Math.max(1,b.height>>ne);J===e.TEXTURE_3D||J===e.TEXTURE_2D_ARRAY?n.texImage3D(J,ne,ae,Z,we,b.depth,0,ce,U,null):n.texImage2D(J,ne,ae,Z,we,0,ce,U,null)}n.bindFramebuffer(e.FRAMEBUFFER,w),Xe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,K,J,pe.__webglTexture,0,Ge(b)):(J===e.TEXTURE_2D||J>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,K,J,pe.__webglTexture,ne),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Ye(w,b,F){if(e.bindRenderbuffer(e.RENDERBUFFER,w),b.depthBuffer){const K=b.depthTexture,J=K&&K.isDepthTexture?K.type:null,ne=C(b.stencilBuffer,J),ce=b.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Xe(b)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ge(b),ne,b.width,b.height):F?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ge(b),ne,b.width,b.height):e.renderbufferStorage(e.RENDERBUFFER,ne,b.width,b.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ce,e.RENDERBUFFER,w)}else{const K=b.textures;for(let J=0;J<K.length;J++){const ne=K[J],ce=s.convert(ne.format,ne.colorSpace),U=s.convert(ne.type),ae=S(ne.internalFormat,ce,U,ne.normalized,ne.colorSpace);Xe(b)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ge(b),ae,b.width,b.height):F?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ge(b),ae,b.width,b.height):e.renderbufferStorage(e.RENDERBUFFER,ae,b.width,b.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ve(w,b,F){const K=b.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,w),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=i.get(b.depthTexture);if(J.__renderTarget=b,(!J.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),K){if(J.__webglInit===void 0&&(J.__webglInit=!0,b.depthTexture.addEventListener("dispose",T)),J.__webglTexture===void 0){J.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,J.__webglTexture),q(e.TEXTURE_CUBE_MAP,b.depthTexture);const de=s.convert(b.depthTexture.format),pe=s.convert(b.depthTexture.type);let Z;b.depthTexture.format===1026?Z=e.DEPTH_COMPONENT24:b.depthTexture.format===1027&&(Z=e.DEPTH24_STENCIL8);for(let we=0;we<6;we++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,Z,b.width,b.height,0,de,pe,null)}}else X(b.depthTexture,0);const ne=J.__webglTexture,ce=Ge(b),U=K?e.TEXTURE_CUBE_MAP_POSITIVE_X+F:e.TEXTURE_2D,ae=b.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(b.depthTexture.format===1026)Xe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ae,U,ne,0,ce):e.framebufferTexture2D(e.FRAMEBUFFER,ae,U,ne,0);else if(b.depthTexture.format===1027)Xe(b)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ae,U,ne,0,ce):e.framebufferTexture2D(e.FRAMEBUFFER,ae,U,ne,0);else throw new Error("Unknown depthTexture format")}function ht(w){const b=i.get(w),F=w.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==w.depthTexture){const K=w.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),K){const J=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,K.removeEventListener("dispose",J)};K.addEventListener("dispose",J),b.__depthDisposeCallback=J}b.__boundDepthTexture=K}if(w.depthTexture&&!b.__autoAllocateDepthBuffer)if(F)for(let K=0;K<6;K++)Ve(b.__webglFramebuffer[K],w,K);else{const K=w.texture.mipmaps;K&&K.length>0?Ve(b.__webglFramebuffer[0],w,0):Ve(b.__webglFramebuffer,w,0)}else if(F){b.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer[K]),b.__webglDepthbuffer[K]===void 0)b.__webglDepthbuffer[K]=e.createRenderbuffer(),Ye(b.__webglDepthbuffer[K],w,!1);else{const J=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ne=b.__webglDepthbuffer[K];e.bindRenderbuffer(e.RENDERBUFFER,ne),e.framebufferRenderbuffer(e.FRAMEBUFFER,J,e.RENDERBUFFER,ne)}}else{const K=w.texture.mipmaps;if(K&&K.length>0?n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=e.createRenderbuffer(),Ye(b.__webglDepthbuffer,w,!1);else{const J=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ne=b.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,ne),e.framebufferRenderbuffer(e.FRAMEBUFFER,J,e.RENDERBUFFER,ne)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function st(w,b,F){const K=i.get(w);b!==void 0&&Re(K.__webglFramebuffer,w,w.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),F!==void 0&&ht(w)}function wt(w){const b=w.texture,F=i.get(w),K=i.get(b);w.addEventListener("dispose",_);const J=w.textures,ne=w.isWebGLCubeRenderTarget===!0,ce=J.length>1;if(ce||(K.__webglTexture===void 0&&(K.__webglTexture=e.createTexture()),K.__version=b.version,o.memory.textures++),ne){F.__webglFramebuffer=[];for(let U=0;U<6;U++)if(b.mipmaps&&b.mipmaps.length>0){F.__webglFramebuffer[U]=[];for(let ae=0;ae<b.mipmaps.length;ae++)F.__webglFramebuffer[U][ae]=e.createFramebuffer()}else F.__webglFramebuffer[U]=e.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){F.__webglFramebuffer=[];for(let U=0;U<b.mipmaps.length;U++)F.__webglFramebuffer[U]=e.createFramebuffer()}else F.__webglFramebuffer=e.createFramebuffer();if(ce)for(let U=0,ae=J.length;U<ae;U++){const de=i.get(J[U]);de.__webglTexture===void 0&&(de.__webglTexture=e.createTexture(),o.memory.textures++)}if(w.samples>0&&Xe(w)===!1){F.__webglMultisampledFramebuffer=e.createFramebuffer(),F.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let U=0;U<J.length;U++){const ae=J[U];F.__webglColorRenderbuffer[U]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,F.__webglColorRenderbuffer[U]);const de=s.convert(ae.format,ae.colorSpace),pe=s.convert(ae.type),Z=S(ae.internalFormat,de,pe,ae.normalized,ae.colorSpace,w.isXRRenderTarget===!0),we=Ge(w);e.renderbufferStorageMultisample(e.RENDERBUFFER,we,Z,w.width,w.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+U,e.RENDERBUFFER,F.__webglColorRenderbuffer[U])}e.bindRenderbuffer(e.RENDERBUFFER,null),w.depthBuffer&&(F.__webglDepthRenderbuffer=e.createRenderbuffer(),Ye(F.__webglDepthRenderbuffer,w,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(ne){n.bindTexture(e.TEXTURE_CUBE_MAP,K.__webglTexture),q(e.TEXTURE_CUBE_MAP,b);for(let U=0;U<6;U++)if(b.mipmaps&&b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)Re(F.__webglFramebuffer[U][ae],w,b,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+U,ae);else Re(F.__webglFramebuffer[U],w,b,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+U,0);p(b)&&y(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(ce){for(let U=0,ae=J.length;U<ae;U++){const de=J[U],pe=i.get(de);let Z=e.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(Z=w.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(Z,pe.__webglTexture),q(Z,de),Re(F.__webglFramebuffer,w,de,e.COLOR_ATTACHMENT0+U,Z,0),p(de)&&y(Z)}n.unbindTexture()}else{let U=e.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(U=w.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(U,K.__webglTexture),q(U,b),b.mipmaps&&b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)Re(F.__webglFramebuffer[ae],w,b,e.COLOR_ATTACHMENT0,U,ae);else Re(F.__webglFramebuffer,w,b,e.COLOR_ATTACHMENT0,U,0);p(b)&&y(U),n.unbindTexture()}w.depthBuffer&&ht(w)}function vt(w){const b=w.textures;for(let F=0,K=b.length;F<K;F++){const J=b[F];if(p(J)){const ne=x(w),ce=i.get(J).__webglTexture;n.bindTexture(ne,ce),y(ne),n.unbindTexture()}}}const ct=[],L=[];function bt(w){if(w.samples>0){if(Xe(w)===!1){const b=w.textures,F=w.width,K=w.height;let J=e.COLOR_BUFFER_BIT;const ne=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ce=i.get(w),U=b.length>1;if(U)for(let de=0;de<b.length;de++)n.bindFramebuffer(e.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+de,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,ce.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+de,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer);const ae=w.texture.mipmaps;ae&&ae.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let de=0;de<b.length;de++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(J|=e.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(J|=e.STENCIL_BUFFER_BIT)),U){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ce.__webglColorRenderbuffer[de]);const pe=i.get(b[de]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,pe,0)}e.blitFramebuffer(0,0,F,K,0,0,F,K,J,e.NEAREST),c===!0&&(ct.length=0,L.length=0,ct.push(e.COLOR_ATTACHMENT0+de),w.depthBuffer&&w.resolveDepthBuffer===!1&&(ct.push(ne),L.push(ne),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,L)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ct))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),U)for(let de=0;de<b.length;de++){n.bindFramebuffer(e.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+de,e.RENDERBUFFER,ce.__webglColorRenderbuffer[de]);const pe=i.get(b[de]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,ce.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+de,e.TEXTURE_2D,pe,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){const b=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[b])}}}function Ge(w){return Math.min(r.maxSamples,w.samples)}function Xe(w){const b=i.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function ue(w){const b=o.render.frame;u.get(w)!==b&&(u.set(w,b),w.update())}function tt(w,b){const F=w.colorSpace,K=w.format,J=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||F!=="srgb-linear"&&F!==""&&(He.getTransfer(F)==="srgb"?(K!==1023||J!==1009)&&Te("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ce("WebGLTextures: Unsupported texture color space:",F)),b}function Me(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(a.width=w.naturalWidth||w.width,a.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(a.width=w.displayWidth,a.height=w.displayHeight):(a.width=w.width,a.height=w.height),a}this.allocateTextureUnit=D,this.resetTextureUnits=$,this.getTextureUnits=H,this.setTextureUnits=k,this.setTexture2D=X,this.setTexture2DArray=j,this.setTexture3D=Q,this.setTextureCube=se,this.rebindTextures=st,this.setupRenderTarget=wt,this.updateRenderTargetMipmap=vt,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=ht,this.setupFrameBufferTexture=Re,this.useMultisampledRTT=Xe,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Pu(e,t){function n(i,r=""){let s;const o=He.getTransfer(r);if(i===1009)return e.UNSIGNED_BYTE;if(i===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(i===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(i===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===1010)return e.BYTE;if(i===1011)return e.SHORT;if(i===1012)return e.UNSIGNED_SHORT;if(i===1013)return e.INT;if(i===1014)return e.UNSIGNED_INT;if(i===1015)return e.FLOAT;if(i===1016)return e.HALF_FLOAT;if(i===1021)return e.ALPHA;if(i===1022)return e.RGB;if(i===1023)return e.RGBA;if(i===1026)return e.DEPTH_COMPONENT;if(i===1027)return e.DEPTH_STENCIL;if(i===1028)return e.RED;if(i===1029)return e.RED_INTEGER;if(i===1030)return e.RG;if(i===1031)return e.RG_INTEGER;if(i===1033)return e.RGBA_INTEGER;if(i===33776||i===33777||i===33778||i===33779)if(o==="srgb")if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===33776)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===33777)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===33778)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===33779)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===33776)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===33777)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===33778)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===33779)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===35840||i===35841||i===35842||i===35843)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===35840)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===35841)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===35842)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===35843)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===36196||i===37492||i===37496||i===37488||i===37489||i===37490||i===37491)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===36196||i===37492)return o==="srgb"?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===37496)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===37488)return s.COMPRESSED_R11_EAC;if(i===37489)return s.COMPRESSED_SIGNED_R11_EAC;if(i===37490)return s.COMPRESSED_RG11_EAC;if(i===37491)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===37808||i===37809||i===37810||i===37811||i===37812||i===37813||i===37814||i===37815||i===37816||i===37817||i===37818||i===37819||i===37820||i===37821)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===37808)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===37809)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===37810)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===37811)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===37812)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===37813)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===37814)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===37815)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===37816)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===37817)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===37818)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===37819)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===37820)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===37821)return o==="srgb"?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===36492||i===36494||i===36495)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===36492)return o==="srgb"?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===36494)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===36495)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===36283||i===36284||i===36285||i===36286)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===36283)return s.COMPRESSED_RED_RGTC1_EXT;if(i===36284)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===36285)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===36286)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===1020?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:n}}var Iu=`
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

}`,Du=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Js(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Gt({vertexShader:Iu,fragmentShader:Lu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ht(new Qs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Uu=class extends xn{constructor(e,t){super();const n=this;let i=null,r=1,s=null,o="local-floor",l=1,c=null,a=null,u=null,h=null,d=null,f=null;const v=typeof XRWebGLBinding<"u",g=new Du,m={},p=t.getContextAttributes();let y=null,x=null;const S=[],C=[],A=new Ze;let T=null;const _=new It;_.viewport=new ot;const M=new It;M.viewport=new ot;const W=[_,M],R=new pc;let z=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ie=S[q];return ie===void 0&&(ie=new Er,S[q]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(q){let ie=S[q];return ie===void 0&&(ie=new Er,S[q]=ie),ie.getGripSpace()},this.getHand=function(q){let ie=S[q];return ie===void 0&&(ie=new Er,S[q]=ie),ie.getHandSpace()};function H(q){const ie=C.indexOf(q.inputSource);if(ie===-1)return;const ye=S[ie];ye!==void 0&&(ye.update(q.inputSource,q.frame,c||s),ye.dispatchEvent({type:q.type,data:q.inputSource}))}function k(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",k),i.removeEventListener("inputsourceschange",D);for(let q=0;q<S.length;q++){const ie=C[q];ie!==null&&(C[q]=null,S[q].disconnect(ie))}z=null,$=null,g.reset();for(const q in m)delete m[q];e.setRenderTarget(y),d=null,h=null,u=null,i=null,x=null,De.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Te("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&Te("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||s},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(y=e.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",k),i.addEventListener("inputsourceschange",D),p.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(A),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let ie=null,ye=null,he=null;p.depth&&(he=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ie=p.stencil?ys:ri,ye=p.stencil?_s:_n);const Ae={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};u=this.getBinding(),h=u.createProjectionLayer(Ae),i.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),x=new zt(h.textureWidth,h.textureHeight,{format:ii,type:vn,depthTexture:new Wn(h.textureWidth,h.textureHeight,ye,void 0,void 0,void 0,void 0,void 0,void 0,ie),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const ie={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,ie),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),x=new zt(d.framebufferWidth,d.framebufferHeight,{format:ii,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,s=await i.requestReferenceSpace(o),De.setContext(i),De.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function D(q){for(let ie=0;ie<q.removed.length;ie++){const ye=q.removed[ie],he=C.indexOf(ye);he>=0&&(C[he]=null,S[he].disconnect(ye))}for(let ie=0;ie<q.added.length;ie++){const ye=q.added[ie];let he=C.indexOf(ye);if(he===-1){for(let Le=0;Le<S.length;Le++)if(Le>=C.length){C.push(ye),he=Le;break}else if(C[Le]===null){C[Le]=ye,he=Le;break}if(he===-1)break}const Ae=S[he];Ae&&Ae.connect(ye)}}const P=new V,X=new V;function j(q,ie,ye){P.setFromMatrixPosition(ie.matrixWorld),X.setFromMatrixPosition(ye.matrixWorld);const he=P.distanceTo(X),Ae=ie.projectionMatrix.elements,Le=ye.projectionMatrix.elements,Re=Ae[14]/(Ae[10]-1),Ye=Ae[14]/(Ae[10]+1),Ve=(Ae[9]+1)/Ae[5],ht=(Ae[9]-1)/Ae[5],st=(Ae[8]-1)/Ae[0],wt=(Le[8]+1)/Le[0],vt=Re*st,ct=Re*wt,L=he/(-st+wt),bt=L*-st;if(ie.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(bt),q.translateZ(L),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Ae[10]===-1)q.projectionMatrix.copy(ie.projectionMatrix),q.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{const Ge=Re+L,Xe=Ye+L,ue=vt-bt,tt=ct+(he-bt),Me=Ve*Ye/Xe*Ge,w=ht*Ye/Xe*Ge;q.projectionMatrix.makePerspective(ue,tt,Me,w,Ge,Xe),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function Q(q,ie){ie===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ie.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let ie=q.near,ye=q.far;g.texture!==null&&(g.depthNear>0&&(ie=g.depthNear),g.depthFar>0&&(ye=g.depthFar)),R.near=M.near=_.near=ie,R.far=M.far=_.far=ye,(z!==R.near||$!==R.far)&&(i.updateRenderState({depthNear:R.near,depthFar:R.far}),z=R.near,$=R.far),R.layers.mask=q.layers.mask|6,_.layers.mask=R.layers.mask&-5,M.layers.mask=R.layers.mask&-3;const he=q.parent,Ae=R.cameras;Q(R,he);for(let Le=0;Le<Ae.length;Le++)Q(Ae[Le],he);Ae.length===2?j(R,_,M):R.projectionMatrix.copy(_.projectionMatrix),se(q,R,he)};function se(q,ie,ye){ye===null?q.matrix.copy(ie.matrixWorld):(q.matrix.copy(ye.matrixWorld),q.matrix.invert(),q.matrix.multiply(ie.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ie.projectionMatrix),q.projectionMatrixInverse.copy(ie.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=oi*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(q){l=q,h!==null&&(h.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(R)},this.getCameraTexture=function(q){return m[q]};let me=null;function be(q,ie){if(a=ie.getViewerPose(c||s),f=ie,a!==null){const ye=a.views;d!==null&&(e.setRenderTargetFramebuffer(x,d.framebuffer),e.setRenderTarget(x));let he=!1;ye.length!==R.cameras.length&&(R.cameras.length=0,he=!0);for(let Le=0;Le<ye.length;Le++){const Re=ye[Le];let Ye=null;if(d!==null)Ye=d.getViewport(Re);else{const ht=u.getViewSubImage(h,Re);Ye=ht.viewport,Le===0&&(e.setRenderTargetTextures(x,ht.colorTexture,ht.depthStencilTexture),e.setRenderTarget(x))}let Ve=W[Le];Ve===void 0&&(Ve=new It,Ve.layers.enable(Le),Ve.viewport=new ot,W[Le]=Ve),Ve.matrix.fromArray(Re.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(Re.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(Ye.x,Ye.y,Ye.width,Ye.height),Le===0&&(R.matrix.copy(Ve.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),he===!0&&R.cameras.push(Ve)}const Ae=i.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){u=n.getBinding();const Le=u.getDepthInformation(ye[0]);Le&&Le.isValid&&Le.texture&&g.init(Le,i.renderState)}if(Ae&&Ae.includes("camera-access")&&v){e.state.unbindTexture(),u=n.getBinding();for(let Le=0;Le<ye.length;Le++){const Re=ye[Le].camera;if(Re){let Ye=m[Re];Ye||(Ye=new Js,m[Re]=Ye);const Ve=u.getCameraImage(Re);Ye.sourceTexture=Ve}}}}for(let ye=0;ye<S.length;ye++){const he=C[ye],Ae=S[ye];he!==null&&Ae!==void 0&&Ae.update(he,ie,c||s)}me&&me(q,ie),ie.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ie}),f=null}const De=new ca;De.setAnimationLoop(be),this.setAnimationLoop=function(q){me=q},this.dispose=function(){}}},Nu=new ft,ka=new Ne;ka.set(-1,0,0,0,1,0,0,0,1);function Fu(e,t){function n(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,ta(e)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,y,x,S){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?s(m,p):p.isMeshLambertMaterial?(s(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(s(m,p),h(m,p)):p.isMeshPhongMaterial?(s(m,p),u(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,S)):p.isMeshMatcapMaterial?(s(m,p),v(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),g(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&l(m,p)):p.isPointsMaterial?c(m,p,y,x):p.isSpriteMaterial?a(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,n(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,n(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===1&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,n(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===1&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,n(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,n(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,n(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=t.get(p),x=y.envMap,S=y.envMapRotation;x&&(m.envMap.value=x,m.envMapRotation.value.setFromMatrix4(Nu.makeRotationFromEuler(S)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(ka),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,n(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,n(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,n(p.map,m.mapTransform))}function l(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,y,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=x*.5,p.map&&(m.map.value=p.map,n(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,n(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,n(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,n(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,n(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,n(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,n(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,n(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,n(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===1&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,n(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,n(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,n(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,n(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,n(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,n(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,n(p.specularIntensityMap,m.specularIntensityMapTransform))}function v(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){const y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Ou(e,t,n,i){let r={},s={},o=[];const l=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,x){const S=x.program;i.uniformBlockBinding(y,S)}function a(y,x){let S=r[y.id];S===void 0&&(v(y),S=u(y),r[y.id]=S,y.addEventListener("dispose",m));const C=x.program;i.updateUBOMapping(y,C);const A=t.render.frame;s[y.id]!==A&&(d(y),s[y.id]=A)}function u(y){const x=h();y.__bindingPointIndex=x;const S=e.createBuffer(),C=y.__size,A=y.usage;return e.bindBuffer(e.UNIFORM_BUFFER,S),e.bufferData(e.UNIFORM_BUFFER,C,A),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,x,S),S}function h(){for(let y=0;y<l;y++)if(o.indexOf(y)===-1)return o.push(y),y;return Ce("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const x=r[y.id],S=y.uniforms,C=y.__cache;e.bindBuffer(e.UNIFORM_BUFFER,x);for(let A=0,T=S.length;A<T;A++){const _=Array.isArray(S[A])?S[A]:[S[A]];for(let M=0,W=_.length;M<W;M++){const R=_[M];if(f(R,A,M,C)===!0){const z=R.__offset,$=Array.isArray(R.value)?R.value:[R.value];let H=0;for(let k=0;k<$.length;k++){const D=$[k],P=g(D);typeof D=="number"||typeof D=="boolean"?(R.__data[0]=D,e.bufferSubData(e.UNIFORM_BUFFER,z+H,R.__data)):D.isMatrix3?(R.__data[0]=D.elements[0],R.__data[1]=D.elements[1],R.__data[2]=D.elements[2],R.__data[3]=0,R.__data[4]=D.elements[3],R.__data[5]=D.elements[4],R.__data[6]=D.elements[5],R.__data[7]=0,R.__data[8]=D.elements[6],R.__data[9]=D.elements[7],R.__data[10]=D.elements[8],R.__data[11]=0):ArrayBuffer.isView(D)?R.__data.set(new D.constructor(D.buffer,D.byteOffset,R.__data.length)):(D.toArray(R.__data,H),H+=P.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,z,R.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function f(y,x,S,C){const A=y.value,T=x+"_"+S;if(C[T]===void 0)return typeof A=="number"||typeof A=="boolean"?C[T]=A:ArrayBuffer.isView(A)?C[T]=A.slice():C[T]=A.clone(),!0;{const _=C[T];if(typeof A=="number"||typeof A=="boolean"){if(_!==A)return C[T]=A,!0}else{if(ArrayBuffer.isView(A))return!0;if(_.equals(A)===!1)return _.copy(A),!0}}return!1}function v(y){const x=y.uniforms;let S=0;const C=16;for(let T=0,_=x.length;T<_;T++){const M=Array.isArray(x[T])?x[T]:[x[T]];for(let W=0,R=M.length;W<R;W++){const z=M[W],$=Array.isArray(z.value)?z.value:[z.value];for(let H=0,k=$.length;H<k;H++){const D=$[H],P=g(D),X=S%C,j=X%P.boundary,Q=X+j;S+=j,Q!==0&&C-Q<P.storage&&(S+=C-Q),z.__data=new Float32Array(P.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=S,S+=P.storage}}}const A=S%C;return A>0&&(S+=C-A),y.__size=S,y.__cache={},this}function g(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?Te("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(x.boundary=16,x.storage=y.byteLength):Te("WebGLRenderer: Unsupported uniform value type.",y),x}function m(y){const x=y.target;x.removeEventListener("dispose",m);const S=o.indexOf(x.__bindingPointIndex);o.splice(S,1),e.deleteBuffer(r[x.id]),delete r[x.id],delete s[x.id]}function p(){for(const y in r)e.deleteBuffer(r[y]);o=[],r={},s={}}return{bind:c,update:a,dispose:p}}var Bu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),qt=null;function ku(){return qt===null&&(qt=new Hl(Bu,16,16,Ti,yn),qt.name="DFG_LUT",qt.minFilter=Et,qt.magFilter=Et,qt.wrapS=Kt,qt.wrapT=Kt,qt.generateMipmaps=!1,qt.needsUpdate=!0),qt}var zu=class{constructor(e={}){const{canvas:t=il(),context:n=null,depth:i=!0,stencil:r=!1,alpha:s=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:a="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:h=!1,outputBufferType:d=vn}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=s;const v=d,g=new Set([bs,Ss,xs]),m=new Set([vn,_n,ms,_s,gs,vs]),p=new Uint32Array(4),y=new Int32Array(4),x=new V;let S=null,C=null;const A=[],T=[];let _=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const M=this;let W=!1,R=null;this._outputColorSpace=Ut;let z=0,$=0,H=null,k=-1,D=null;const P=new ot,X=new ot;let j=null;const Q=new je(0);let se=0,me=t.width,be=t.height,De=1,q=null,ie=null;const ye=new ot(0,0,me,be),he=new ot(0,0,me,be);let Ae=!1;const Le=new Ks;let Re=!1,Ye=!1;const Ve=new ft,ht=new V,st=new ot,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let vt=!1;function ct(){return H===null?De:1}let L=n;function bt(E,N){return t.getContext(E,N)}try{const E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:a,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r184"),t.addEventListener("webglcontextlost",xe,!1),t.addEventListener("webglcontextrestored",ee,!1),t.addEventListener("webglcontextcreationerror",Se,!1),L===null){const N="webgl2";if(L=bt(N,E),L===null)throw bt(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw Ce("WebGLRenderer: "+E.message),E}let Ge,Xe,ue,tt,Me,w,b,F,K,J,ne,ce,U,ae,de,pe,Z,we,Ue,We,Oe,I,Y;function te(){Ge=new kc(L),Ge.init(),Oe=new Pu(L,Ge),Xe=new Ic(L,Ge,e,Oe),ue=new Cu(L,Ge),Xe.reversedDepthBuffer&&h&&ue.buffers.depth.setReversed(!0),tt=new Hc(L),Me=new pu,w=new Ru(L,Ge,ue,Me,Xe,Oe,tt),b=new Bc(M),F=new Ac(L),I=new Rc(L,F),K=new zc(L,F,tt,I),J=new Wc(L,K,F,I,tt),we=new Gc(L,Xe,w),de=new Lc(Me),ne=new fu(M,b,Ge,Xe,I,de),ce=new Fu(M,Me),U=new gu,ae=new bu(Ge),Z=new Cc(M,b,ue,J,f,l),pe=new wu(M,J,Xe),Y=new Ou(L,tt,Xe,ue),Ue=new Pc(L,Ge,tt),We=new Vc(L,Ge,tt),tt.programs=ne.programs,M.capabilities=Xe,M.extensions=Ge,M.properties=Me,M.renderLists=U,M.shadowMap=pe,M.state=ue,M.info=tt}te(),v!==1009&&(_=new $c(v,t.width,t.height,i,r));const oe=new Uu(M,L);this.xr=oe,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const E=Ge.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=Ge.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return De},this.setPixelRatio=function(E){E!==void 0&&(De=E,this.setSize(me,be,!1))},this.getSize=function(E){return E.set(me,be)},this.setSize=function(E,N,G=!0){if(oe.isPresenting){Te("WebGLRenderer: Can't change size while VR device is presenting.");return}me=E,be=N,t.width=Math.floor(E*De),t.height=Math.floor(N*De),G===!0&&(t.style.width=E+"px",t.style.height=N+"px"),_!==null&&_.setSize(t.width,t.height),this.setViewport(0,0,E,N)},this.getDrawingBufferSize=function(E){return E.set(me*De,be*De).floor()},this.setDrawingBufferSize=function(E,N,G){me=E,be=N,De=G,t.width=Math.floor(E*G),t.height=Math.floor(N*G),this.setViewport(0,0,E,N)},this.setEffects=function(E){if(v===1009){Ce("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let N=0;N<E.length;N++)if(E[N].isOutputPass===!0){Te("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}_.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(ye)},this.setViewport=function(E,N,G,B){E.isVector4?ye.set(E.x,E.y,E.z,E.w):ye.set(E,N,G,B),ue.viewport(P.copy(ye).multiplyScalar(De).round())},this.getScissor=function(E){return E.copy(he)},this.setScissor=function(E,N,G,B){E.isVector4?he.set(E.x,E.y,E.z,E.w):he.set(E,N,G,B),ue.scissor(X.copy(he).multiplyScalar(De).round())},this.getScissorTest=function(){return Ae},this.setScissorTest=function(E){ue.setScissorTest(Ae=E)},this.setOpaqueSort=function(E){q=E},this.setTransparentSort=function(E){ie=E},this.getClearColor=function(E){return E.copy(Z.getClearColor())},this.setClearColor=function(){Z.setClearColor(...arguments)},this.getClearAlpha=function(){return Z.getClearAlpha()},this.setClearAlpha=function(){Z.setClearAlpha(...arguments)},this.clear=function(E=!0,N=!0,G=!0){let B=0;if(E){let O=!1;if(H!==null){const re=H.texture.format;O=g.has(re)}if(O){const re=H.texture.type,fe=m.has(re),ge=Z.getClearColor(),ve=Z.getClearAlpha(),Ie=ge.r,Be=ge.g,ke=ge.b;fe?(p[0]=Ie,p[1]=Be,p[2]=ke,p[3]=ve,L.clearBufferuiv(L.COLOR,0,p)):(y[0]=Ie,y[1]=Be,y[2]=ke,y[3]=ve,L.clearBufferiv(L.COLOR,0,y))}else B|=L.COLOR_BUFFER_BIT}N&&(B|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(B|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&L.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),R=E},this.dispose=function(){t.removeEventListener("webglcontextlost",xe,!1),t.removeEventListener("webglcontextrestored",ee,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),Z.dispose(),U.dispose(),ae.dispose(),Me.dispose(),b.dispose(),J.dispose(),I.dispose(),Y.dispose(),ne.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",za),oe.removeEventListener("sessionend",Va),Cn.stop()};function xe(E){E.preventDefault(),Cs("WebGLRenderer: Context Lost."),W=!0}function ee(){Cs("WebGLRenderer: Context Restored."),W=!1;const E=tt.autoReset,N=pe.enabled,G=pe.autoUpdate,B=pe.needsUpdate,O=pe.type;te(),tt.autoReset=E,pe.enabled=N,pe.autoUpdate=G,pe.needsUpdate=B,pe.type=O}function Se(E){Ce("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Pe(E){const N=E.target;N.removeEventListener("dispose",Pe),Mt(N)}function Mt(E){et(E),Me.remove(E)}function et(E){const N=Me.get(E).programs;N!==void 0&&(N.forEach(function(G){ne.releaseProgram(G)}),E.isShaderMaterial&&ne.releaseShaderCache(E))}this.renderBufferDirect=function(E,N,G,B,O,re){N===null&&(N=wt);const fe=O.isMesh&&O.matrixWorld.determinant()<0,ge=uh(E,N,G,B,O);ue.setMaterial(B,fe);let ve=G.index,Ie=1;if(B.wireframe===!0){if(ve=K.getWireframeAttribute(G),ve===void 0)return;Ie=2}const Be=G.drawRange,ke=G.attributes.position;let Ee=Be.start*Ie,Qe=(Be.start+Be.count)*Ie;re!==null&&(Ee=Math.max(Ee,re.start*Ie),Qe=Math.min(Qe,(re.start+re.count)*Ie)),ve!==null?(Ee=Math.max(Ee,0),Qe=Math.min(Qe,ve.count)):ke!=null&&(Ee=Math.max(Ee,0),Qe=Math.min(Qe,ke.count));const it=Qe-Ee;if(it<0||it===1/0)return;I.setup(O,B,ge,G,ve);let rt,$e=Ue;if(ve!==null&&(rt=F.get(ve),$e=We,$e.setIndex(rt)),O.isMesh)B.wireframe===!0?(ue.setLineWidth(B.wireframeLinewidth*ct()),$e.setMode(L.LINES)):$e.setMode(L.TRIANGLES);else if(O.isLine){let _t=B.linewidth;_t===void 0&&(_t=1),ue.setLineWidth(_t*ct()),O.isLineSegments?$e.setMode(L.LINES):O.isLineLoop?$e.setMode(L.LINE_LOOP):$e.setMode(L.LINE_STRIP)}else O.isPoints?$e.setMode(L.POINTS):O.isSprite&&$e.setMode(L.TRIANGLES);if(O.isBatchedMesh)if(Ge.get("WEBGL_multi_draw"))$e.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const _t=O._multiDrawStarts,_e=O._multiDrawCounts,kt=O._multiDrawCount,qe=ve?F.get(ve).bytesPerElement:1,Dt=Me.get(B).currentProgram.getUniforms();for(let jt=0;jt<kt;jt++)Dt.setValue(L,"_gl_DrawID",jt),$e.render(_t[jt]/qe,_e[jt])}else if(O.isInstancedMesh)$e.renderInstances(Ee,it,O.count);else if(G.isInstancedBufferGeometry){const _t=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,_e=Math.min(G.instanceCount,_t);$e.renderInstances(Ee,it,_e)}else $e.render(Ee,it)};function Yt(E,N,G){E.transparent===!0&&E.side===2&&E.forceSinglePass===!1?(E.side=1,E.needsUpdate=!0,rr(E,N,G),E.side=0,E.needsUpdate=!0,rr(E,N,G),E.side=2):rr(E,N,G)}this.compile=function(E,N,G=null){G===null&&(G=E),C=ae.get(G),C.init(N),T.push(C),G.traverseVisible(function(O){O.isLight&&O.layers.test(N.layers)&&(C.pushLight(O),O.castShadow&&C.pushShadow(O))}),E!==G&&E.traverseVisible(function(O){O.isLight&&O.layers.test(N.layers)&&(C.pushLight(O),O.castShadow&&C.pushShadow(O))}),C.setupLights();const B=new Set;return E.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const re=O.material;if(re)if(Array.isArray(re))for(let fe=0;fe<re.length;fe++){const ge=re[fe];Yt(ge,G,O),B.add(ge)}else Yt(re,G,O),B.add(re)}),C=T.pop(),B},this.compileAsync=function(E,N,G=null){const B=this.compile(E,N,G);return new Promise(O=>{function re(){if(B.forEach(function(fe){Me.get(fe).currentProgram.isReady()&&B.delete(fe)}),B.size===0){O(E);return}setTimeout(re,10)}Ge.get("KHR_parallel_shader_compile")!==null?re():setTimeout(re,10)})};let Bt=null;function ch(E){Bt&&Bt(E)}function za(){Cn.stop()}function Va(){Cn.start()}const Cn=new ca;Cn.setAnimationLoop(ch),typeof self<"u"&&Cn.setContext(self),this.setAnimationLoop=function(E){Bt=E,oe.setAnimationLoop(E),E===null?Cn.stop():Cn.start()},oe.addEventListener("sessionstart",za),oe.addEventListener("sessionend",Va),this.render=function(E,N){if(N!==void 0&&N.isCamera!==!0){Ce("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(W===!0)return;R!==null&&R.renderStart(E,N);const G=oe.enabled===!0&&oe.isPresenting===!0,B=_!==null&&(H===null||G)&&_.begin(M,H);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(_===null||_.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(N),N=oe.getCamera()),E.isScene===!0&&E.onBeforeRender(M,E,N,H),C=ae.get(E,T.length),C.init(N),C.state.textureUnits=w.getTextureUnits(),T.push(C),Ve.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),Le.setFromProjectionMatrix(Ve,Rn,N.reversedDepth),Ye=this.localClippingEnabled,Re=de.init(this.clippingPlanes,Ye),S=U.get(E,A.length),S.init(),A.push(S),oe.enabled===!0&&oe.isPresenting===!0){const re=M.xr.getDepthSensingMesh();re!==null&&rs(re,N,-1/0,M.sortObjects)}rs(E,N,0,M.sortObjects),S.finish(),M.sortObjects===!0&&S.sort(q,ie),vt=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,vt&&Z.addToRenderList(S,E),this.info.render.frame++,Re===!0&&de.beginShadows();const O=C.state.shadowsArray;if(pe.render(O,E,N),Re===!0&&de.endShadows(),this.info.autoReset===!0&&this.info.reset(),(B&&_.hasRenderPass())===!1){const re=S.opaque,fe=S.transmissive;if(C.setupLights(),N.isArrayCamera){const ge=N.cameras;if(fe.length>0)for(let ve=0,Ie=ge.length;ve<Ie;ve++){const Be=ge[ve];Ga(re,fe,E,Be)}vt&&Z.render(E);for(let ve=0,Ie=ge.length;ve<Ie;ve++){const Be=ge[ve];Ha(S,E,Be,Be.viewport)}}else fe.length>0&&Ga(re,fe,E,N),vt&&Z.render(E),Ha(S,E,N)}H!==null&&$===0&&(w.updateMultisampleRenderTarget(H),w.updateRenderTargetMipmap(H)),B&&_.end(M),E.isScene===!0&&E.onAfterRender(M,E,N),I.resetDefaultState(),k=-1,D=null,T.pop(),T.length>0?(C=T[T.length-1],w.setTextureUnits(C.state.textureUnits),Re===!0&&de.setGlobalState(M.clippingPlanes,C.state.camera)):C=null,A.pop(),A.length>0?S=A[A.length-1]:S=null,R!==null&&R.renderEnd()};function rs(E,N,G,B){if(E.visible===!1)return;if(E.layers.test(N.layers)){if(E.isGroup)G=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(N);else if(E.isLightProbeGrid)C.pushLightProbeGrid(E);else if(E.isLight)C.pushLight(E),E.castShadow&&C.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Le.intersectsSprite(E)){B&&st.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ve);const re=J.update(E),fe=E.material;fe.visible&&S.push(E,re,fe,G,st.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Le.intersectsObject(E))){const re=J.update(E),fe=E.material;if(B&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),st.copy(E.boundingSphere.center)):(re.boundingSphere===null&&re.computeBoundingSphere(),st.copy(re.boundingSphere.center)),st.applyMatrix4(E.matrixWorld).applyMatrix4(Ve)),Array.isArray(fe)){const ge=re.groups;for(let ve=0,Ie=ge.length;ve<Ie;ve++){const Be=ge[ve],ke=fe[Be.materialIndex];ke&&ke.visible&&S.push(E,re,ke,G,st.z,Be)}}else fe.visible&&S.push(E,re,fe,G,st.z,null)}}const O=E.children;for(let re=0,fe=O.length;re<fe;re++)rs(O[re],N,G,B)}function Ha(E,N,G,B){const{opaque:O,transmissive:re,transparent:fe}=E;C.setupLightsView(G),Re===!0&&de.setGlobalState(M.clippingPlanes,G),B&&ue.viewport(P.copy(B)),O.length>0&&ir(O,N,G),re.length>0&&ir(re,N,G),fe.length>0&&ir(fe,N,G),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function Ga(E,N,G,B){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[B.id]===void 0){const ke=Ge.has("EXT_color_buffer_half_float")||Ge.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[B.id]=new zt(1,1,{generateMipmaps:!0,type:ke?yn:vn,minFilter:ur,samples:Math.max(4,Xe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:He.workingColorSpace})}const O=C.state.transmissionRenderTarget[B.id],re=B.viewport||P;O.setSize(re.z*M.transmissionResolutionScale,re.w*M.transmissionResolutionScale);const fe=M.getRenderTarget(),ge=M.getActiveCubeFace(),ve=M.getActiveMipmapLevel();M.setRenderTarget(O),M.getClearColor(Q),se=M.getClearAlpha(),se<1&&M.setClearColor(16777215,.5),M.clear(),vt&&Z.render(G);const Ie=M.toneMapping;M.toneMapping=0;const Be=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),C.setupLightsView(B),Re===!0&&de.setGlobalState(M.clippingPlanes,B),ir(E,G,B),w.updateMultisampleRenderTarget(O),w.updateRenderTargetMipmap(O),Ge.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let Ee=0,Qe=N.length;Ee<Qe;Ee++){const{object:it,geometry:rt,material:$e,group:_t}=N[Ee];if($e.side===2&&it.layers.test(B.layers)){const _e=$e.side;$e.side=1,$e.needsUpdate=!0,Wa(it,G,B,rt,$e,_t),$e.side=_e,$e.needsUpdate=!0,ke=!0}}ke===!0&&(w.updateMultisampleRenderTarget(O),w.updateRenderTargetMipmap(O))}M.setRenderTarget(fe,ge,ve),M.setClearColor(Q,se),Be!==void 0&&(B.viewport=Be),M.toneMapping=Ie}function ir(E,N,G){const B=N.isScene===!0?N.overrideMaterial:null;for(let O=0,re=E.length;O<re;O++){const fe=E[O],{object:ge,geometry:ve,group:Ie}=fe;let Be=fe.material;Be.allowOverride===!0&&B!==null&&(Be=B),ge.layers.test(G.layers)&&Wa(ge,N,G,ve,Be,Ie)}}function Wa(E,N,G,B,O,re){E.onBeforeRender(M,N,G,B,O,re),E.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),O.onBeforeRender(M,N,G,B,E,re),O.transparent===!0&&O.side===2&&O.forceSinglePass===!1?(O.side=1,O.needsUpdate=!0,M.renderBufferDirect(G,N,B,O,E,re),O.side=0,O.needsUpdate=!0,M.renderBufferDirect(G,N,B,O,E,re),O.side=2):M.renderBufferDirect(G,N,B,O,E,re),E.onAfterRender(M,N,G,B,O,re)}function rr(E,N,G){N.isScene!==!0&&(N=wt);const B=Me.get(E),O=C.state.lights,re=C.state.shadowsArray,fe=O.state.version,ge=ne.getParameters(E,O.state,re,N,G,C.state.lightProbeGridArray),ve=ne.getProgramCacheKey(ge);let Ie=B.programs;B.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?N.environment:null,B.fog=N.fog;const Be=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;B.envMap=b.get(E.envMap||B.environment,Be),B.envMapRotation=B.environment!==null&&E.envMap===null?N.environmentRotation:E.envMapRotation,Ie===void 0&&(E.addEventListener("dispose",Pe),Ie=new Map,B.programs=Ie);let ke=Ie.get(ve);if(ke!==void 0){if(B.currentProgram===ke&&B.lightsStateVersion===fe)return $a(E,ge),ke}else ge.uniforms=ne.getUniforms(E),R!==null&&E.isNodeMaterial&&R.build(E,G,ge),E.onBeforeCompile(ge,M),ke=ne.acquireProgram(ge,ve),Ie.set(ve,ke),B.uniforms=ge.uniforms;const Ee=B.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ee.clippingPlanes=de.uniform),$a(E,ge),B.needsLights=fh(E),B.lightsStateVersion=fe,B.needsLights&&(Ee.ambientLightColor.value=O.state.ambient,Ee.lightProbe.value=O.state.probe,Ee.directionalLights.value=O.state.directional,Ee.directionalLightShadows.value=O.state.directionalShadow,Ee.spotLights.value=O.state.spot,Ee.spotLightShadows.value=O.state.spotShadow,Ee.rectAreaLights.value=O.state.rectArea,Ee.ltc_1.value=O.state.rectAreaLTC1,Ee.ltc_2.value=O.state.rectAreaLTC2,Ee.pointLights.value=O.state.point,Ee.pointLightShadows.value=O.state.pointShadow,Ee.hemisphereLights.value=O.state.hemi,Ee.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ee.spotLightMatrix.value=O.state.spotLightMatrix,Ee.spotLightMap.value=O.state.spotLightMap,Ee.pointShadowMatrix.value=O.state.pointShadowMatrix),B.lightProbeGrid=C.state.lightProbeGridArray.length>0,B.currentProgram=ke,B.uniformsList=null,ke}function Xa(E){if(E.uniformsList===null){const N=E.currentProgram.getUniforms();E.uniformsList=tr.seqWithValue(N.seq,E.uniforms)}return E.uniformsList}function $a(E,N){const G=Me.get(E);G.outputColorSpace=N.outputColorSpace,G.batching=N.batching,G.batchingColor=N.batchingColor,G.instancing=N.instancing,G.instancingColor=N.instancingColor,G.instancingMorph=N.instancingMorph,G.skinning=N.skinning,G.morphTargets=N.morphTargets,G.morphNormals=N.morphNormals,G.morphColors=N.morphColors,G.morphTargetsCount=N.morphTargetsCount,G.numClippingPlanes=N.numClippingPlanes,G.numIntersection=N.numClipIntersection,G.vertexAlphas=N.vertexAlphas,G.vertexTangents=N.vertexTangents,G.toneMapping=N.toneMapping}function dh(E,N){if(E.length===0)return null;if(E.length===1)return E[0].texture!==null?E[0]:null;x.setFromMatrixPosition(N.matrixWorld);for(let G=0,B=E.length;G<B;G++){const O=E[G];if(O.texture!==null&&O.boundingBox.containsPoint(x))return O}return null}function uh(E,N,G,B,O){N.isScene!==!0&&(N=wt),w.resetTextureUnits();const re=N.fog,fe=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?N.environment:null,ge=H===null?M.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:He.workingColorSpace,ve=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Ie=b.get(B.envMap||fe,ve),Be=B.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,ke=!!G.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Ee=!!G.morphAttributes.position,Qe=!!G.morphAttributes.normal,it=!!G.morphAttributes.color;let rt=0;B.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(rt=M.toneMapping);const $e=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,_t=$e!==void 0?$e.length:0,_e=Me.get(B),kt=C.state.lights;if(Re===!0&&(Ye===!0||E!==D)){const Ke=E===D&&B.id===k;de.setState(B,E,Ke)}let qe=!1;B.version===_e.__version?(_e.needsLights&&_e.lightsStateVersion!==kt.state.version||_e.outputColorSpace!==ge||O.isBatchedMesh&&_e.batching===!1||!O.isBatchedMesh&&_e.batching===!0||O.isBatchedMesh&&_e.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&_e.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&_e.instancing===!1||!O.isInstancedMesh&&_e.instancing===!0||O.isSkinnedMesh&&_e.skinning===!1||!O.isSkinnedMesh&&_e.skinning===!0||O.isInstancedMesh&&_e.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&_e.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&_e.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&_e.instancingMorph===!1&&O.morphTexture!==null||_e.envMap!==Ie||B.fog===!0&&_e.fog!==re||_e.numClippingPlanes!==void 0&&(_e.numClippingPlanes!==de.numPlanes||_e.numIntersection!==de.numIntersection)||_e.vertexAlphas!==Be||_e.vertexTangents!==ke||_e.morphTargets!==Ee||_e.morphNormals!==Qe||_e.morphColors!==it||_e.toneMapping!==rt||_e.morphTargetsCount!==_t||!!_e.lightProbeGrid!=C.state.lightProbeGridArray.length>0)&&(qe=!0):(qe=!0,_e.__version=B.version);let Dt=_e.currentProgram;qe===!0&&(Dt=rr(B,N,O),R&&B.isNodeMaterial&&R.onUpdateProgram(B,Dt,_e));let jt=!1,mn=!1,Qn=!1;const Je=Dt.getUniforms(),at=_e.uniforms;if(ue.useProgram(Dt.program)&&(jt=!0,mn=!0,Qn=!0),B.id!==k&&(k=B.id,mn=!0),_e.needsLights){const Ke=dh(C.state.lightProbeGridArray,O);_e.lightProbeGrid!==Ke&&(_e.lightProbeGrid=Ke,mn=!0)}if(jt||D!==E){ue.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Je.setValue(L,"projectionMatrix",E.projectionMatrix),Je.setValue(L,"viewMatrix",E.matrixWorldInverse);const Ke=Je.map.cameraPosition;Ke!==void 0&&Ke.setValue(L,ht.setFromMatrixPosition(E.matrixWorld)),Xe.logarithmicDepthBuffer&&Je.setValue(L,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&Je.setValue(L,"isOrthographic",E.isOrthographicCamera===!0),D!==E&&(D=E,mn=!0,Qn=!0)}if(_e.needsLights&&(kt.state.directionalShadowMap.length>0&&Je.setValue(L,"directionalShadowMap",kt.state.directionalShadowMap,w),kt.state.spotShadowMap.length>0&&Je.setValue(L,"spotShadowMap",kt.state.spotShadowMap,w),kt.state.pointShadowMap.length>0&&Je.setValue(L,"pointShadowMap",kt.state.pointShadowMap,w)),O.isSkinnedMesh){Je.setOptional(L,O,"bindMatrix"),Je.setOptional(L,O,"bindMatrixInverse");const Ke=O.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),Je.setValue(L,"boneTexture",Ke.boneTexture,w))}O.isBatchedMesh&&(Je.setOptional(L,O,"batchingTexture"),Je.setValue(L,"batchingTexture",O._matricesTexture,w),Je.setOptional(L,O,"batchingIdTexture"),Je.setValue(L,"batchingIdTexture",O._indirectTexture,w),Je.setOptional(L,O,"batchingColorTexture"),O._colorsTexture!==null&&Je.setValue(L,"batchingColorTexture",O._colorsTexture,w));const gn=G.morphAttributes;if((gn.position!==void 0||gn.normal!==void 0||gn.color!==void 0)&&we.update(O,G,Dt),(mn||_e.receiveShadow!==O.receiveShadow)&&(_e.receiveShadow=O.receiveShadow,Je.setValue(L,"receiveShadow",O.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&N.environment!==null&&(at.envMapIntensity.value=N.environmentIntensity),at.dfgLUT!==void 0&&(at.dfgLUT.value=ku()),mn){if(Je.setValue(L,"toneMappingExposure",M.toneMappingExposure),_e.needsLights&&hh(at,Qn),re&&B.fog===!0&&ce.refreshFogUniforms(at,re),ce.refreshMaterialUniforms(at,B,De,be,C.state.transmissionRenderTarget[E.id]),_e.needsLights&&_e.lightProbeGrid){const Ke=_e.lightProbeGrid;at.probesSH.value=Ke.texture,at.probesMin.value.copy(Ke.boundingBox.min),at.probesMax.value.copy(Ke.boundingBox.max),at.probesResolution.value.copy(Ke.resolution)}tr.upload(L,Xa(_e),at,w)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(tr.upload(L,Xa(_e),at,w),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&Je.setValue(L,"center",O.center),Je.setValue(L,"modelViewMatrix",O.modelViewMatrix),Je.setValue(L,"normalMatrix",O.normalMatrix),Je.setValue(L,"modelMatrix",O.matrixWorld),B.uniformsGroups!==void 0){const Ke=B.uniformsGroups;for(let Mi=0,ei=Ke.length;Mi<ei;Mi++){const qa=Ke[Mi];Y.update(qa,Dt),Y.bind(qa,Dt)}}return Dt}function hh(E,N){E.ambientLightColor.needsUpdate=N,E.lightProbe.needsUpdate=N,E.directionalLights.needsUpdate=N,E.directionalLightShadows.needsUpdate=N,E.pointLights.needsUpdate=N,E.pointLightShadows.needsUpdate=N,E.spotLights.needsUpdate=N,E.spotLightShadows.needsUpdate=N,E.rectAreaLights.needsUpdate=N,E.hemisphereLights.needsUpdate=N}function fh(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return $},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(E,N,G){const B=Me.get(E);B.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Me.get(E.texture).__webglTexture=N,Me.get(E.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:G,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,N){const G=Me.get(E);G.__webglFramebuffer=N,G.__useDefaultFramebuffer=N===void 0};const ph=L.createFramebuffer();this.setRenderTarget=function(E,N=0,G=0){H=E,z=N,$=G;let B=null,O=!1,re=!1;if(E){const fe=Me.get(E);if(fe.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(L.FRAMEBUFFER,fe.__webglFramebuffer),P.copy(E.viewport),X.copy(E.scissor),j=E.scissorTest,ue.viewport(P),ue.scissor(X),ue.setScissorTest(j),k=-1;return}else if(fe.__webglFramebuffer===void 0)w.setupRenderTarget(E);else if(fe.__hasExternalTextures)w.rebindTextures(E,Me.get(E.texture).__webglTexture,Me.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Ie=E.depthTexture;if(fe.__boundDepthTexture!==Ie){if(Ie!==null&&Me.has(Ie)&&(E.width!==Ie.image.width||E.height!==Ie.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(E)}}const ge=E.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(re=!0);const ve=Me.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(ve[N])?B=ve[N][G]:B=ve[N],O=!0):E.samples>0&&w.useMultisampledRTT(E)===!1?B=Me.get(E).__webglMultisampledFramebuffer:Array.isArray(ve)?B=ve[G]:B=ve,P.copy(E.viewport),X.copy(E.scissor),j=E.scissorTest}else P.copy(ye).multiplyScalar(De).floor(),X.copy(he).multiplyScalar(De).floor(),j=Ae;if(G!==0&&(B=ph),ue.bindFramebuffer(L.FRAMEBUFFER,B)&&ue.drawBuffers(E,B),ue.viewport(P),ue.scissor(X),ue.setScissorTest(j),O){const fe=Me.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+N,fe.__webglTexture,G)}else if(re){const fe=N;for(let ge=0;ge<E.textures.length;ge++){const ve=Me.get(E.textures[ge]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+ge,ve.__webglTexture,G,fe)}}else if(E!==null&&G!==0){const fe=Me.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,fe.__webglTexture,G)}k=-1},this.readRenderTargetPixels=function(E,N,G,B,O,re,fe,ge=0){if(!(E&&E.isWebGLRenderTarget)){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Me.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&fe!==void 0&&(ve=ve[fe]),ve){ue.bindFramebuffer(L.FRAMEBUFFER,ve);try{const Ie=E.textures[ge],Be=Ie.format,ke=Ie.type;if(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ge),!Xe.textureFormatReadable(Be)){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xe.textureTypeReadable(ke)){Ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=E.width-B&&G>=0&&G<=E.height-O&&L.readPixels(N,G,B,O,Oe.convert(Be),Oe.convert(ke),re)}finally{const Ie=H!==null?Me.get(H).__webglFramebuffer:null;ue.bindFramebuffer(L.FRAMEBUFFER,Ie)}}},this.readRenderTargetPixelsAsync=async function(E,N,G,B,O,re,fe,ge=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Me.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&fe!==void 0&&(ve=ve[fe]),ve)if(N>=0&&N<=E.width-B&&G>=0&&G<=E.height-O){ue.bindFramebuffer(L.FRAMEBUFFER,ve);const Ie=E.textures[ge],Be=Ie.format,ke=Ie.type;if(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+ge),!Xe.textureFormatReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xe.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ee=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ee),L.bufferData(L.PIXEL_PACK_BUFFER,re.byteLength,L.STREAM_READ),L.readPixels(N,G,B,O,Oe.convert(Be),Oe.convert(ke),0);const Qe=H!==null?Me.get(H).__webglFramebuffer:null;ue.bindFramebuffer(L.FRAMEBUFFER,Qe);const it=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await rl(L,it,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ee),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,re),L.deleteBuffer(Ee),L.deleteSync(it),re}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,N=null,G=0){const B=Math.pow(2,-G),O=Math.floor(E.image.width*B),re=Math.floor(E.image.height*B),fe=N!==null?N.x:0,ge=N!==null?N.y:0;w.setTexture2D(E,0),L.copyTexSubImage2D(L.TEXTURE_2D,G,0,0,fe,ge,O,re),ue.unbindTexture()};const mh=L.createFramebuffer(),gh=L.createFramebuffer();this.copyTextureToTexture=function(E,N,G=null,B=null,O=0,re=0){let fe,ge,ve,Ie,Be,ke,Ee,Qe,it;const rt=E.isCompressedTexture?E.mipmaps[re]:E.image;if(G!==null)fe=G.max.x-G.min.x,ge=G.max.y-G.min.y,ve=G.isBox3?G.max.z-G.min.z:1,Ie=G.min.x,Be=G.min.y,ke=G.isBox3?G.min.z:0;else{const at=Math.pow(2,-O);fe=Math.floor(rt.width*at),ge=Math.floor(rt.height*at),E.isDataArrayTexture?ve=rt.depth:E.isData3DTexture?ve=Math.floor(rt.depth*at):ve=1,Ie=0,Be=0,ke=0}B!==null?(Ee=B.x,Qe=B.y,it=B.z):(Ee=0,Qe=0,it=0);const $e=Oe.convert(N.format),_t=Oe.convert(N.type);let _e;N.isData3DTexture?(w.setTexture3D(N,0),_e=L.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(w.setTexture2DArray(N,0),_e=L.TEXTURE_2D_ARRAY):(w.setTexture2D(N,0),_e=L.TEXTURE_2D),ue.activeTexture(L.TEXTURE0),ue.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,N.flipY),ue.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),ue.pixelStorei(L.UNPACK_ALIGNMENT,N.unpackAlignment);const kt=ue.getParameter(L.UNPACK_ROW_LENGTH),qe=ue.getParameter(L.UNPACK_IMAGE_HEIGHT),Dt=ue.getParameter(L.UNPACK_SKIP_PIXELS),jt=ue.getParameter(L.UNPACK_SKIP_ROWS),mn=ue.getParameter(L.UNPACK_SKIP_IMAGES);ue.pixelStorei(L.UNPACK_ROW_LENGTH,rt.width),ue.pixelStorei(L.UNPACK_IMAGE_HEIGHT,rt.height),ue.pixelStorei(L.UNPACK_SKIP_PIXELS,Ie),ue.pixelStorei(L.UNPACK_SKIP_ROWS,Be),ue.pixelStorei(L.UNPACK_SKIP_IMAGES,ke);const Qn=E.isDataArrayTexture||E.isData3DTexture,Je=N.isDataArrayTexture||N.isData3DTexture;if(E.isDepthTexture){const at=Me.get(E),gn=Me.get(N),Ke=Me.get(at.__renderTarget),Mi=Me.get(gn.__renderTarget);ue.bindFramebuffer(L.READ_FRAMEBUFFER,Ke.__webglFramebuffer),ue.bindFramebuffer(L.DRAW_FRAMEBUFFER,Mi.__webglFramebuffer);for(let ei=0;ei<ve;ei++)Qn&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Me.get(E).__webglTexture,O,ke+ei),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Me.get(N).__webglTexture,re,it+ei)),L.blitFramebuffer(Ie,Be,fe,ge,Ee,Qe,fe,ge,L.DEPTH_BUFFER_BIT,L.NEAREST);ue.bindFramebuffer(L.READ_FRAMEBUFFER,null),ue.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(O!==0||E.isRenderTargetTexture||Me.has(E)){const at=Me.get(E),gn=Me.get(N);ue.bindFramebuffer(L.READ_FRAMEBUFFER,mh),ue.bindFramebuffer(L.DRAW_FRAMEBUFFER,gh);for(let Ke=0;Ke<ve;Ke++)Qn?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,at.__webglTexture,O,ke+Ke):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,at.__webglTexture,O),Je?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,gn.__webglTexture,re,it+Ke):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,gn.__webglTexture,re),O!==0?L.blitFramebuffer(Ie,Be,fe,ge,Ee,Qe,fe,ge,L.COLOR_BUFFER_BIT,L.NEAREST):Je?L.copyTexSubImage3D(_e,re,Ee,Qe,it+Ke,Ie,Be,fe,ge):L.copyTexSubImage2D(_e,re,Ee,Qe,Ie,Be,fe,ge);ue.bindFramebuffer(L.READ_FRAMEBUFFER,null),ue.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Je?E.isDataTexture||E.isData3DTexture?L.texSubImage3D(_e,re,Ee,Qe,it,fe,ge,ve,$e,_t,rt.data):N.isCompressedArrayTexture?L.compressedTexSubImage3D(_e,re,Ee,Qe,it,fe,ge,ve,$e,rt.data):L.texSubImage3D(_e,re,Ee,Qe,it,fe,ge,ve,$e,_t,rt):E.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,re,Ee,Qe,fe,ge,$e,_t,rt.data):E.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,re,Ee,Qe,rt.width,rt.height,$e,rt.data):L.texSubImage2D(L.TEXTURE_2D,re,Ee,Qe,fe,ge,$e,_t,rt);ue.pixelStorei(L.UNPACK_ROW_LENGTH,kt),ue.pixelStorei(L.UNPACK_IMAGE_HEIGHT,qe),ue.pixelStorei(L.UNPACK_SKIP_PIXELS,Dt),ue.pixelStorei(L.UNPACK_SKIP_ROWS,jt),ue.pixelStorei(L.UNPACK_SKIP_IMAGES,mn),re===0&&N.generateMipmaps&&L.generateMipmap(_e),ue.unbindTexture()},this.initRenderTarget=function(E){Me.get(E).__webglFramebuffer===void 0&&w.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?w.setTextureCube(E,0):E.isData3DTexture?w.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?w.setTexture2DArray(E,0):w.setTexture2D(E,0),ue.unbindTexture()},this.resetState=function(){z=0,$=0,H=null,ue.reset(),I.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=He._getDrawingBufferColorSpace(e),t.unpackColorSpace=He._getUnpackColorSpace()}},Vu="data:image/svg+xml;base64,"+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="10" y="10" width="80" height="80" rx="15" fill="#6366f1" /><circle cx="35" cy="40" r="10" fill="white" /><circle cx="65" cy="40" r="10" fill="white" /><circle cx="35" cy="40" r="4" fill="#1e1b4b" /><circle cx="65" cy="40" r="4" fill="#1e1b4b" /><rect x="35" y="65" width="30" height="8" rx="4" fill="white" /><rect x="20" y="20" width="8" height="8" fill="#818cf8" /><rect x="72" y="20" width="8" height="8" fill="#818cf8" /></svg>'),Hu="data:image/svg+xml;base64,"+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b" /><stop offset="100%" stop-color="#4f46e5" /></linearGradient></defs><rect width="320" height="180" fill="url(#bg)" /><circle cx="260" cy="50" r="15" fill="#ffedd5" opacity="0.9" /><path d="M 0 180 L 80 100 L 160 150 L 240 90 L 320 180 Z" fill="#4338ca" opacity="0.7" /><path d="M 0 180 L 120 120 L 200 160 L 280 110 L 320 180 Z" fill="#3730a3" opacity="0.9" /></svg>'),Gu="data:image/svg+xml;base64,"+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="5" y="5" width="90" height="90" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="6" /><text x="50" y="70" font-family="sans-serif" font-size="62" font-weight="bold" fill="#d97706" text-anchor="middle">?</text></svg>');function Wu(e,t,n,i,r){function s(){if(window.kaboom)o();else{const c=document.createElement("script");c.src="https://unpkg.com/kaboom@3000.1.17/dist/kaboom.js",c.onload=o,c.onerror=()=>{const a=document.getElementById(t);if(a&&a.parentElement){const u=document.createElement("div");u.style.cssText="color:#ef4444;padding:40px 20px;text-align:center;font-family:system-ui,sans-serif;background:#0f172a;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;",u.innerHTML="<div style='font-size:24px;margin-bottom:8px;'>🎮</div><strong>Failed to load game engine (Kaboom.js).</strong><span style='font-size:13px;color:#94a3b8;margin-top:8px;'>Ensure you are online or check your connection to unpkg.com.</span>",a.style.display="none",a.parentElement.appendChild(u)}},document.head.appendChild(c)}}function o(){const c=document.getElementById(t);if(!c)return;const a=window.kaboom({canvas:c,width:800,height:450,letterbox:!0,background:[15,23,42],global:!1});a.loadSprite("avatar",e.avatar||Vu),a.loadSprite("background",e.gameBackground||Hu),a.loadSprite("boxIcon",e.boxIcon||Gu),a.scene("main",()=>{a.setGravity(1200),a.add([a.sprite("background",{width:800,height:450}),a.pos(0,0),a.fixed()]);const u=e.questions||[];let h=0;a.add([a.rect(600,40),a.pos(0,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),h=600;const d=[{x:100,y:300}];for(let D=0;D<u.length;D++){const P=u[D];if(!P)continue;D===0?(a.add([a.rect(380,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(70,20),a.pos(h+380,420),a.color(56,189,248),a.area(),"danger"]),a.add([a.rect(60,40),a.pos(h+450,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(70,20),a.pos(h+510,420),a.color(56,189,248),a.area(),"danger"]),a.add([a.rect(20,40),a.pos(h+580,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.sprite("boxIcon",{width:35,height:35}),a.pos(h+480,280),a.color(217,70,239),a.area(),a.body({isStatic:!0}),a.anchor("center"),"mystery-box"])):a.add([a.rect(600,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),d.push({x:h+250,y:300}),a.add([a.text(`Q${D+1}: ${P.question||""}`,{size:16,width:480}),a.pos(h+350,150),a.anchor("center"),a.color(251,191,36),"question-text",{qIndex:D}]);const X=P.options||[],j=X.length,Q=D===0?200:260,se=D===0?160:220,me=Q/(j+1);for(let be=0;be<j;be++){const De=h+se+me*(be+1),q=260;a.add([a.sprite("boxIcon",{width:40,height:40}),a.pos(De,q),a.color(255,255,255),a.area(),a.body({isStatic:!0}),a.anchor("center"),"option-block",{qIndex:D,optionIndex:be,isCorrect:be===(P.correctAnswer||0),originalY:q}]),a.add([a.text(X[be]||"",{size:9,width:80}),a.pos(De,q-28),a.anchor("center"),a.color(255,255,255),"option-label",{qIndex:D}])}h+=600}a.add([a.rect(300,40),a.pos(h,400),a.color(71,85,105),a.area(),a.body({isStatic:!0}),"ground"]),a.add([a.rect(30,400),a.pos(h+100,0),a.color(245,158,11),a.area(),a.body({isStatic:!0}),"final-gate"]),a.add([a.rect(40,80),a.pos(h+200,320),a.color(16,185,129),a.area(),"finish"]);const f=a.add([a.sprite("avatar",{width:40,height:40}),a.pos(100,300),a.area(),a.body(),"player"]);let v=0,g=0,m=0;const p=e.timer?Number(e.timer):0;let y=p,x=500,S=!1,C=!1;const A=a.add([a.text(p>0?`SCORE: 0  |  TIME: ${p}`:"SCORE: 0",{size:16}),a.pos(20,20),a.anchor("topleft"),a.color(251,191,36),a.fixed()]),T=a.add([a.text("",{size:18}),a.pos(780,20),a.anchor("topright"),a.color(255,140,0),a.fixed()]),_=()=>{let D=`SCORE: ${v}`;p>0&&(D+=`  |  TIME: ${Math.ceil(y)}`),C&&(D+="  |  ❤️ EXTRA LIFE"),A.text=D,T.text=g>=2?`🔥 COMBO x${g}`:""};let M=!1,W=220;a.onKeyDown("left",()=>{M||f.move(-W,0)}),a.onKeyDown("right",()=>{M||f.move(W,0)}),a.onKeyDown("a",()=>{M||f.move(-W,0)}),a.onKeyDown("d",()=>{M||f.move(W,0)});const R=()=>{M||f.isGrounded()&&f.jump(x)};a.onKeyPress("space",R),a.onKeyPress("w",R),a.onKeyPress("up",R);let z=0;a.onUpdate(()=>{a.camPos(Math.max(400,f.pos.x+100),225),f.pos.y>550&&H(),p>0&&!M&&(y-=a.dt(),y<=0?(y=0,_(),k()):_())}),a.onUpdate("mystery-box",D=>{D.scale=a.vec2(1+Math.sin(a.time()*8)*.1)}),a.onUpdate("option-block",D=>{Math.abs(f.pos.x-D.pos.x)<130?D.pos.y=D.originalY+Math.sin(a.time()*9+D.optionIndex*.9)*5:D.pos.y=D.originalY});function $(){S&&a.get("option-block").forEach(D=>{D.qIndex===z&&D.isCorrect&&(D.color=a.rgb(34,211,238))})}function H(){const D=d[z];f.pos=a.vec2(D.x,D.y),f.vel=a.vec2(0,0),x=500,S=!1,C=!1,W=220,g=0,a.get("option-block").forEach(P=>{P.qIndex===z&&(P.color=a.rgb(255,255,255))}),p>0&&(y=p),_()}function k(){M=!0,f.vel=a.vec2(0,0);const D=a.add([a.text("TIME'S UP!",{size:14}),a.pos(f.pos.x+20,f.pos.y-20),a.color(239,68,68),a.anchor("center")]);D.onUpdate(()=>{D.pos.y-=60*a.dt()}),a.wait(1.5,()=>{a.destroy(D),H(),M=!1})}f.onCollide("danger",()=>{H()}),f.onCollide("option-block",D=>{if(D.qIndex===z&&!M&&f.pos.y>D.pos.y+5)if(M=!0,f.vel.x=0,D.isCorrect){if(D.color=a.rgb(16,185,129),g++,m++,v+=g,_(),g>=2){const se=a.add([a.text(`COMBO x${g}! +${g}pts`,{size:16}),a.pos(f.pos.x,f.pos.y-65),a.color(255,140,0),a.anchor("center")]);se.onUpdate(()=>{se.pos.y-=55*a.dt()}),a.wait(1.5,()=>a.destroy(se))}W=Math.min(440,W*1.25);const P=a.add([a.text("Speed Up! (+25%)",{size:10}),a.pos(f.pos.x+20,f.pos.y-40),a.color(251,191,36),a.anchor("center")]);P.onUpdate(()=>{P.pos.y-=50*a.dt()}),a.wait(1.5,()=>{a.destroy(P)});const X=a.add([a.circle(8),a.pos(D.pos.x,D.pos.y-20),a.color(251,191,36),a.scale(1),a.anchor("center")]);let j=-350;X.onUpdate(()=>{X.pos.y+=j*a.dt(),j+=1200*a.dt(),X.scale.x=Math.sin(a.time()*25),X.pos.y>D.pos.y-15&&j>0&&a.destroy(X)});const Q=a.add([a.text("Correct!",{size:14}),a.pos(f.pos.x+20,f.pos.y-20),a.color(16,185,129),a.anchor("center")]);Q.onUpdate(()=>{Q.pos.y-=60*a.dt()}),a.get("option-block").forEach(se=>{se.qIndex===z&&se.optionIndex!==D.optionIndex&&(se.color=a.rgb(239,68,68))}),a.get("gate").forEach(se=>{se.qIndex===z&&a.destroy(se)}),z===u.length-1&&a.get("final-gate").forEach(se=>{a.destroy(se)}),a.wait(1,()=>{a.destroy(Q),z++,M=!1,S=!1,_()})}else if(D.color=a.rgb(239,68,68),C){C=!1,g=0,_();const P=a.add([a.text("Extra Life Used!",{size:14}),a.pos(f.pos.x+20,f.pos.y-20),a.color(244,63,94),a.anchor("center")]);P.onUpdate(()=>{P.pos.y-=60*a.dt()}),a.wait(1,()=>{a.destroy(P),M=!1})}else{const P=a.add([a.text("Incorrect!",{size:14}),a.pos(f.pos.x+20,f.pos.y-20),a.color(239,68,68),a.anchor("center")]);P.onUpdate(()=>{P.pos.y-=60*a.dt()}),a.wait(1,()=>{a.destroy(P),H(),D.color=a.rgb(255,255,255),W=Math.max(110,W*.75),M=!1;const X=a.add([a.text("Slow Down... (-25%)",{size:10}),a.pos(f.pos.x+20,f.pos.y-40),a.color(239,68,68),a.anchor("center")]);X.onUpdate(()=>{X.pos.y-=50*a.dt()}),a.wait(1.5,()=>{a.destroy(X)})})}}),f.onCollide("mystery-box",D=>{a.destroy(D);const P=a.randi(1,6);let X="",j=a.rgb(255,255,255);P===1?(W=W*1.5,X="Speed Boost +50%!",j=a.rgb(251,191,36)):P===2?(x=650,X="Jump Boost Active!",j=a.rgb(34,211,238)):P===3?(p>0?(y=Math.min(p,y+10),X="+10 Seconds!"):(W=W*1.5,X="Speed Boost +50%!",j=a.rgb(251,191,36)),j=a.rgb(74,222,128)):P===4?(S=!0,X="X-Ray Vision!",j=a.rgb(34,211,238),$()):P===5&&(C=!0,X="Extra Life Shield Active!",j=a.rgb(244,63,94)),_();const Q=a.add([a.text(X,{size:12}),a.pos(f.pos.x,f.pos.y-40),a.color(j),a.anchor("center")]);Q.onUpdate(()=>{Q.pos.y-=50*a.dt()}),a.wait(2,()=>{a.destroy(Q)})}),f.onCollide("finish",()=>{a.go("win",{score:v,correctAnswers:m,total:u.length})})}),a.scene("win",u=>{const h=u?.score||0,d=Math.max(1,u?.total||1),f=u?.correctAnswers||0,v=f/d,g=v>=1?3:v>=.6?2:1;setTimeout(()=>{i()},4e3),a.add([a.text("Level Cleared!",{size:36}),a.pos(400,80),a.anchor("center"),a.color(16,185,129)]);const m=[300,400,500];for(let p=0;p<3;p++){const y=p<g,x=a.add([a.text(y?"★":"☆",{size:64}),a.pos(m[p],185),a.anchor("center"),a.color(y?a.rgb(251,191,36):a.rgb(80,80,80))]);y&&x.onUpdate(()=>{x.scale=a.vec2(1+Math.sin(a.time()*4+p)*.06)})}a.add([a.text(["","Keep practising!","Well done!","Perfect score!"][g],{size:16}),a.pos(400,260),a.anchor("center"),a.color(255,220,100)]),a.add([a.text(`Score: ${h}   |   Correct: ${f} / ${d}`,{size:18}),a.pos(400,310),a.anchor("center"),a.color(255,255,255)]),a.add([a.text("Returning to course…",{size:13}),a.pos(400,380),a.anchor("center"),a.color(148,163,184)]),r(Math.round(f/d*100))}),a.go("main")}n.style.display="flex",n.style.flexDirection="column",n.style.justifyContent="center",n.style.alignItems="center",n.style.position="absolute",n.style.top="0",n.style.left="0",n.style.width="100%",n.style.height="100%",n.style.background="rgba(15, 23, 42, 0.95)",n.style.color="#f8fafc",n.style.fontFamily="system-ui, sans-serif",n.style.padding="20px",n.style.boxSizing="border-box",n.style.textAlign="center",n.style.zIndex="10",n.innerHTML=`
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
  `;const l=n.querySelector("#start-game-btn");l&&(l.addEventListener("mouseenter",()=>{l.style.transform="scale(1.05)",l.style.boxShadow="0 6px 20px rgba(217, 119, 6, 0.6)"}),l.addEventListener("mouseleave",()=>{l.style.transform="scale(1)",l.style.boxShadow="0 4px 14px rgba(217, 119, 6, 0.4)"}),l.addEventListener("click",()=>{i(),n.style.display="none",setTimeout(s,100)}))}var Xu=eo(((e,t)=>{var n=(function(){var i=String.fromCharCode,r="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",s="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$",o={};function l(a,u){if(!o[a]){o[a]={};for(var h=0;h<a.length;h++)o[a][a.charAt(h)]=h}return o[a][u]}var c={compressToBase64:function(a){if(a==null)return"";var u=c._compress(a,6,function(h){return r.charAt(h)});switch(u.length%4){default:case 0:return u;case 1:return u+"===";case 2:return u+"==";case 3:return u+"="}},decompressFromBase64:function(a){return a==null?"":a==""?null:c._decompress(a.length,32,function(u){return l(r,a.charAt(u))})},compressToUTF16:function(a){return a==null?"":c._compress(a,15,function(u){return i(u+32)})+" "},decompressFromUTF16:function(a){return a==null?"":a==""?null:c._decompress(a.length,16384,function(u){return a.charCodeAt(u)-32})},compressToUint8Array:function(a){for(var u=c.compress(a),h=new Uint8Array(u.length*2),d=0,f=u.length;d<f;d++){var v=u.charCodeAt(d);h[d*2]=v>>>8,h[d*2+1]=v%256}return h},decompressFromUint8Array:function(a){if(a==null)return c.decompress(a);for(var u=new Array(a.length/2),h=0,d=u.length;h<d;h++)u[h]=a[h*2]*256+a[h*2+1];var f=[];return u.forEach(function(v){f.push(i(v))}),c.decompress(f.join(""))},compressToEncodedURIComponent:function(a){return a==null?"":c._compress(a,6,function(u){return s.charAt(u)})},decompressFromEncodedURIComponent:function(a){return a==null?"":a==""?null:(a=a.replace(/ /g,"+"),c._decompress(a.length,32,function(u){return l(s,a.charAt(u))}))},compress:function(a){return c._compress(a,16,function(u){return i(u)})},_compress:function(a,u,h){if(a==null)return"";var d,f,v={},g={},m="",p="",y="",x=2,S=3,C=2,A=[],T=0,_=0,M;for(M=0;M<a.length;M+=1)if(m=a.charAt(M),Object.prototype.hasOwnProperty.call(v,m)||(v[m]=S++,g[m]=!0),p=y+m,Object.prototype.hasOwnProperty.call(v,p))y=p;else{if(Object.prototype.hasOwnProperty.call(g,y)){if(y.charCodeAt(0)<256){for(d=0;d<C;d++)T=T<<1,_==u-1?(_=0,A.push(h(T)),T=0):_++;for(f=y.charCodeAt(0),d=0;d<8;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1}else{for(f=1,d=0;d<C;d++)T=T<<1|f,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=0;for(f=y.charCodeAt(0),d=0;d<16;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1}x--,x==0&&(x=Math.pow(2,C),C++),delete g[y]}else for(f=v[y],d=0;d<C;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1;x--,x==0&&(x=Math.pow(2,C),C++),v[p]=S++,y=String(m)}if(y!==""){if(Object.prototype.hasOwnProperty.call(g,y)){if(y.charCodeAt(0)<256){for(d=0;d<C;d++)T=T<<1,_==u-1?(_=0,A.push(h(T)),T=0):_++;for(f=y.charCodeAt(0),d=0;d<8;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1}else{for(f=1,d=0;d<C;d++)T=T<<1|f,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=0;for(f=y.charCodeAt(0),d=0;d<16;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1}x--,x==0&&(x=Math.pow(2,C),C++),delete g[y]}else for(f=v[y],d=0;d<C;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1;x--,x==0&&(x=Math.pow(2,C),C++)}for(f=2,d=0;d<C;d++)T=T<<1|f&1,_==u-1?(_=0,A.push(h(T)),T=0):_++,f=f>>1;for(;;)if(T=T<<1,_==u-1){A.push(h(T));break}else _++;return A.join("")},decompress:function(a){return a==null?"":a==""?null:c._decompress(a.length,32768,function(u){return a.charCodeAt(u)})},_decompress:function(a,u,h){var d=[],f=4,v=4,g=3,m="",p=[],y,x,S,C,A,T,_,M={val:h(0),position:u,index:1};for(y=0;y<3;y+=1)d[y]=y;for(S=0,A=Math.pow(2,2),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;switch(S){case 0:for(S=0,A=Math.pow(2,8),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;_=i(S);break;case 1:for(S=0,A=Math.pow(2,16),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;_=i(S);break;case 2:return""}for(d[3]=_,x=_,p.push(_);;){if(M.index>a)return"";for(S=0,A=Math.pow(2,g),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;switch(_=S){case 0:for(S=0,A=Math.pow(2,8),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;d[v++]=i(S),_=v-1,f--;break;case 1:for(S=0,A=Math.pow(2,16),T=1;T!=A;)C=M.val&M.position,M.position>>=1,M.position==0&&(M.position=u,M.val=h(M.index++)),S|=(C>0?1:0)*T,T<<=1;d[v++]=i(S),_=v-1,f--;break;case 2:return p.join("")}if(f==0&&(f=Math.pow(2,g),g++),d[_])m=d[_];else if(_===v)m=x+x.charAt(0);else return null;p.push(m),d[v++]=x+m.charAt(0),f--,x=m,f==0&&(f=Math.pow(2,g),g++)}}};return c})();typeof define=="function"&&define.amd?define(function(){return n}):typeof t<"u"&&t!=null?t.exports=n:typeof angular<"u"&&angular!=null&&angular.module("LZString",[]).factory("LZString",function(){return n})})),Zn=Xu(),fn=4096,ns=1;function $u(e){const t=Math.ceil(e.length/8),n=new Uint8Array(t);for(let r=0;r<e.length;r++)e[r]&&(n[r>>3]|=1<<7-(r&7));let i="";for(let r=0;r<n.length;r++)i+=String.fromCharCode(n[r]);return btoa(i)}function qu(e,t){let n;try{n=atob(e)}catch{return new Array(t).fill(!1)}const i=[];for(let r=0;r<t;r++){const s=r>>3,o=7-(r&7);s<n.length?i.push((n.charCodeAt(s)&1<<o)!==0):i.push(!1)}return i}function Yu(e,t=[]){const n=new Map;for(const o of t)n.set(o.name,o.defaultValue);const i={v:ns,vs:$u(e.visitedSlides),n:e.visitedSlides.length,cs:e.currentSlide,qs:Ku(e.quizScores),vr:Zu(e.variables,n),tf:e.triggersFired,lv:Ju(e.layerVisibility),et:Math.round(e.elapsedTime),mc:e.mandatoryCompleted||[]};let r=JSON.stringify(i),s=(0,Zn.compressToEncodedURIComponent)(r);if(s.length<=fn||(console.warn(`[StateCompressor] Budget exceeded (${s.length}/${fn}). Dropping triggersFired.`),i.tf=[],r=JSON.stringify(i),s=(0,Zn.compressToEncodedURIComponent)(r),s.length<=fn))return s;console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping quiz attempt counts.`);for(const o of Object.keys(i.qs))i.qs[o][2]=0;return r=JSON.stringify(i),s=(0,Zn.compressToEncodedURIComponent)(r),s.length<=fn||(console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping layer visibility.`),i.lv={},r=JSON.stringify(i),s=(0,Zn.compressToEncodedURIComponent)(r),s.length<=fn)||(console.warn(`[StateCompressor] Still over budget (${s.length}). Dropping all custom variables. This may cause data loss.`),i.vr={},r=JSON.stringify(i),s=(0,Zn.compressToEncodedURIComponent)(r),s.length<=fn)?s:(console.error(`[StateCompressor] Cannot fit state within ${fn} chars even after full degradation (${s.length}). Truncating.`),s.slice(0,fn))}function ju(e,t,n=[]){if(!e||e.trim()==="")return null;try{const i=(0,Zn.decompressFromEncodedURIComponent)(e);if(!i)return null;const r=JSON.parse(i);r.v!==ns&&console.warn(`[StateCompressor] State version mismatch: expected ${ns}, got ${r.v}. Attempting best-effort parse.`);const s={};for(const l of n)s[l.name]=l.defaultValue;for(const[l,c]of Object.entries(r.vr||{}))s[l]=c;const o={};for(const[l,c]of Object.entries(r.qs||{}))o[l]={score:c[0],maxScore:c[1],attempts:c[2]};return{visitedSlides:qu(r.vs,r.n||t),currentSlide:r.cs||0,quizScores:o,variables:s,triggersFired:r.tf||[],layerVisibility:r.lv||{},elapsedTime:r.et||0,mandatoryCompleted:r.mc||[]}}catch(i){return console.error("[StateCompressor] Failed to decompress state:",i),null}}function is(e,t=[]){const n={};for(const i of t)n[i.name]=i.defaultValue;return{visitedSlides:new Array(e).fill(!1),currentSlide:0,quizScores:{},variables:n,triggersFired:[],layerVisibility:{},elapsedTime:0,mandatoryCompleted:[]}}function Ku(e){const t={};for(const[n,i]of Object.entries(e))(i.attempts>0||i.score>0)&&(t[n]=[i.score,i.maxScore,i.attempts]);return t}function Zu(e,t){const n={};for(const[i,r]of Object.entries(e)){const s=t.get(i);(s===void 0||r!==s)&&(n[i]=r)}return n}function Ju(e){const t={};for(const[n,i]of Object.entries(e))i&&(t[n]=i);return t}function bi(e){switch(e.type){case"slideEnter":return`slideEnter:${e.slideId}`;case"slideExit":return`slideExit:${e.slideId}`;case"quizSubmit":return`quizSubmit:${e.quizId}`;case"click":return`click:${e.targetId}`;case"variableChange":return`variableChange:${e.varName}`;case"timerElapsed":return`timerElapsed:${e.seconds}`;case"courseStart":return"courseStart";case"layerShown":return`layerShown:${e.layerId}`;case"layerHidden":return`layerHidden:${e.layerId}`}}function Lt(e,t){switch(e.kind){case"literal":return e.value;case"variable":return t.variables[e.varName]??"";case"quizScore":return t.quizScores[e.quizId]?.score??0;case"quizMaxScore":return t.quizScores[e.quizId]?.maxScore??0;case"quizAttempts":return t.quizScores[e.quizId]?.attempts??0}}function pn(e){if(typeof e=="number")return e;if(typeof e=="boolean")return e?1:0;const t=Number(e);return isNaN(t)?0:t}function Jn(e,t){switch(e.op){case"eq":return Lt(e.left,t)==Lt(e.right,t);case"neq":return Lt(e.left,t)!=Lt(e.right,t);case"gt":return pn(Lt(e.left,t))>pn(Lt(e.right,t));case"gte":return pn(Lt(e.left,t))>=pn(Lt(e.right,t));case"lt":return pn(Lt(e.left,t))<pn(Lt(e.right,t));case"lte":return pn(Lt(e.left,t))<=pn(Lt(e.right,t));case"and":return e.conditions.every(n=>Jn(n,t));case"or":return e.conditions.some(n=>Jn(n,t));case"not":return!Jn(e.condition,t);case"visited":return Qu(e.slideId,t);case"scoreAbove":return(t.quizScores[e.quizId]?.score??0)>e.threshold;case"scoreBelow":return(t.quizScores[e.quizId]?.score??0)<e.threshold;case"allSlidesVisited":return t.visitedSlides.every(n=>n);case"layerVisible":return t.layerVisibility[e.layerId]===!0}}function Qu(e,t){const n=Number(e);return!isNaN(n)&&n>=0&&n<t.visitedSlides.length?t.visitedSlides[n]:!1}var eh=class{constructor(e,t){this.rulesById=new Map,this.subscriptions=new Map,this.slideIdToIndex=new Map,this.slideIdToIndex=t??new Map;for(const n of e){this.rulesById.set(n.id,n);const i=bi(n.event),r=this.subscriptions.get(i)||[];r.push(n.id),this.subscriptions.set(i,r)}}dispatch(e,t){const n=bi(e),i=this.subscriptions.get(n);if(!i||i.length===0)return[];const r=[],s=new Set(t.triggersFired);for(const o of i){const l=this.rulesById.get(o);if(l&&!(l.oneShot&&s.has(l.id))){if(l.condition){const c=this.resolveStateSlideIds(t);if(!Jn(l.condition,c))continue}r.push(...l.actions)}}return r}getMatchingRuleIds(e,t){const n=bi(e),i=this.subscriptions.get(n);if(!i)return[];const r=[],s=new Set(t.triggersFired);for(const o of i){const l=this.rulesById.get(o);if(l&&!(l.oneShot&&s.has(l.id))){if(l.condition){const c=this.resolveStateSlideIds(t);if(!Jn(l.condition,c))continue}r.push(l.id)}}return r}resolveStateSlideIds(e){return this.slideIdToIndex.size===0,e}getRule(e){return this.rulesById.get(e)}get ruleCount(){return this.rulesById.size}};function th(e,t,n){const i=new Set(t.triggersFired),r=bi(e),s=[],o=[];for(const l of n)bi(l.event)===r&&(l.oneShot&&i.has(l.id)||l.condition&&!Jn(l.condition,t)||(s.push(...l.actions),o.push(l.id)));return{actions:s,firedRuleIds:o}}var nh=class{constructor(e,t){this.rules=e,this.engine=new eh(e,t)}async dispatch(e,t){return this.dispatchSync(e,t)}dispatchSync(e,t){return th(e,t,this.rules)}get isUsingWorker(){return!1}dispose(){}},ih=/____/g;function rh(e){const t=String(e||"").match(ih);return t?t.length:0}function sh(e){const t=Array.isArray(e.answers)?e.answers.length:0,n=Math.max(t,rh(e.question||""),1),i=Array.isArray(e.answers)&&e.answers.length>0?e.answers:[e.answer||""];return Array.from({length:n},(r,s)=>String(i[s]??""))}function ah(e){return String(e).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function oh(e,t=30){if(!e)return"#f0f0f0";let n=!1;e[0]==="#"&&(e=e.slice(1),n=!0);const i=parseInt(e,16);let r=(i>>16)-t;r<0&&(r=0);let s=(i>>8&255)-t;s<0&&(s=0);let o=(i&255)-t;return o<0&&(o=0),(n?"#":"")+(o|s<<8|r<<16).toString(16).padStart(6,"0")}var lh=class{constructor(){this.slideIdToIndex=new Map,this.autoCommitInterval=null,this.startTime=0,this.mandatoryIds=new Set,this.lmsMasteryScore=null,this.sessionFinished=!1,this.sidebarCollapsed=!1,this.bgAudioElement=null,this.bgAudioPausedByMedia=!1,this.scorm=new ro}async boot(e){this.course=e,this.course.slides.forEach((r,s)=>{this.slideIdToIndex.set(r.id,s)}),await new Promise(r=>setTimeout(r,50)),this.scorm.initialize();const t=this.course.slides.length;if(this.scorm.isConnected){const r=this.scorm.getValue("cmi.student_data.mastery_score"),s=parseFloat(r);this.lmsMasteryScore=!isNaN(s)&&s>0?s:null,this.lmsMasteryScore!==null?console.info(`[Runtime] LMS mastery score override: ${this.lmsMasteryScore}% (course default: ${this.course.policy?.passingScore??0}%)`):console.info(`[Runtime] No LMS mastery score returned from cmi.student_data.mastery_score (raw: ${JSON.stringify(r)}, LMS error: ${this.scorm.lastError.code||"0"}) — using course policy: ${this.course.policy?.passingScore??0}%`);const o=ju(this.scorm.getValue("cmi.suspend_data"),t,this.course.variables);let l=!1;if(o)this.state=o,console.info("[Runtime] Resumed from suspend_data at slide",this.state.currentSlide),(this.state.currentSlide>0||Object.keys(this.state.visitedSlides).length>1)&&(l=!0);else{this.state=is(t,this.course.variables);const a=this.scorm.getValue("cmi.core.lesson_location"),u=parseInt(a,10);!isNaN(u)&&u>0&&u<t?(this.state.currentSlide=u,console.info("[Runtime] suspend_data absent/corrupt — restored slide from lesson_location:",u),l=!0):console.info("[Runtime] Fresh start — no saved state found")}if(l){const a=document.getElementById("cf-resume-prompt"),u=document.getElementById("cf-prompt-resume-btn"),h=document.getElementById("cf-prompt-restart-btn"),d=document.getElementById("cf-prompt-title");if(d&&this.course.title&&(d.textContent=this.course.title),a&&u&&h&&(a.style.display="flex",await new Promise(f=>{u.onclick=()=>{a.style.display="none",f("resume")},h.onclick=()=>{a.style.display="none",f("restart")}})==="restart")){this.restartCourse(),this.setupPostBootListeners();return}}const c=this.scorm.getValue("cmi.core.lesson_status");(!c||c==="not attempted"||c==="")&&(this.scorm.setValue("cmi.core.lesson_status","incomplete"),this.scorm.commit())}else this.state=is(t,this.course.variables),console.info("[Runtime] Offline mode — no LMS connected");if(this.scorm.isConnected){const r=this.scorm.getValue("cmi.core.lesson_mode");r&&console.info(`[Runtime] Lesson mode: ${r}`)}for(const r of this.course.slides)for(const s of r.layers)for(const o of s.components)(o.type==="quiz"||o.type==="video"||o.type==="audio"||o.type==="interactive-video"||o.type==="storyline-video")&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="true_false"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="fill_blanks"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="multi_select"&&o.mandatory&&this.mandatoryIds.add(o.id),o.type==="matching"&&o.mandatory&&this.mandatoryIds.add(o.id);this.dispatcher=new nh(this.course.triggers,this.slideIdToIndex);try{sessionStorage.getItem("cf-sidebar-collapsed")==="1"&&(this.sidebarCollapsed=!0)}catch{}this.startTime=Date.now()-this.state.elapsedTime*1e3,this.setupPostBootListeners(),this.persistState(),await this.fireTrigger({type:"courseStart"});const n=this.course.slides[this.state.currentSlide];n&&await this.fireTrigger({type:"slideEnter",slideId:n.id}),this.registerKeyboardNav(),console.info(`[Runtime] CourseForge runtime booted — ${t} slides, ${this.course.triggers.length} triggers, Worker: ${this.dispatcher.isUsingWorker}`),this.renderSidebar(),this.bindNavigationButtons();const i=document.getElementById("cf-sidebar-toggle");i&&i.addEventListener("click",()=>this.toggleSidebar()),this.applySidebarState(),this.checkCompletion()}setupPostBootListeners(){if(this.autoCommitInterval)return;this.autoCommitInterval=setInterval(()=>{this.persistState()},6e4);const e=()=>{this.sessionFinished||(this.sessionFinished=!0,this.persistState(),this.scorm.isConnected&&this.scorm.finish())};window.addEventListener("pagehide",e),window.addEventListener("beforeunload",e),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&!this.sessionFinished&&this.persistState()}),this.state.visitedSlides[this.state.currentSlide]=!0,this.renderSlide(this.state.currentSlide),this.registerMediaListeners()}bindNavigationButtons(){const e=document.getElementById("cf-prev-btn"),t=document.getElementById("cf-next-btn"),n=document.getElementById("cf-restart-btn");e&&!e.dataset.bound&&(e.dataset.bound="true",e.addEventListener("click",()=>{this.prevSlide()})),t&&!t.dataset.bound&&(t.dataset.bound="true",t.addEventListener("click",()=>{this.nextSlide()})),n&&!n.dataset.bound&&(n.dataset.bound="true",n.addEventListener("click",()=>{this.restartCourse()}))}restartCourse(){const e=this.course.slides.length;this.state=is(e,this.course.variables),this.startTime=Date.now(),this.sessionFinished=!1,this.state.visitedSlides[0]=!0,this.renderSlide(0),this.renderSidebar(),this.persistState(),this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status","incomplete"),this.scorm.setValue("cmi.core.score.raw","0"),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.setValue("cmi.core.lesson_location","0"),this.scorm.commit()),this.fireTrigger({type:"courseStart"}).then(()=>{const t=this.course.slides[0];t&&this.fireTrigger({type:"slideEnter",slideId:t.id})}),this.renderFeedback("Course restarted from the beginning.","info")}registerMediaListeners(){const e=()=>{!Array.from(document.querySelectorAll("video, audio")).some(t=>{const n=t;return n!==this.bgAudioElement&&!n.paused&&!n.ended})&&this.bgAudioElement&&this.bgAudioPausedByMedia&&(this.bgAudioElement.play().catch(t=>console.warn("Auto-resume failed",t)),this.bgAudioPausedByMedia=!1)};document.addEventListener("play",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&this.bgAudioElement&&!this.bgAudioElement.paused&&(this.bgAudioElement.pause(),this.bgAudioPausedByMedia=!0)},!0),document.addEventListener("pause",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&setTimeout(e,50)},!0),document.addEventListener("ended",t=>{const n=t.target;(n.tagName==="VIDEO"||n.tagName==="AUDIO")&&n!==this.bgAudioElement&&setTimeout(e,50)},!0)}async goToSlide(e){const t=typeof e=="string"?this.slideIdToIndex.get(e)??-1:e;if(t<0||t>=this.course.slides.length){console.warn(`[Runtime] Invalid slide: ${e}`);return}const n=this.course.slides[t];if(n&&n.locked)for(let s=0;s<t;s++){const o=this.course.slides[s],l=!!this.state.visitedSlides[s],c=this.areMandatoryItemsComplete(o);if(!l||!c){this.renderFeedback(`Slide "${n.title||`Slide ${t+1}`}" is locked until all previous slides are completed.`,"info");return}}if(t>this.state.currentSlide)for(let s=this.state.currentSlide;s<t;s++){const o=this.course.slides[s];if(o&&!this.areMandatoryItemsComplete(o)){this.renderFeedback("Please complete all mandatory items on intermediate slides","info");return}}const i=this.course.slides[this.state.currentSlide];i&&await this.fireTrigger({type:"slideExit",slideId:i.id}),this.state.currentSlide=t,this.state.visitedSlides[t]=!0,this.renderSlide(t),this.renderSidebar(),this.persistState();const r=this.course.slides[t];r&&await this.fireTrigger({type:"slideEnter",slideId:r.id})}async nextSlide(){const e=this.state.currentSlide+1;e<this.course.slides.length&&await this.goToSlide(e)}async prevSlide(){const e=this.state.currentSlide-1;e>=0&&await this.goToSlide(e)}async fireTrigger(e){const t=await this.dispatcher.dispatch(e,this.state);for(const n of t.firedRuleIds)this.course.triggers.find(i=>i.id===n)?.oneShot&&!this.state.triggersFired.includes(n)&&this.state.triggersFired.push(n);for(const n of t.actions)await this.executeAction(n)}async executeAction(e){switch(e.type){case"goToSlide":await this.goToSlide(e.slideId);break;case"nextSlide":await this.nextSlide();break;case"prevSlide":await this.prevSlide();break;case"setVariable":{const t=this.state.variables[e.varName];this.state.variables[e.varName]=e.value,t!==e.value&&await this.fireTrigger({type:"variableChange",varName:e.varName});break}case"incrementVariable":{const t=Number(this.state.variables[e.varName]??0)+e.amount;this.state.variables[e.varName]=t,await this.fireTrigger({type:"variableChange",varName:e.varName});break}case"showLayer":this.state.layerVisibility[e.layerId]=!0,this.renderLayerVisibility(),await this.fireTrigger({type:"layerShown",layerId:e.layerId});break;case"hideLayer":this.state.layerVisibility[e.layerId]=!1,this.renderLayerVisibility(),await this.fireTrigger({type:"layerHidden",layerId:e.layerId});break;case"toggleLayer":{const t=this.state.layerVisibility[e.layerId]??!1;this.state.layerVisibility[e.layerId]=!t,this.renderLayerVisibility(),t?await this.fireTrigger({type:"layerHidden",layerId:e.layerId}):await this.fireTrigger({type:"layerShown",layerId:e.layerId});break}case"setStatus":this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status",e.status),this.scorm.commit());break;case"setScore":this.scorm.isConnected&&(this.scorm.setValue("cmi.core.score.raw",String(e.score)),this.scorm.setValue("cmi.core.score.max",String(e.maxScore)),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit());break;case"showFeedback":this.renderFeedback(e.message,e.feedbackType);break}}async submitQuiz(e,t){let n=null;for(const o of this.course.slides)for(const l of o.layers)for(const c of l.components)c.type==="quiz"&&c.id===e&&(n=c);if(!n||n.type!=="quiz"){console.warn(`[Runtime] Quiz not found: ${e}`);return}const i=t===n.correctAnswer,r=this.state.quizScores[e]||{score:0,maxScore:1,attempts:0};this.state.quizScores[e]={score:i?1:0,maxScore:1,attempts:r.attempts+1},await this.fireTrigger({type:"quizSubmit",quizId:e});const s=n.feedback;this.renderFeedback(i?s.correct:s.incorrect,i?"correct":"incorrect"),this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)&&this.state.mandatoryCompleted.push(e),this.persistState(),this.reportScore()}async submitGenericQuiz(e,t){const n=this.state.quizScores[e]||{score:0,maxScore:1,attempts:0};if(this.state.quizScores[e]={score:t,maxScore:1,attempts:n.attempts+1},await this.fireTrigger({type:"quizSubmit",quizId:e}),this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)){this.state.mandatoryCompleted.push(e);const i=document.getElementById(`mandatory-badge-${e}`);i&&(i.textContent="✓ COMPLETED",i.style.background="#052e16",i.style.color="#4ade80",i.style.borderColor="#166534")}this.persistState(),this.reportScore()}toggleSidebar(){this.sidebarCollapsed=!this.sidebarCollapsed,this.applySidebarState();try{sessionStorage.setItem("cf-sidebar-collapsed",this.sidebarCollapsed?"1":"0")}catch{}}applySidebarState(){const e=document.getElementById("cf-sidebar"),t=document.getElementById("cf-sidebar-toggle");e&&e.classList.toggle("sidebar-collapsed",this.sidebarCollapsed),t&&t.setAttribute("aria-expanded",this.sidebarCollapsed?"false":"true")}renderSidebar(){if(!document.getElementById("cf-sidebar"))return;const e=document.getElementById("cf-sidebar-progress-text"),t=document.getElementById("cf-sidebar-progress-bar"),n=document.getElementById("cf-sidebar-menu");if(!e||!t||!n)return;const i=this.state.visitedSlides.filter(Boolean).length,r=Math.round(i/this.course.slides.length*100);e.textContent=`${r}% COMPLETE`,t.style.width=`${r}%`,n.innerHTML="",this.course.slides.forEach((s,o)=>{const l=document.createElement("div");l.className="cf-rt-menu-item";const c=o===this.state.currentSlide,a=!!this.state.visitedSlides[o],u=this.areMandatoryItemsComplete(s);let h=!1;if(s.locked)for(let v=0;v<o;v++){const g=this.course.slides[v],m=!!this.state.visitedSlides[v],p=this.areMandatoryItemsComplete(g);if(!m||!p){h=!0;break}}c&&l.classList.add("active"),h?l.classList.add("locked-slide"):a&&u?l.classList.add("completed"):a||l.classList.add("locked"),l.onclick=()=>this.goToSlide(o);const d=document.createElement("div");d.className="cf-rt-menu-item-icon",h&&(d.innerHTML='<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: #a1a1aa;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>');const f=document.createElement("div");f.className="cf-rt-menu-item-title",f.textContent=s.title||`Slide ${o+1}`,l.appendChild(d),l.appendChild(f),n.appendChild(l)})}areMandatoryItemsComplete(e){for(const t of e.layers)for(const n of t.components)if(this.mandatoryIds.has(n.id)&&!this.state.mandatoryCompleted.includes(n.id))return!1;return!0}markMandatoryComplete(e){if(this.mandatoryIds.has(e)&&!this.state.mandatoryCompleted.includes(e)){this.state.mandatoryCompleted.push(e),this.persistState();const t=document.getElementById(`mandatory-badge-${e}`);t&&(t.textContent="✓ COMPLETED",t.style.background="#052e16",t.style.color="#4ade80",t.style.borderColor="#166534")}}calculateScore(){const e=new Set(["quiz","true_false","fill_blanks","multi_select","matching"]);let t=0,n=0;for(const r of this.course.slides)for(const s of r.layers)for(const o of s.components)if(e.has(o.type)){const l=o.marks,c=typeof l=="number"&&l>0?l:1;t+=c;const a=this.state.quizScores[o.id];if(a){const u=typeof a.maxScore=="number"&&a.maxScore>0?a.maxScore:1,h=Math.max(0,Math.min(1,a.score/u));n+=c*h}}if(t===0)return{raw:100,max:100,pct:100};const i=Math.round(n/t*100);return{raw:n,max:t,pct:i}}reportScore(){if(!this.scorm.isConnected)return;const{pct:e}=this.calculateScore();this.scorm.setValue("cmi.core.score.raw",String(e)),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit()}checkCompletion(e=!1){if(!e)return;const t=[...this.mandatoryIds].every(i=>this.state.mandatoryCompleted.includes(i)),n=this.state.visitedSlides.every(i=>i===!0);if(t&&n){const{raw:i,max:r,pct:s}=this.calculateScore(),o=this.lmsMasteryScore??this.course.policy?.passingScore??0,l=s>=o;let c;if(l)c="passed";else if(e)c="failed";else return;this.scorm.isConnected&&(this.scorm.setValue("cmi.core.lesson_status",c),this.scorm.setValue("cmi.core.score.raw",String(s)),this.scorm.setValue("cmi.core.score.max","100"),this.scorm.setValue("cmi.core.score.min","0"),this.scorm.commit()),console.info(`[Runtime] Course marked as ${c} — ${i}/${r} marks (${s}%, pass mark: ${o}%, source: ${this.lmsMasteryScore!==null?"LMS":"course policy"}).`)}}persistState(){if(this.state.elapsedTime=Math.round((Date.now()-this.startTime)/1e3),!this.scorm.isConnected)return;const e=Yu(this.state,this.course.variables),t=this.scorm.setValue("cmi.suspend_data",e);this.scorm.setValue("cmi.core.lesson_location",String(this.state.currentSlide));const n=this.state.elapsedTime,i=Math.floor(n/3600),r=Math.floor(n%3600/60),s=n%60,o=`${String(i).padStart(4,"0")}:${String(r).padStart(2,"0")}:${String(s).padStart(2,"0")}.00`;this.scorm.setValue("cmi.core.session_time",o);const l=this.scorm.commit();console.debug(`[Runtime] persistState: suspend_data=${e.length}ch, slide=${this.state.currentSlide}, sdOk=${t}, committed=${l}`)}showAudioUnlockOverlay(){if(document.getElementById("cf-audio-unlock"))return;const e=document.createElement("div");e.id="cf-audio-unlock",e.style.cssText=`
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(5px);
      display: flex; align-items: center; justify-content: center;
      flex-direction: column; color: white; font-family: sans-serif;
    `;const t=document.createElement("button");t.innerHTML="▶ Start Course / Enable Audio",t.style.cssText=`
      background: #c0392b; color: white; border: none;
      padding: 16px 32px; font-size: 18px; font-weight: bold;
      border-radius: 8px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      transition: transform 0.2s, background 0.2s;
    `,t.onmouseover=()=>t.style.background="#8b1a1a",t.onmouseout=()=>t.style.background="#c0392b",t.addEventListener("click",()=>{this.bgAudioElement&&this.bgAudioElement.play().catch(i=>console.warn("Still blocked after interaction:",i)),e.remove()}),e.appendChild(t);const n=document.createElement("p");n.textContent="Your browser requires you to click before audio can play.",n.style.cssText="margin-top: 16px; font-size: 14px; color: #a1a1aa;",e.appendChild(n),document.body.appendChild(e)}getContrastColor(e){if(!e)return"#ffffff";if(e.indexOf("gradient")!==-1){const r=e.match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}/);if(r)e=r[0];else return"#ffffff"}if(e[0]!=="#")return"#ffffff";let t=0,n=0,i=0;if(e.length===4)t=parseInt(e[1]+e[1],16),n=parseInt(e[2]+e[2],16),i=parseInt(e[3]+e[3],16);else if(e.length===7)t=parseInt(e.substring(1,3),16),n=parseInt(e.substring(3,5),16),i=parseInt(e.substring(5,7),16);else return"#ffffff";return(t*299+n*587+i*114)/1e3>=128?"#111112":"#ffffff"}renderSlide(e){const t=this.course.slides[e];if(!t)return;const n=document.getElementById("cf-slide-container");if(!n)return;let i="#18181b";const r=t.background;r?r.type==="color"&&r.value?(i=r.value,r.value.indexOf("gradient")!==-1?(n.style.backgroundImage=r.value,n.style.backgroundColor="transparent"):(n.style.backgroundColor=r.value,n.style.backgroundImage="none")):r.type==="image"&&r.value&&(n.style.backgroundColor="#18181b",n.style.backgroundImage=`url("${r.value}")`,n.style.backgroundSize="cover",n.style.backgroundPosition="center"):(n.style.backgroundColor="#18181b",n.style.backgroundImage="none"),n.style.color=this.getContrastColor(i);const s=t.bgAudio,o=s?s.src||s.url:null,l=()=>{this.bgAudioElement&&this.bgAudioElement.play().catch(c=>{console.warn("Background audio play blocked:",c),c.name==="NotAllowedError"&&this.showAudioUnlockOverlay()})};if(o){this.bgAudioElement||(this.bgAudioElement=document.createElement("audio"),this.bgAudioElement.loop=!0);const c=new URL(o,window.location.href).href;this.bgAudioElement.src!==c&&(this.bgAudioElement.pause(),this.bgAudioElement.src=c,this.bgAudioElement.currentTime=0)}else this.bgAudioElement&&(this.bgAudioElement.pause(),this.bgAudioElement.removeAttribute("src"),this.bgAudioElement.load());this.bgAudioPausedByMedia=!1,this.bgAudioElement&&this.bgAudioElement.src&&l(),n.innerHTML="";for(const c of t.layers){const a=document.createElement("div");a.className="cf-rt-layer",a.id=`layer-${c.id}`,a.dataset.layerId=c.id;const u=this.state.layerVisibility[c.id]??c.visible;a.style.display=u?"block":"none";for(const h of c.components){const d=this.renderComponent(h);d&&a.appendChild(d)}n.appendChild(a)}this.updateNavUI(e)}getEmbeddableVideoSrc(e,t){if(!e||t!=="youtube"&&t!=="vimeo")return e;try{const n=new URL(e,window.location.href),i=n.hostname.replace(/^www\./,"").toLowerCase(),r=n.pathname.replace(/^\/+/,"");if(t==="youtube"){let s="";if(i==="youtu.be"?s=r.split("/")[0]:r==="watch"?s=n.searchParams.get("v")||"":(r.startsWith("embed/")||r.startsWith("shorts/")||r.startsWith("live/"))&&(s=r.split("/")[1]||""),/^[A-Za-z0-9_-]{11}$/.test(s))return`https://www.youtube.com/embed/${s}?rel=0`}if(t==="vimeo"){const s=r.match(/\d+/);if(s)return`https://player.vimeo.com/video/${s[0]}`}}catch{return e}return e}getAnimationFrames(e){switch(e){case"fade-in":return[{opacity:0},{opacity:1}];case"fade-in-up":return[{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"translateY(0)"}];case"slide-in-left":return[{opacity:0,transform:"translateX(-30px)"},{opacity:1,transform:"translateX(0)"}];case"slide-in-right":return[{opacity:0,transform:"translateX(30px)"},{opacity:1,transform:"translateX(0)"}];case"slide-in-up":return[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"translateY(0)"}];case"slide-in-down":return[{opacity:0,transform:"translateY(-30px)"},{opacity:1,transform:"translateY(0)"}];case"zoom-in":return[{opacity:0,transform:"scale(0.95)"},{opacity:1,transform:"scale(1)"}];case"zoom-out":return[{opacity:0,transform:"scale(1.05)"},{opacity:1,transform:"scale(1)"}];case"flip-in":return[{opacity:0,transform:"perspective(400px) rotateX(90deg)"},{opacity:1,transform:"perspective(400px) rotateX(0deg)"}];case"bounce-in":return[{opacity:0,transform:"scale(0.3)"},{opacity:1,transform:"scale(1.05)",offset:.5},{opacity:1,transform:"scale(0.9)",offset:.7},{opacity:1,transform:"scale(1)"}];default:return null}}applyComponentAnimation(e,t,n){if(!t||t==="none"){e.style.opacity="1";return}const i=this.getAnimationFrames(t);if(!i){e.style.opacity="1";return}const r=Math.max(0,n||0)*1e3;e.style.opacity="0",requestAnimationFrame(()=>{if(typeof e.animate=="function"){const s=e.animate(i,{duration:600,delay:r,easing:"ease-out",fill:"forwards"});s.onfinish=()=>{e.style.opacity="1"},s.oncancel=()=>{e.style.opacity="1"}}else e.style.animationDelay=`${n||0}s`,e.classList.add(`animate-${t}`),setTimeout(()=>{e.style.opacity="1"},r+650)})}renderComponent(e){const t=document.createElement("div"),n=e.animation||"none";t.className="cf-rt-component",t.id=`comp-${e.id}`;const i=e.animationDelay||0,r=e.blockFormat;if(r){if(r.bgColor&&r.bgColor!=="none"){const s=r.bgOpacity!==void 0?r.bgOpacity:1;let o=r.bgColor.replace("#","");o.length===3&&(o=o.split("").map(u=>u+u).join(""));let l=255,c=255,a=255;o.length===6&&(l=parseInt(o.substring(0,2),16),c=parseInt(o.substring(2,4),16),a=parseInt(o.substring(4,6),16)),t.style.background=`rgba(${l},${c},${a},${s})`}r.bgImage&&(t.style.backgroundImage=`url('${r.bgImage}')`,t.style.backgroundSize=r.bgImageSize||"cover",t.style.backgroundPosition="center",t.style.backgroundRepeat="no-repeat"),(r.paddingV!==void 0||r.paddingH!==void 0)&&(t.style.padding=`${r.paddingV??10}px ${r.paddingH??12}px`),r.borderRadius!==void 0&&(t.style.borderRadius=`${r.borderRadius}px`),r.borderWidth&&r.borderWidth>0&&(t.style.border=`${r.borderWidth}px solid ${r.borderColor||"#e8c8c8"}`),r.width&&r.width!=="100%"&&(t.style.width=r.width,t.style.marginLeft="auto",t.style.marginRight="auto"),r.minHeight&&r.minHeight>0&&(t.style.minHeight=`${r.minHeight}px`)}switch(e.type){case"text":{const s=document.createElement("div");s.className="cf-rt-text",s.innerHTML=e.content,t.appendChild(s);break}case"heading":{const s=`h${e.level||2}`,o=document.createElement(s);o.className="cf-rt-heading",o.innerHTML=e.content,t.appendChild(o);break}case"image":{t.style.textAlign="center";const s=document.createElement("img");if(s.className="cf-rt-image",s.src=e.src,s.alt=e.alt||"",s.loading="lazy",s.style.width=e.width||"100%",t.appendChild(s),e.caption){const o=document.createElement("div");o.style.marginTop="8px",o.style.fontSize="14px",o.style.color="#a1a1aa",o.textContent=e.caption,t.appendChild(o)}break}case"image-hotspot":{t.style.position="relative",t.style.display="inline-block",t.style.width="100%";const s=document.createElement("img");s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.display="block",t.appendChild(s);let o=null,l=null;const c=()=>{l&&(l.remove(),l=null),o=null};(e.hotspots||[]).forEach(a=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${a.x}%`,u.style.top=`${a.y}%`,u.style.width="24px",u.style.height="24px",u.style.backgroundColor="#b91c1c",u.style.borderRadius="50%",u.style.border="2px solid white",u.style.transform="translate(-50%, -50%)",u.style.cursor="pointer",u.style.zIndex="10",u.onclick=h=>{if(h.stopPropagation(),o===a.id)c();else{c(),o=a.id,l=document.createElement("div"),l.style.position="absolute",l.style.top=`${a.y}%`,l.style.left=`${a.x}%`,l.style.transform=`translate(${a.x>50?"-105%":"5%"}, ${a.y>50?"-105%":"5%"})`,l.style.background=a.popupColor||"#000",l.style.border="1px solid #404040",l.style.color="#fff",l.style.padding="1rem",l.style.borderRadius="6px",l.style.zIndex="50",l.style.minWidth="250px",l.style.maxWidth="300px";const d=document.createElement("div");d.style.display="flex",d.style.justifyContent="space-between",d.style.alignItems="center",d.style.marginBottom="0.5rem";const f=document.createElement("h4");f.style.margin="0",f.style.fontSize="1.1rem",f.textContent=a.title;const v=document.createElement("button");v.textContent="X",v.style.background="transparent",v.style.border="none",v.style.color="#a3a3a3",v.style.cursor="pointer",v.onclick=c,d.appendChild(f),d.appendChild(v);const g=document.createElement("p");g.style.margin="0",g.style.fontSize="0.9rem",g.style.lineHeight="1.5",g.textContent=a.content,l.appendChild(d),l.appendChild(g),t.appendChild(l)}},t.appendChild(u)});break}case"360-image-hotspot":{t.style.position="relative",t.style.display="block",t.style.width="100%",t.style.borderRadius="8px",t.style.overflow="hidden";const s=document.createElement("div");s.style.width="100%",s.style.height="400px",s.style.position="relative",s.style.background="#000000",s.style.cursor="grab",t.appendChild(s);const o=document.createElement("button");o.type="button",o.style.position="absolute",o.style.top="12px",o.style.right="12px",o.style.background="rgba(0,0,0,0.6)",o.style.border="1px solid rgba(255,255,255,0.15)",o.style.color="#fff",o.style.borderRadius="4px",o.style.width="32px",o.style.height="32px",o.style.cursor="pointer",o.style.zIndex="30",o.style.display="flex",o.style.alignItems="center",o.style.justifyContent="center",o.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',s.appendChild(o);let l=0,c=!1,a=0,u=0;o.onclick=P=>{P.stopPropagation(),l=0};const h=new Nl,d=new It(75,1,1,1100),f=new zu({antialias:!0,alpha:!0});f.setPixelRatio(Math.min(window.devicePixelRatio,2)),f.setSize(800,400),s.appendChild(f.domElement);const v=new ql(500,60,40);v.scale(-1,1,1);const g=new zr({color:2236962,side:2}),m=new Ht(v,g);h.add(m);const p=new hc,y=e.src||e.imageUrl||"";y&&p.load(y,P=>{g.color.setHex(16777215),g.map=P,g.needsUpdate=!0});const x=P=>{c=!0,a=P.clientX,P.clientY,u=l,s.style.cursor="grabbing"},S=P=>{if(!c)return;const X=P.clientX-a;l=u-X*.15},C=()=>{c=!1,s.style.cursor="grab"};s.addEventListener("mousedown",x),window.addEventListener("mousemove",S),window.addEventListener("mouseup",C);const A=P=>{P.touches.length===1&&(c=!0,a=P.touches[0].clientX,P.touches[0].clientY,u=l)},T=P=>{if(!c||P.touches.length!==1)return;const X=P.touches[0].clientX-a;l=u-X*.2};s.addEventListener("touchstart",A),window.addEventListener("touchmove",T,{passive:!0}),window.addEventListener("touchend",C);let _=null,M=null;const W=()=>{M&&(M.remove(),M=null),_=null};let R;const z=e.hotspots||[],$={};z.forEach(P=>{const X=document.createElement("button");X.type="button",X.setAttribute("aria-label",P.title||"Hotspot"),X.style.position="absolute",X.style.width="24px",X.style.height="24px",X.style.backgroundColor=P.popupColor||"#b91c1c",X.style.borderRadius="50%",X.style.border="2px solid white",X.style.transform="translate(-50%, -50%)",X.style.cursor="pointer",X.style.zIndex="20",X.style.padding="0",X.style.display="none",X.onclick=j=>{if(j.stopPropagation(),_===P.id){W();return}W(),_=P.id,M=document.createElement("div"),M.style.position="absolute",M.style.bottom="16px",M.style.left="50%",M.style.transform="translateX(-50%)",M.style.minWidth="260px",M.style.maxWidth="340px",M.style.background=P.popupColor||"#000000",M.style.border="1px solid rgba(255,255,255,0.15)",M.style.color="#fff",M.style.padding="12px 16px",M.style.borderRadius="6px",M.style.zIndex="40",M.style.boxShadow="0 8px 24px rgba(0,0,0,0.4)";const Q=document.createElement("div");Q.style.display="flex",Q.style.justifyContent="space-between",Q.style.alignItems="center",Q.style.marginBottom="0.4rem";const se=document.createElement("h4");se.style.margin="0",se.style.fontSize="0.95rem",se.style.fontWeight="bold",se.textContent=P.title||"Hotspot";const me=document.createElement("button");me.type="button",me.innerHTML="&times;",me.style.background="transparent",me.style.border="none",me.style.color="#a3a3a3",me.style.fontSize="18px",me.style.cursor="pointer",me.onclick=W,Q.appendChild(se),Q.appendChild(me);const be=document.createElement("p");be.style.margin="0",be.style.fontSize="0.8rem",be.style.opacity="0.85",be.style.lineHeight="1.45",be.style.whiteSpace="pre-wrap",be.textContent=P.content||"",M.appendChild(Q),M.appendChild(be),s.appendChild(M)},s.appendChild(X),$[P.id]=X});const H=()=>{R=requestAnimationFrame(H);const P=Ri.degToRad(90),X=Ri.degToRad(l),j=new V;j.x=Math.sin(P)*Math.cos(X),j.y=Math.cos(P),j.z=Math.sin(P)*Math.sin(X),d.lookAt(j),f.render(h,d);const Q=s.clientWidth,se=400;z.forEach(me=>{const be=$[me.id];if(!be)return;const De=Ri.degToRad(90-me.pitch),q=Ri.degToRad(me.yaw),ie=new V;if(ie.x=Math.sin(De)*Math.cos(q),ie.y=Math.cos(De),ie.z=Math.sin(De)*Math.sin(q),ie.multiplyScalar(500),ie.project(d),ie.z>1)be.style.display="none";else{be.style.display="block";const ye=(ie.x*.5+.5)*Q,he=(ie.y*-.5+.5)*se;be.style.left=`${ye}px`,be.style.top=`${he}px`}})};H();const k=new ResizeObserver(P=>{for(const X of P){const j=X.contentRect.width||s.clientWidth;j>0&&(d.aspect=j/400,d.updateProjectionMatrix(),f.setSize(j,400))}});k.observe(s);const D=new MutationObserver(()=>{document.body.contains(s)||(cancelAnimationFrame(R),k.disconnect(),window.removeEventListener("mousemove",S),window.removeEventListener("mouseup",C),window.removeEventListener("touchmove",T),window.removeEventListener("touchend",C),v.dispose(),g.map&&g.map.dispose(),g.dispose(),f.dispose(),D.disconnect())});D.observe(document.body,{childList:!0,subtree:!0});break}case"canvas":{const s={"arrow-right":{type:"path",d:"M10,30 L65,30 L65,15 L90,50 L65,85 L65,70 L10,70 Z"},"arrow-up":{type:"path",d:"M30,90 L30,45 L15,45 L50,10 L85,45 L70,45 L70,90 Z"},star:{type:"polygon",points:"50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35"},hexagon:{type:"polygon",points:"50,2 93,26 93,74 50,98 7,74 7,26"},diamond:{type:"polygon",points:"50,2 98,50 50,98 2,50"},pentagon:{type:"polygon",points:"50,3 97,36 79,95 21,95 3,36"},"speech-bubble":{type:"path",d:"M10,10 Q10,2 18,2 L82,2 Q90,2 90,10 L90,62 Q90,70 82,70 L38,70 L20,88 L24,70 L18,70 Q10,70 10,62 Z"},banner:{type:"path",d:"M5,20 L95,20 Q98,50 95,80 L5,80 Q2,50 5,20 Z"}},o=document.createElement("div");o.style.position="relative",o.style.width="100%",o.style.minHeight="420px",o.style.aspectRatio=e.aspectRatio||"16 / 10",o.style.overflow="hidden",o.style.zIndex="1",o.style.borderRadius="12px",o.style.background=e.canvasBg||"#ffffff",o.style.boxShadow="inset 0 0 0 1px rgba(17,24,39,0.06)";const l=new ResizeObserver(a=>{if(!o.isConnected){l.disconnect();return}for(const u of a){const h=(u.contentRect.width||o.clientWidth)/1e3;o.style.setProperty("--canvas-scale",String(h))}});l.observe(o);const c=(a,u)=>{if(!a.text||!a.text.trim())return;const h=m=>{const p=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(m||"");if(!p)return"#111827";const y=parseInt(p[1],16),x=parseInt(p[2],16),S=parseInt(p[3],16);return y*.299+x*.587+S*.114>150?"#111827":"#ffffff"};let d="default";a.type==="circle"?d="circle":a.type==="triangle"?d="triangle":a.type==="arrow-up"&&(d="narrow");const f={default:{width:"78%",height:"52%",top:"50%"},circle:{width:"66%",height:"52%",top:"50%"},triangle:{width:"62%",height:"38%",top:"62%"},narrow:{width:"58%",height:"42%",top:"52%"}},v=f[d]||f.default,g=document.createElement("div");g.style.position="absolute",g.style.left="50%",g.style.top=v.top,g.style.transform="translate(-50%, -50%)",g.style.width=v.width,g.style.height=v.height,g.style.display="flex",g.style.alignItems="center",g.style.justifyContent="center",g.style.textAlign="center",g.style.overflow="hidden",g.style.color=h(a.color),g.style.fontFamily="'DM Sans', 'Roboto', sans-serif",g.style.fontSize="calc(var(--canvas-scale, 1) * 13px)",g.style.fontWeight="700",g.style.lineHeight="1.2",g.style.whiteSpace="pre-wrap",g.style.wordBreak="break-word",g.style.pointerEvents="none",g.style.zIndex="2",g.textContent=a.text,u.appendChild(g)};[...e.items||[]].sort((a,u)=>(a.zIndex||0)-(u.zIndex||0)).forEach(a=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${a.x}%`,u.style.top=`${a.y}%`,u.style.width=`${a.w}%`,u.style.height=`${a.h}%`,u.style.zIndex=String(a.zIndex||0),u.style.boxSizing="border-box",u.style.pointerEvents="none",u.style.transform=`rotate(${a.rotation||0}deg)`,u.style.transformOrigin="50% 50%";const h=a.strokeWidth||0,d=a.strokeColor||"#111827",f=a.borderStyle||"solid";if(a.opacity!==void 0&&(u.style.opacity=String(a.opacity/100)),a.shadowColor&&a.shadowColor!=="transparent"){const g=`${a.shadowOffsetX||0}px ${a.shadowOffsetY||0}px ${a.shadowBlur||0}px ${a.shadowColor}`;u.style.filter=`drop-shadow(${g})`}if(a.type==="line"){const g=`cf-line-arrow-${a.id||Math.random().toString(36).slice(2)}`,m=document.createElementNS("http://www.w3.org/2000/svg","svg");if(m.setAttribute("viewBox","0 0 100 100"),m.setAttribute("preserveAspectRatio","none"),m.setAttribute("width","100%"),m.setAttribute("height","100%"),m.style.display="block",m.style.overflow="visible",a.arrowStart||a.arrowEnd){const y=document.createElementNS("http://www.w3.org/2000/svg","defs"),x=document.createElementNS("http://www.w3.org/2000/svg","marker");x.setAttribute("id",g),x.setAttribute("markerWidth","8"),x.setAttribute("markerHeight","8"),x.setAttribute("refX","7"),x.setAttribute("refY","4"),x.setAttribute("orient","auto-start-reverse"),x.setAttribute("markerUnits","strokeWidth");const S=document.createElementNS("http://www.w3.org/2000/svg","path");S.setAttribute("d","M0,0 L8,4 L0,8 Z"),S.setAttribute("fill",d),x.appendChild(S),y.appendChild(x),m.appendChild(y)}const p=document.createElementNS("http://www.w3.org/2000/svg","line");p.setAttribute("x1",String(a.x1??0)),p.setAttribute("y1",String(a.y1??50)),p.setAttribute("x2",String(a.x2??100)),p.setAttribute("y2",String(a.y2??50)),p.setAttribute("stroke",d),p.setAttribute("stroke-width",String(h||1.5)),p.setAttribute("vector-effect","non-scaling-stroke"),f==="dashed"?p.setAttribute("stroke-dasharray","5,5"):f==="dotted"&&p.setAttribute("stroke-dasharray","2,2"),a.arrowEnd&&p.setAttribute("marker-end",`url(#${g})`),a.arrowStart&&p.setAttribute("marker-start",`url(#${g})`),m.appendChild(p),u.appendChild(m)}else if(a.type==="rect"||a.type==="circle"){const g=document.createElement("div");g.style.width="100%",g.style.height="100%",g.style.background=a.color||"#3b82f6";let m="4px";a.type==="circle"?m="50%":a.borderRadius!==void 0&&(m=`${a.borderRadius}%`),g.style.borderRadius=m,h>0?g.style.border=`${h}px ${f} ${d}`:g.style.border="1px solid rgba(17, 24, 39, 0.08)",g.style.boxSizing="border-box",u.appendChild(g),c(a,u)}else if(a.type==="triangle"||s[a.type]){const g=a.type==="triangle"?{type:"polygon",points:"50,0 100,100 0,100"}:s[a.type],m=document.createElementNS("http://www.w3.org/2000/svg","svg");m.setAttribute("viewBox","0 0 100 100"),m.setAttribute("preserveAspectRatio","none"),m.setAttribute("width","100%"),m.setAttribute("height","100%"),m.style.display="block";const p=h>0,y=x=>{p?(x.setAttribute("stroke",d),x.setAttribute("stroke-width",String(h)),x.setAttribute("vector-effect","non-scaling-stroke"),f==="dashed"?x.setAttribute("stroke-dasharray","5,5"):f==="dotted"&&x.setAttribute("stroke-dasharray","2,2")):x.setAttribute("stroke","none")};if(g.type==="polygon"){const x=document.createElementNS("http://www.w3.org/2000/svg","polygon");x.setAttribute("points",g.points),x.setAttribute("fill",a.color||"#3b82f6"),y(x),m.appendChild(x)}else{const x=document.createElementNS("http://www.w3.org/2000/svg","path");x.setAttribute("d",g.d),x.setAttribute("fill",a.color||"#3b82f6"),y(x),m.appendChild(x)}u.appendChild(m),c(a,u)}else if(a.type==="image"){const g=document.createElement("img");g.style.width="100%",g.style.height="100%",g.style.objectFit="contain",g.style.display="block",h>0&&(g.style.border=`${h}px ${f} ${d}`,g.style.boxSizing="border-box"),g.src=a.src||"",g.alt="Canvas element",u.appendChild(g)}else if(a.type==="text"){if(u.style.height=`${a.h||20}%`,u.style.paddingTop="0px",(a.boxBgOpacity||0)>0&&a.boxBg){const m=a.boxBg.replace("#",""),p=parseInt(m.substring(0,2),16),y=parseInt(m.substring(2,4),16),x=parseInt(m.substring(4,6),16),S=(a.boxBgOpacity||0)/100;u.style.background=`rgba(${p},${y},${x},${S})`,u.style.borderRadius=`${a.boxBorderRadius??4}px`}h>0&&(u.style.border=`${h}px ${f} ${d}`);const g=document.createElement("div");g.style.width="100%",g.style.minHeight="100%",g.style.color=a.color||"#111827",g.style.fontSize=`calc(var(--canvas-scale, 1) * ${a.fontSize||16}px)`,g.style.fontFamily=!a.fontFamily||a.fontFamily==="inherit"?"'DM Sans', 'Roboto', sans-serif":a.fontFamily,g.style.fontWeight=a.fontWeight||"normal",g.style.fontStyle=a.fontStyle||"normal",g.style.textDecoration=a.textDecoration||"none",g.style.textAlign=a.textAlign||"left",g.style.lineHeight=String(a.lineHeight||1.5),g.style.letterSpacing=`calc(var(--canvas-scale, 1) * ${a.letterSpacing||0}px)`,g.style.whiteSpace="pre-wrap",g.style.wordBreak="break-word",g.style.overflow="visible",g.style.background="transparent",g.style.border="none",g.style.padding="0 6px",g.style.margin="0",a.contentHtml?(g.innerHTML=a.contentHtml,g.querySelectorAll("p").forEach(m=>{const p=m;p.style.margin=p.style.margin||"0"}),g.querySelectorAll("ul, ol").forEach(m=>{const p=m;p.style.whiteSpace="normal",p.style.marginTop=p.style.marginTop||"0",p.style.marginBottom=p.style.marginBottom||"6px"}),g.querySelectorAll("li").forEach(m=>{m.style.display="list-item"})):g.textContent=a.text||"",u.appendChild(g)}const v=u.firstElementChild;v&&this.applyComponentAnimation(v,a.animation||"none",a.animationDelay||0),o.appendChild(u)}),t.appendChild(o);break}case"scenario":{const s=Array.isArray(e.slides)?e.slides:[],o=s.filter(f=>!f.isErrorSlide),l=o.length>0?o:[{id:`${e.id}-scene-1`,isErrorSlide:!1,imageSrc:"",dialogues:[]}],c=s.find(f=>f.isErrorSlide)??{id:`${e.id}-error`,isErrorSlide:!0,imageSrc:"",dialogues:[{id:`${e.id}-restart`,text:"Try again",x:50,y:75,action:"restart"}]},a=[...l,c];let u=0;const h={next:{interactive:!0},error:{interactive:!0},restart:{interactive:!0},static:{interactive:!1}},d=()=>{t.innerHTML="";const f=a[u],v=!!f?.isErrorSlide,g=document.createElement("div");g.style.background="#0f0f0f",g.style.border=`1px solid ${v?"#7f1d1d":"#991b1b"}`,g.style.borderRadius="12px",g.style.overflow="hidden",g.style.boxShadow="0 24px 50px rgba(0,0,0,0.22)";const m=document.createElement("div");m.style.display="flex",m.style.alignItems="center",m.style.justifyContent="space-between",m.style.gap="12px",m.style.padding="12px 16px",m.style.background="#171717",m.style.borderBottom="1px solid #262626";const p=document.createElement("div");p.style.color="#ffffff",p.style.fontSize="0.78rem",p.style.fontWeight="700",p.style.letterSpacing="0.08em",p.style.textTransform="uppercase",p.textContent=v?"Scenario Error Slide":`Scenario Scene ${Math.min(u+1,l.length)} / ${l.length}`,m.appendChild(p);const y=document.createElement("div");y.style.color=v?"#fca5a5":"#9ca3af",y.style.fontSize="0.72rem",y.textContent=v?"Use restart to return to the opening scene.":"Select a dialogue box to progress through the scenario.",m.appendChild(y),g.appendChild(m);const x=document.createElement("div");if(x.style.position="relative",x.style.width="100%",x.style.minHeight="360px",x.style.aspectRatio="16 / 9",x.style.background=f?.imageSrc?`linear-gradient(rgba(0,0,0,0.22), rgba(0,0,0,0.38)), url('${f.imageSrc}') center / cover no-repeat`:v?"linear-gradient(140deg, #200909 0%, #451010 55%, #120404 100%)":"linear-gradient(140deg, #111827 0%, #1f2937 45%, #111111 100%)",x.style.overflow="hidden",!f?.imageSrc){const S=document.createElement("div");S.style.position="absolute",S.style.inset="0",S.style.display="flex",S.style.flexDirection="column",S.style.alignItems="center",S.style.justifyContent="center",S.style.gap="10px",S.style.color=v?"#fca5a5":"#d1d5db",S.style.textAlign="center",S.style.padding="24px";const C=document.createElement("div");C.style.fontSize="1rem",C.style.fontWeight="700",C.textContent=v?"Error scene background missing":"Scenario background missing",S.appendChild(C);const A=document.createElement("div");A.style.fontSize="0.82rem",A.style.maxWidth="360px",A.style.lineHeight="1.55",A.textContent="This scenario still works in preview and SCORM export, but adding a background image will make the interaction feel complete.",S.appendChild(A),x.appendChild(S)}if(v){const S=document.createElement("div");S.style.position="absolute",S.style.inset="0",S.style.background="rgba(127,29,29,0.18)",S.style.pointerEvents="none",x.appendChild(S)}(Array.isArray(f?.dialogues)?f.dialogues:[]).forEach(S=>{const C=(h[S.action]??h.next).interactive,A=document.createElement("button");A.type="button",A.style.position="absolute",A.style.left=`${S.x}%`,A.style.top=`${S.y}%`,A.style.transform="translate(-50%, -50%)",A.style.minWidth="140px",A.style.maxWidth="220px",A.style.padding="12px 14px",A.style.borderRadius="12px",A.style.border="1.5px solid rgba(255,255,255,0.26)",A.style.background="rgba(17,24,39,0.74)",A.style.boxShadow="0 14px 32px rgba(0,0,0,0.24)",A.style.cursor=C?"pointer":"default",A.style.textAlign="left",A.style.backdropFilter="blur(4px)",A.style.opacity=C?"1":"0.94",C||(A.disabled=!0);const T=document.createElement("div");T.style.color="#f3f4f6",T.style.fontSize="0.82rem",T.style.fontWeight="600",T.style.lineHeight="1.45",T.style.whiteSpace="pre-wrap",T.textContent=S.text||"Continue",A.appendChild(T),C&&A.addEventListener("click",()=>{S.action==="error"?u=a.length-1:S.action==="restart"?u=0:u=Math.min(u+1,l.length-1),d()}),x.appendChild(A)}),g.appendChild(x),t.appendChild(g)};d();break}case"tabs":{const s=e.tabs||[];if(s.length===0)break;let o=0;const l=()=>{t.innerHTML="";const c=document.createElement("div");c.style.cssText="background:white;border-radius:12px;border:1px solid #EAD0D0;padding:1.5rem 3.5rem;box-shadow:0 4px 12px rgba(139,26,26,0.05);position:relative;display:flex;flex-direction:column;";const a=document.createElement("div");a.style.cssText="display:flex;gap:0.5rem;border-bottom:1px solid #EAD0D0;margin-bottom:1rem;overflow-x:auto;padding-bottom:0.5rem;",s.forEach((p,y)=>{const x=document.createElement("button");x.textContent=p.title||`Tab ${y+1}`,x.style.cssText=`padding:0.5rem 1rem;cursor:pointer;font-weight:${y===o?600:400};color:${y===o?"#8B1A1A":"#666666"};border:none;background:transparent;border-bottom:${y===o?"2px solid #8B1A1A":"2px solid transparent"};white-space:nowrap;font-family:inherit;font-size:1rem;`,x.onclick=()=>{o=y,l()},a.appendChild(x)}),c.appendChild(a);const u=document.createElement("div");u.style.cssText="background:#FDF8F8;border-radius:8px;padding:1.5rem;border:1px solid #F0E0E0;";const h=s[o],d=document.createElement("h3");d.style.cssText="margin:0 0 1rem 0;color:#1A0A0A;font-size:1.25rem;",d.textContent=h.title||"",u.appendChild(d);const f=document.createElement("div");if(f.style.cssText="display:flex;gap:1.5rem;flex-direction:column;",h.image){const p=document.createElement("div");p.style.cssText="width:100%;max-width:300px;margin:0 auto;";const y=document.createElement("img");y.src=h.image,y.style.cssText="width:100%;border-radius:8px;object-fit:contain;max-height:200px;",p.appendChild(y),f.appendChild(p)}if(h.content){const p=document.createElement("div");p.style.cssText="line-height:1.6;color:#333333;",p.innerHTML=h.content,f.appendChild(p)}u.appendChild(f),c.appendChild(u);const v=document.createElement("button");v.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><polyline points="15 18 9 12 15 6"></polyline></svg>',v.disabled=o===0,v.style.cssText=`position:absolute;left:1rem;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:none;background:${o===0?"#F5F0EE":"#8B1A1A"};color:${o===0?"#C4A0A0":"white"};cursor:${o===0?"not-allowed":"pointer"};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.1);z-index:10;transition:background 0.2s;`,o>0&&(v.onmouseover=()=>{v.style.background="#a31e1e"},v.onmouseout=()=>{v.style.background="#8B1A1A"},v.onclick=()=>{o--,l()});const g=document.createElement("button");g.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><polyline points="9 18 15 12 9 6"></polyline></svg>',g.disabled=o===s.length-1,g.style.cssText=`position:absolute;right:1rem;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:none;background:${o===s.length-1?"#F5F0EE":"#8B1A1A"};color:${o===s.length-1?"#C4A0A0":"white"};cursor:${o===s.length-1?"not-allowed":"pointer"};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.1);z-index:10;transition:background 0.2s;`,o<s.length-1&&(g.onmouseover=()=>{g.style.background="#a31e1e"},g.onmouseout=()=>{g.style.background="#8B1A1A"},g.onclick=()=>{o++,l()});const m=document.createElement("div");m.style.cssText="text-align:center;font-size:0.875rem;color:#8B6060;margin-top:1.5rem;",m.textContent=`Slide ${o+1} of ${s.length}`,c.appendChild(v),c.appendChild(g),c.appendChild(m),t.appendChild(c)};l();break}case"accordion":{const s=e.topics||[];if(s.length===0)break;const o=this.course.slides[this.state.currentSlide];let l="#18181b";if(o&&o.background){const m=o.background;m.type==="color"&&m.value&&(l=m.value)}const c=this.getContrastColor(l)==="#ffffff",a=c?"#202026":"#ffffff",u=c?"#2d2d34":"#ead0d0",h=c?"#1e1e24":"#fdf8f8",d=c?"#fafafa":"#1a0a0a",f=c?"#2d2d34":"#f3e4e4",v=c?"#d4d4d8":"#333333",g=document.createElement("div");g.style.cssText="display:flex;flex-direction:column;gap:0.75rem;",s.forEach((m,p)=>{const y=document.createElement("div");y.style.cssText=`border:1px solid ${u};border-radius:10px;overflow:hidden;background:${a};`;const x=document.createElement("button");x.type="button",x.setAttribute("aria-expanded","false"),x.style.cssText=`width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:none;background:${h};color:${d};cursor:pointer;font:inherit;font-weight:700;font-size:0.95rem;text-align:left;`;const S=document.createElement("span");S.textContent=m.title||`Topic ${p+1}`,x.appendChild(S);const C=document.createElement("span");C.textContent="▾",C.style.cssText="font-size:1rem;color:#ef4444;transition:transform 0.18s ease;transform:rotate(0deg);",x.appendChild(C);const A=document.createElement("div");A.style.cssText=`display:none;padding:16px;background:${a};border-top:1px solid ${f};`;const T=document.createElement("div");T.style.cssText="display:flex;flex-direction:column;gap:12px;",(m.items||[]).forEach(_=>{if(_.type==="image"&&_.src){const M=document.createElement("div");M.style.cssText="text-align:center;";const W=document.createElement("img");if(W.src=_.src,W.alt=_.alt||"",W.style.cssText="max-width:100%;width:100%;height:auto;max-height:320px;object-fit:contain;border-radius:8px;background:#18181b;",M.appendChild(W),_.caption){const R=document.createElement("div");R.style.cssText="margin-top:8px;font-size:0.82rem;color:#a1a1aa;",R.textContent=_.caption,M.appendChild(R)}T.appendChild(M);return}if(_.type==="text"&&_.value){const M=document.createElement("div");M.className="cf-rt-text",M.style.color=v,M.innerHTML=_.value,T.appendChild(M)}}),A.appendChild(T),x.onclick=()=>{const _=x.getAttribute("aria-expanded")==="true";x.setAttribute("aria-expanded",_?"false":"true"),A.style.display=_?"none":"block",C.style.transform=_?"rotate(0deg)":"rotate(180deg)"},y.appendChild(x),y.appendChild(A),g.appendChild(y)}),t.appendChild(g);break}case"image-stack":{const s=e.slides||[];let o=0;const l={},c=()=>{t.innerHTML="";const a=s[o];if(!a)return;const u=Math.round((o+1)/s.length*100),h=document.createElement("div");h.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:10px;";const d=document.createElement("span");d.style.cssText="font-size:0.78rem;color:#a3a3a3;white-space:nowrap;",d.textContent=a.type==="quiz"?"🧩 Quiz":`Slide ${o+1} / ${s.length}`;const f=document.createElement("div");f.style.cssText="flex:1;height:4px;border-radius:2px;background:#2a2a2a;overflow:hidden;";const v=document.createElement("div");v.style.cssText=`width:${u}%;height:100%;background:#8B1A1A;transition:width 0.3s;`,f.appendChild(v);const g=document.createElement("span");g.style.cssText="font-size:0.78rem;color:#a3a3a3;",g.textContent=`${u}%`,h.appendChild(d),h.appendChild(f),h.appendChild(g),t.appendChild(h);const m=document.createElement("div");if(m.style.cssText="border-radius:10px;overflow:hidden;border:1px solid #2a2a2a;min-height:160px;background:#111;",a.type==="image"){if(a.imageUrl){const A=document.createElement("img");A.src=a.imageUrl,A.style.cssText="width:100%;max-height:400px;object-fit:cover;display:block;",m.appendChild(A)}if(a.caption){const A=document.createElement("div");A.style.cssText="padding:10px 14px;background:rgba(0,0,0,0.6);color:#d4d4d4;font-size:0.9rem;line-height:1.5;",A.textContent=a.caption,m.appendChild(A)}}else if(a.type==="quiz"){const A=document.createElement("div");A.style.cssText="padding:18px;";const T=document.createElement("p");T.style.cssText="color:#fff;font-weight:600;font-size:1rem;margin:0 0 14px 0;",T.textContent=a.question||"Quiz question",A.appendChild(T);const _=document.createElement("div");(a.options||[]).forEach((W,R)=>{const z=document.createElement("button");z.style.cssText="width:100%;text-align:left;background:#1c1c1c;border:1px solid #404040;color:#d4d4d4;padding:9px 14px;border-radius:6px;cursor:pointer;font-size:0.9rem;margin-bottom:8px;transition:all 0.2s;",z.textContent=W||`Option ${R+1}`,z.onclick=()=>{if(R===a.correctIndex)l[a.id]=!0,z.style.background="#052e16",z.style.borderColor="#166534",z.style.color="#4ade80",_.innerHTML='<div style="margin-top:10px;padding:9px 14px;background:#052e16;border:1px solid #166534;border-radius:6px;color:#4ade80;font-weight:600;font-size:0.88rem;">✅ Correct! You can continue.</div>',C.disabled=!1,C.style.opacity="1",C.style.cursor="pointer",C.style.color="#d4d4d4",C.style.background="#1c1c1c",C.textContent="Next →";else{_.innerHTML=`<div style="margin-top:10px;padding:9px 14px;background:#2a0a0a;border:1px solid #7f1d1d;border-radius:6px;color:#f87171;font-weight:600;font-size:0.88rem;display:flex;align-items:center;justify-content:space-between;">
                    <span>❌ Incorrect — try again!</span>
                    <button onclick="this.closest('[data-cf-feedback]').previousSibling && void 0" style="background:#7f1d1d;border:none;color:#fca5a5;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.8rem;" id="stack-retry-${a.id}-${o}">Try Again</button>
                  </div>`;const $=document.getElementById(`stack-retry-${a.id}-${o}`);$&&($.onclick=()=>{_.innerHTML="",M.forEach(H=>{H.disabled=!1,H.style.background="#1c1c1c",H.style.borderColor="#404040",H.style.color="#d4d4d4"})})}M.forEach($=>{$.disabled=!0})},A.appendChild(z)});const M=Array.from(A.querySelectorAll("button"));_.setAttribute("data-cf-feedback","1"),A.appendChild(_),m.appendChild(A)}t.appendChild(m);const p=document.createElement("div");p.style.cssText="display:flex;justify-content:space-between;align-items:center;margin-top:10px;";const y=document.createElement("button");y.textContent="← Prev",y.disabled=o===0,y.style.cssText=`padding:6px 14px;border-radius:6px;border:1px solid #2a2a2a;background:${o===0?"#111":"#1c1c1c"};color:${o===0?"#555":"#d4d4d4"};cursor:${o===0?"not-allowed":"pointer"};font-size:0.85rem;`,y.onclick=()=>{o>0&&(o--,c())};const x=document.createElement("div");x.style.cssText="display:flex;gap:6px;align-items:center;",s.forEach((A,T)=>{const _=document.createElement("div");_.style.cssText=`width:${T===o?"20px":"8px"};height:8px;border-radius:4px;background:${T===o?"#8B1A1A":A.type==="quiz"?"#4b5563":"#3a3a3a"};transition:all 0.2s;`,x.appendChild(_)});const S=a.type==="quiz"&&!l[a.id],C=document.createElement("button");C.textContent=S?"🔒 Answer to continue":"Next →",C.disabled=o>=s.length-1||S,C.style.cssText=`padding:6px 14px;border-radius:6px;border:1px solid #2a2a2a;background:${S?"#2a0a0a":"#1c1c1c"};color:${o>=s.length-1||S?"#555":"#d4d4d4"};cursor:${o>=s.length-1||S?"not-allowed":"pointer"};font-size:0.85rem;`,C.onclick=()=>{const A=a.type==="quiz"&&!l[a.id];o<s.length-1&&!A&&(o++,c())},p.appendChild(y),p.appendChild(x),p.appendChild(C),t.appendChild(p)};c();break}case"interactive-video":{if(t.style.position="relative",e.mandatory){const c=this.state.mandatoryCompleted.includes(e.id),a=document.createElement("div");a.id=`mandatory-badge-${e.id}`,a.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",c?(a.textContent="✓ COMPLETED",a.style.background="#052e16",a.style.color="#4ade80",a.style.border="1px solid #166534"):(a.textContent="⚠ MANDATORY — Watch to continue",a.style.background="#2a0a0a",a.style.color="#f87171",a.style.border="1px solid #7f1d1d"),t.appendChild(a)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const c=document.createElement("div");c.style.cssText=["padding:24px","border:1px solid #7f1d1d","border-radius:8px","background:#1a0a0a","color:#fca5a5","line-height:1.5"].join(";"),c.innerHTML=["<strong>Interactive video requires an uploaded video file.</strong>","<br />","YouTube and Vimeo embeds cannot expose playback timing to this SCORM player."].join(""),t.appendChild(c);break}const s=document.createElement("video");s.className="cf-rt-video",s.controls=!0,s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.background="#000",t.appendChild(s);const o=document.createElement("div");o.style.position="absolute",o.style.inset="0",o.style.background="rgba(0,0,0,0.9)",o.style.display="none",o.style.alignItems="center",o.style.justifyContent="center",o.style.borderRadius="8px",o.style.zIndex="10",o.style.padding="2rem",t.appendChild(o);const l=e.interactions||[];if(e.mandatory){let c=0;s.addEventListener("timeupdate",()=>{s.seeking||(c=Math.max(c,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>c+1&&(s.currentTime=c)}),s.addEventListener("ended",()=>{l.every(a=>a.completed)&&this.markMandatoryComplete(e.id)})}s.addEventListener("timeupdate",()=>{const c=s.currentTime,a=l.find(u=>{const h=Number(u.timestamp||0);return!u.completed&&c>=h&&c<=h+.75});if(a&&o.style.display==="none"){s.pause(),o.innerHTML="",o.style.display="flex",s.controls=!1;const u=document.createElement("div");u.style.textAlign="center",u.style.width="100%",u.style.maxWidth="500px";const h=document.createElement("h3");h.style.color="#fff",h.style.marginBottom="1.5rem",h.style.fontSize="1.25rem",h.style.fontWeight="600",h.textContent=a.question,u.appendChild(h);const d=document.createElement("div");d.style.display="flex",d.style.flexDirection="column",d.style.gap="0.75rem",a.options.forEach((f,v)=>{const g=document.createElement("button");g.textContent=f,g.style.background="#171717",g.style.color="#fff",g.style.border="1px solid #450a0a",g.style.padding="0.75rem",g.style.borderRadius="6px",g.style.cursor="pointer",g.style.transition="background 0.2s",g.style.fontSize="1rem",g.onclick=()=>{const m=a.requireCorrectToContinue!==!1,p=v===a.correctAnswerIndex,y="quiz-feedback-"+a.id;let x=u.querySelector("#"+y);if(x||(x=document.createElement("p"),x.id=y,x.style.marginTop="1rem",x.style.fontWeight="600",u.appendChild(x)),p){g.style.background="#16a34a",x.textContent="Correct! You can now continue.",x.style.color="#4ade80",d.querySelectorAll("button").forEach(C=>{C.disabled=!0,C!==g&&(C.style.opacity="0.5")});const S=document.createElement("button");S.textContent="Continue Video",S.style.background="#8b1a1a",S.style.color="#fff",S.style.padding="0.75rem 2rem",S.style.border="none",S.style.borderRadius="6px",S.style.cursor="pointer",S.style.fontWeight="700",S.style.marginTop="1rem",S.onclick=()=>{a.completed=!0,o.style.display="none",s.controls=!0,s.play()},u.appendChild(S)}else if(m)g.style.background="#7f1d1d",x.textContent="Incorrect answer. Please try again.",x.style.color="#f87171",setTimeout(()=>{g.style.background="#171717"},1200);else{x.textContent="Incorrect, but you can continue.",x.style.color="#fbbf24",d.querySelectorAll("button").forEach(C=>{C.disabled=!0,C!==g&&(C.style.opacity="0.5")});const S=document.createElement("button");S.textContent="Continue Video",S.style.background="#8b1a1a",S.style.color="#fff",S.style.padding="0.75rem 2rem",S.style.border="none",S.style.borderRadius="6px",S.style.cursor="pointer",S.style.fontWeight="700",S.style.marginTop="1rem",S.onclick=()=>{a.completed=!0,o.style.display="none",s.controls=!0,s.play()},u.appendChild(S)}},d.appendChild(g)}),u.appendChild(d),o.appendChild(u)}});break}case"storyline-video":{if(t.style.position="relative",e.mandatory){const h=this.state.mandatoryCompleted.includes(e.id),d=document.createElement("div");d.id=`mandatory-badge-${e.id}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",h?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Watch to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const h=document.createElement("div");h.style.cssText="padding:24px;border:1px solid #7f1d1d;border-radius:8px;background:#1a0a0a;color:#fca5a5;line-height:1.5;",h.innerHTML="<strong>Storyline video requires an uploaded video file.</strong><br />External embeds cannot expose interactive overlays.",t.appendChild(h);break}const s=document.createElement("video");s.className="cf-rt-video",s.controls=!0,s.src=e.src,s.style.width="100%",s.style.borderRadius="8px",s.style.background="#000",s.style.display="block",t.appendChild(s);const o=document.createElement("div");o.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:10;border-radius:8px;overflow:hidden;",t.appendChild(o);const l=new Set;let c=null;const a=()=>{l.clear(),c=null,o.innerHTML="",s.currentTime=0,s.controls=!0,s.play()},u=e.overlays||[];if(e.mandatory){let h=0;s.addEventListener("timeupdate",()=>{s.seeking||(h=Math.max(h,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>h+1&&(s.currentTime=h)}),s.addEventListener("ended",()=>{u.every(d=>l.has(d.id))&&this.markMandatoryComplete(e.id)})}s.addEventListener("timeupdate",()=>{if(c)return;const h=s.currentTime;h<.2&&l.clear();const d=u.find(f=>{const v=f.endTime!=null?f.endTime:f.startTime+5;return!l.has(f.id)&&h>=f.startTime&&h<=v});if(d){s.pause(),s.controls=!1,c=d.id;const f=document.createElement("div");f.style.cssText=`position:absolute;left:${d.x}%;top:${d.y}%;transform:translate(-50%,-50%);pointer-events:auto;z-index:20;`;const v=()=>{l.add(d.id),c=null,f.remove(),s.controls=!0,s.play(),e.mandatory&&u.every(m=>l.has(m.id))&&this.markMandatoryComplete(e.id)},g=m=>{this.renderFeedback(m||"Incorrect choice! Let's watch from the beginning.","incorrect"),a()};if(d.type==="button"){const m=document.createElement("button");m.className="cf-rt-button",m.textContent=d.text||"Continue",d.color&&(m.style.background=d.color),d.textColor&&(m.style.color=d.textColor),m.onclick=()=>{d.action==="resume"?v():d.action==="next"?this.nextSlide():d.action==="slide"?this.goToSlide(d.targetSlideId):d.action==="error"&&g(d.errorMsg)},f.appendChild(m)}else if(d.type==="flashcard"){const m=document.createElement("div");m.className="cf-rt-flashcard-scene",m.style.cssText="width:240px;height:150px;";const p=document.createElement("div");p.className="cf-rt-flashcard-inner",p.style.height="100%";const y=document.createElement("div");y.className="cf-rt-flashcard-face cf-rt-flashcard-front",y.style.cssText="min-height:unset;height:100%;padding:14px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;",y.innerHTML=`<div class="cf-rt-flashcard-text" style="font-size:0.9rem;">${d.text||"Flip Me"}</div><div style="font-size:0.65rem;opacity:0.6;margin-top:8px;">Click to Flip</div>`;const x=document.createElement("div");x.className="cf-rt-flashcard-face cf-rt-flashcard-back",x.style.cssText="min-height:unset;height:100%;padding:14px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;";const S=document.createElement("div");S.className="cf-rt-flashcard-text",S.style.cssText="font-size:0.9rem;flex-grow:1;display:flex;align-items:center;justify-content:center;",S.textContent=d.flashcardBackText||"Answer revealed";const C=document.createElement("button");C.className="cf-rt-button",C.style.cssText="padding:4px 12px;font-size:0.75rem;margin-top:6px;border-radius:6px;",C.textContent="Continue",C.onclick=A=>{A.stopPropagation(),v()},x.appendChild(S),x.appendChild(C),p.appendChild(y),p.appendChild(x),m.appendChild(p),m.onclick=()=>{m.classList.toggle("flipped")},f.appendChild(m)}else if(d.type==="dialogue"){const m=document.createElement("div");m.style.cssText="width:280px;padding:16px;background:#ffffff;border:1px solid #ead0d0;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.15);color:#1a0a0a;display:flex;flex-direction:column;gap:10px;";const p=document.createElement("div");p.style.cssText="font-size:0.9rem;font-weight:700;color:#1a0a0a;line-height:1.45;",p.textContent=d.text||"Choose an option:",m.appendChild(p);const y=document.createElement("div");y.style.cssText="display:flex;flex-direction:column;gap:8px;",(d.dialogueOptions||[]).forEach(x=>{const S=document.createElement("button");S.type="button",S.style.cssText="padding:10px 14px;font-size:0.82rem;text-align:left;border-radius:8px;width:100%;margin:0;background:#ffffff;color:#1a0a0a;border:1.5px solid #ead0d0;cursor:pointer;font-weight:600;font-family:inherit;transition:all 0.15s;",S.textContent=x.text,S.onmouseover=()=>{S.style.background="#fff5f5",S.style.borderColor="#8b1a1a",S.style.color="#8b1a1a"},S.onmouseout=()=>{S.style.background="#ffffff",S.style.borderColor="#ead0d0",S.style.color="#1a0a0a"},S.onclick=()=>{x.action==="resume"?v():x.action==="next"?this.nextSlide():x.action==="slide"?this.goToSlide(x.targetSlideId):x.action==="error"&&g(x.errorMsg)},y.appendChild(S)}),m.appendChild(y),f.appendChild(m)}else if(d.type==="avatar"){const m=d.side||"left",p=document.createElement("div");p.style.cssText=`display:flex;align-items:flex-end;gap:12px;flex-direction:${m==="right"?"row-reverse":"row"};max-width:480px;`;const y=document.createElement("div");y.style.cssText="flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:6px;";const x=document.createElement("div");if(x.style.cssText="width:72px;height:72px;border-radius:50%;overflow:hidden;border:3px solid #8b1a1a;background:#1a0a0a;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.45);",d.avatarSrc){const _=document.createElement("img");_.src=d.avatarSrc,_.style.cssText="width:100%;height:100%;object-fit:cover;",x.appendChild(_)}else x.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#8b1a1a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';if(y.appendChild(x),d.avatarName){const _=document.createElement("div");_.style.cssText="font-size:0.68rem;font-weight:700;color:#fff;background:#8b1a1a;padding:2px 10px;border-radius:20px;white-space:nowrap;max-width:90px;overflow:hidden;text-overflow:ellipsis;text-align:center;letter-spacing:0.02em;",_.textContent=d.avatarName,y.appendChild(_)}const S=document.createElement("div"),C=m==="right";S.style.cssText=`background:#ffffff;border:1.5px solid #ead0d0;border-radius:16px;border-bottom-${C?"right":"left"}-radius:0;padding:14px 16px;max-width:300px;box-shadow:0 8px 28px rgba(0,0,0,0.22);display:flex;flex-direction:column;gap:12px;`;const A=document.createElement("div");A.style.cssText="font-size:0.92rem;font-weight:500;color:#1a0a0a;line-height:1.55;",A.textContent=d.text||"",S.appendChild(A);const T=document.createElement("button");T.type="button",T.style.cssText=`padding:8px 20px;font-size:0.82rem;font-weight:700;font-family:inherit;border-radius:8px;background:#8b1a1a;color:#fff;border:none;cursor:pointer;align-self:${C?"flex-start":"flex-end"};transition:opacity 0.15s;`,T.textContent="Continue",T.onmouseover=()=>{T.style.opacity="0.85"},T.onmouseout=()=>{T.style.opacity="1"},T.onclick=()=>{d.action==="next"?this.nextSlide():d.action==="slide"?this.goToSlide(d.targetSlideId):v()},S.appendChild(T),p.appendChild(y),p.appendChild(S),f.appendChild(p)}o.appendChild(f)}});break}case"video":if(e.mandatory){const s=this.state.mandatoryCompleted.includes(e.id),o=document.createElement("div");o.id=`mandatory-badge-${e.id}`,o.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",s?(o.textContent="✓ COMPLETED",o.style.background="#052e16",o.style.color="#4ade80",o.style.border="1px solid #166534"):(o.textContent="⚠ MANDATORY — Watch to continue",o.style.background="#2a0a0a",o.style.color="#f87171",o.style.border="1px solid #7f1d1d"),t.appendChild(o)}if(e.embedType==="youtube"||e.embedType==="vimeo"){const s=document.createElement("div");s.className="cf-rt-video-wrap";const o=document.createElement("iframe");if(o.src=this.getEmbeddableVideoSrc(e.src,e.embedType),o.allowFullscreen=!0,o.className="cf-rt-video-embed",o.setAttribute("allow","accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"),s.appendChild(o),t.appendChild(s),e.mandatory&&!this.state.mandatoryCompleted.includes(e.id)){const l=e.id;setTimeout(()=>{this.markMandatoryComplete(l)},1e4)}}else{const s=document.createElement("video");if(s.className="cf-rt-video",s.controls=!0,s.src=e.src,e.mandatory){const o=e.id;if(!this.state.mandatoryCompleted.includes(o)){let l=0;s.addEventListener("timeupdate",()=>{s.seeking||(l=Math.max(l,s.currentTime))}),s.addEventListener("seeking",()=>{s.currentTime>l+1&&(s.currentTime=l)})}s.addEventListener("ended",()=>{this.markMandatoryComplete(o)})}t.appendChild(s)}break;case"button":{const s=String(e.alignment||"center").toLowerCase();t.style.display="flex",t.style.width="100%",t.style.justifyContent=s==="left"?"flex-start":s==="right"?"flex-end":"center";const o=document.createElement("button");o.className="cf-rt-button",e.color&&(o.style.background=e.color),o.textContent=e.label,o.addEventListener("click",()=>{if(e.targetSlideId){this.goToSlide(e.targetSlideId);return}e.action&&this.fireTrigger({type:"click",targetId:e.id})}),t.appendChild(o);break}case"quiz":{if(t.className+=" cf-rt-quiz-block",e.mandatory){const o=this.state.mandatoryCompleted.includes(e.id),l=document.createElement("div");l.id=`mandatory-badge-${e.id}`,l.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(l.textContent="✓ COMPLETED",l.style.background="#052e16",l.style.color="#4ade80",l.style.border="1px solid #166534"):(l.textContent="⚠ MANDATORY — Answer to continue",l.style.background="#2a0a0a",l.style.color="#f87171",l.style.border="1px solid #7f1d1d"),t.appendChild(l)}const s=document.createElement("div");s.innerHTML=this.renderQuizHTML(e),t.appendChild(s),requestAnimationFrame(()=>this.attachQuizListeners(e.id));break}case"true_false":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const f=document.createElement("div");f.id=`mandatory-badge-${s}`,f.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(f.textContent="✓ COMPLETED",f.style.background="#052e16",f.style.color="#4ade80",f.style.border="1px solid #166534"):(f.textContent="⚠ MANDATORY — Answer to continue",f.style.background="#2a0a0a",f.style.color="#f87171",f.style.border="1px solid #7f1d1d"),t.appendChild(f)}const l=document.createElement("div"),c=e.correctAnswer?"true":"false",a=this.state.quizScores[s],u=a&&a.score>0,h=e.questionImage,d=h?`<div style="margin:0.75rem 0;"><img src="${h}" alt="Question image" style="max-width:100%;max-height:280px;object-fit:contain;border-radius:8px;border:1.5px solid #3f3f46;display:block;"/></div>`:"";l.innerHTML=`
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
        `,t.appendChild(l),requestAnimationFrame(()=>{const f=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),v=t.querySelectorAll(`input[name="tf-${s}"]`);f&&(v.forEach(g=>{g.addEventListener("change",()=>{f.disabled=!1})}),f.addEventListener("click",()=>{const g=Array.from(v).find(y=>y.checked);if(!g)return;const m=g.value===c,p=t.querySelector(`#fb-${s}`);p&&(p.innerHTML=m?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),m&&(v.forEach(y=>{y.disabled=!0,y.parentElement.style.opacity="0.6"}),f.disabled=!0,f.textContent="Submitted"),this.submitGenericQuiz(s,m?1:0)}))});break}case"fill_blanks":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const d=document.createElement("div");d.id=`mandatory-badge-${s}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Answer to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}const l=this.state.quizScores[s],c=l&&l.score>=1,a=sh(e);let u=e.question;u+=`<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px;">${a.map((d,f)=>{const v=c?` value="${ah(d||"")}"`:"",g=c?" disabled":"";return`<input id="fitb-${s}-${f}" type="text" placeholder="Answer ${f+1}" style="padding:10px 14px;border-radius:8px;border:1.5px solid #2d2d34;background:#18181b;color:#e4e4e7;font-size:14px;outline:none;font-family:inherit;${c?"opacity:0.6;":""}"${v}${g}/>`}).join("")}</div>`;const h=document.createElement("div");h.innerHTML=`
          <div class="cf-rt-quiz-badge">FILL IN THE BLANK</div>
          <div class="cf-rt-quiz-question">${u}</div>
          <div style="margin-top:12px;display:flex;gap:8px;align-items:center;">
            <button id="fitb-btn-${s}" class="cf-rt-quiz-submit" ${c?"disabled":""}>${c?"Submitted":"Submit"}</button>
          </div>
          <div id="fb-${s}" style="margin-top:10px;font-size:13px;font-weight:600;">
            ${c?'<span style="color:#4ade80">✓ Correct!</span>':""}
          </div>
        `,t.appendChild(h),requestAnimationFrame(()=>{const d=a.map((v,g)=>t.querySelector(`#fitb-${s}-${g}`)).filter(Boolean),f=t.querySelector(`#fitb-btn-${s}`);d.length&&f&&f.addEventListener("click",()=>{let v=0;d.forEach((x,S)=>{const C=x.value.trim(),A=String(a[S]||"").trim();(e.caseSensitive?C:C.toLowerCase())===(e.caseSensitive?A:A.toLowerCase())&&(v+=1)});const g=a.length||1,m=v/g,p=m===1,y=t.querySelector(`#fb-${s}`);y&&(p?y.innerHTML='<span style="color:#4ade80">✓ Correct!</span>':v>0?y.innerHTML=`<span style="color:#fbbf24">△ ${v} of ${g} correct. You can retry for full marks.</span>`:y.innerHTML='<span style="color:#f87171">✗ Incorrect. Try again.</span>'),p?(d.forEach((x,S)=>{x.disabled=!0,x.style.opacity="0.6",x.value=a[S]||""}),f.disabled=!0,f.textContent="Submitted"):(d.forEach(x=>{x.disabled=!1,x.style.opacity="1"}),f.disabled=!1),this.submitGenericQuiz(s,m)})});break}case"multi_select":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const f=document.createElement("div");f.id=`mandatory-badge-${s}`,f.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(f.textContent="✓ COMPLETED",f.style.background="#052e16",f.style.color="#4ade80",f.style.border="1px solid #166534"):(f.textContent="⚠ MANDATORY — Answer to continue",f.style.background="#2a0a0a",f.style.color="#f87171",f.style.border="1px solid #7f1d1d"),t.appendChild(f)}const l=this.state.quizScores[s],c=l&&l.score>0;let a=e.options.map((f,v)=>`
          <label class="cf-rt-quiz-option" data-quiz-id="${s}" data-option-idx="${v}" ${c?'style="opacity:0.6;cursor:not-allowed;"':""}>
            <input type="checkbox" name="ms-${s}" value="${v}" ${c?"disabled":""} ${c&&e.correctAnswer.includes(v.toString())?"checked":""} />
            <span class="cf-rt-quiz-option-text">${f}</span>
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
        `,t.appendChild(u),requestAnimationFrame(()=>{const f=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),v=t.querySelectorAll(`input[name="ms-${s}"]`);f&&(v.forEach(g=>{g.addEventListener("change",()=>{f.disabled=!Array.from(v).some(m=>m.checked)})}),f.addEventListener("click",()=>{const g=Array.from(v).filter(x=>x.checked).map(x=>x.value),m=e.correctAnswer.map(x=>x.toString());let p=g.length===m.length&&g.every(x=>m.includes(x));const y=t.querySelector(`#fb-${s}`);y&&(y.innerHTML=p?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),p&&(v.forEach(x=>{x.disabled=!0,x.parentElement.style.opacity="0.6"}),f.disabled=!0,f.textContent="Submitted"),this.submitGenericQuiz(s,p?1:0)}))});break}case"matching":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const d=document.createElement("div");d.id=`mandatory-badge-${s}`,d.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(d.textContent="✓ COMPLETED",d.style.background="#052e16",d.style.color="#4ade80",d.style.border="1px solid #166534"):(d.textContent="⚠ MANDATORY — Answer to continue",d.style.background="#2a0a0a",d.style.color="#f87171",d.style.border="1px solid #7f1d1d"),t.appendChild(d)}const l=this.state.quizScores[s],c=l&&l.score>0,a=e.pairs.map(d=>d.rightItem);if(!c)for(let d=a.length-1;d>0;d--){const f=Math.floor(Math.random()*(d+1));[a[d],a[f]]=[a[f],a[d]]}const u=document.createElement("div");let h=e.pairs.map((d,f)=>{let v='<option value="">Select match...</option>';return a.forEach(g=>{v+=`<option value="${g.replace(/"/g,"&quot;")}" ${c&&d.rightItem===g?"selected":""}>${g}</option>`}),`
            <div style="display:flex; gap:10px; margin-bottom:10px; align-items:center;">
              <div style="flex:1; padding:10px; background:#18181b; border-radius:6px; color:#fafafa; border:1px solid #27272a;">${d.leftItem}</div>
              <select class="cf-rt-match-select" data-pair-idx="${f}" style="flex:1; padding:10px; background:#18181b; border-radius:6px; color:#e4e4e7; border:1px solid #2d2d34; outline:none;" ${c?"disabled":""}>
                ${v}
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
        `,t.appendChild(u),requestAnimationFrame(()=>{const d=t.querySelector(`.cf-rt-quiz-submit[data-quiz-id="${s}"]`),f=t.querySelectorAll(".cf-rt-match-select");d&&(f.forEach(v=>{v.addEventListener("change",()=>{d.disabled=!Array.from(f).every(g=>g.value!=="")})}),d.addEventListener("click",()=>{let v=!0;f.forEach(m=>{const p=parseInt(m.getAttribute("data-pair-idx")||"0"),y=e.pairs[p].rightItem;m.value!==y&&(v=!1)});const g=t.querySelector(`#fb-${s}`);g&&(g.innerHTML=v?'<span style="color:#4ade80">✓ Correct!</span>':'<span style="color:#f87171">✗ Incorrect. Try again.</span>'),v&&(f.forEach(m=>{m.disabled=!0,m.style.opacity="0.6"}),d.disabled=!0,d.textContent="Submitted"),this.submitGenericQuiz(s,v?1:0)}))});break}case"flashcard":t.innerHTML=this.renderFlashcardHTML(e),requestAnimationFrame(()=>{const s=t.querySelector(".cf-rt-flashcard-scene");s&&s.addEventListener("click",()=>{s.classList.toggle("flipped")})});break;case"list":{const s=document.createElement("ul");s.className="cf-rt-list",s.style.paddingLeft="20px",s.style.margin="0",s.style.color="inherit";for(const o of e.items){const l=document.createElement("li");l.style.marginBottom="8px",l.style.lineHeight="1.75",l.textContent=o,s.appendChild(l)}t.appendChild(s);break}case"columns":{const s=e.columns||[],o=document.createElement("div");o.className="cf-rt-columns-grid",o.style.setProperty("--cf-columns-count",String(Math.max(s.length||0,1)));for(const l of s){const c=document.createElement("div");c.className="cf-rt-column";for(const a of l){const u=this.renderComponent(a);if(a.type==="text"){const h=u?.querySelector(".cf-rt-text");h&&(h.style.color="inherit")}u&&c.appendChild(u)}o.appendChild(c)}t.appendChild(o);break}case"table":{const s=document.createElement("div");s.style.overflowX="auto",s.style.marginBottom="1rem";const o=e.tableColor||"#ffffff",l=e.headerColor||oh(o,20),c=this.getContrastColor(l),a=this.getContrastColor(o);let u='<table style="width:100%; border-collapse:collapse; border:1px solid #3f3f46; font-size:14px;">';u+="<thead><tr>";for(const h of e.headers||[])u+=`<th style="border:1px solid #3f3f46; padding:10px; background:${l}; color:${c}; font-weight:600; text-align:left;">${h}</th>`;u+="</tr></thead><tbody>";for(const h of e.rows||[]){u+="<tr>";for(const d of h)u+=`<td style="border:1px solid #3f3f46; padding:10px; background:${o}; color:${a};">${d}</td>`;u+="</tr>"}u+="</tbody></table>",s.innerHTML=u,t.appendChild(s);break}case"quote":{const s=document.createElement("div");s.className="cf-rt-quote";const o=String(e.layout||"below-left"),l=!!e.bgImage,c=Math.max(0,Math.min(1,Number(e.bgOverlay??.45))),a=o.startsWith("above"),u=o.startsWith("inline"),h=o.endsWith("right");if(s.style.position="relative",s.style.overflow="hidden",s.style.padding="0",s.style.background=l?"#111827":"#202026",s.style.borderRadius="8px",s.style.borderLeft="4px solid #8b1a1a",s.style.minHeight=l?"140px":"",l&&(s.style.backgroundImage=`url(${e.bgImage})`,s.style.backgroundSize="cover",s.style.backgroundPosition="center"),l){const p=document.createElement("div");p.style.position="absolute",p.style.inset="0",p.style.pointerEvents="none",p.style.backgroundColor=`rgba(0,0,0,${c})`,s.appendChild(p)}const d=document.createElement("div");d.style.position="relative",d.style.zIndex="1",d.style.display="flex",d.style.flexDirection=a?"column-reverse":"column",d.style.gap="0.35rem",d.style.padding="1rem 1rem 0.6rem";const f=l?"rgba(255,255,255,0.6)":"rgba(238, 208, 208, 0.4)",v=l?"rgba(255,255,255,0.85)":"#d8b0b0",g=l?"#ffffff":"#e4e4e7";if(u){const p=document.createElement("div");p.style.display="flex",p.style.alignItems="center",p.style.gap="0.75rem",p.style.flexDirection=h?"row-reverse":"row";const y=document.createElement("span");if(y.style.display="block",y.style.fontSize="3.5rem",y.style.lineHeight="0.6",y.style.color=f,y.style.fontFamily="Georgia, serif",y.textContent='"',p.appendChild(y),e.author){const x=document.createElement("div");x.style.fontSize="0.875rem",x.style.color=v,x.style.fontWeight="600",x.style.fontFamily="Georgia, serif",x.style.fontStyle="italic",x.textContent=e.author,p.appendChild(x)}d.appendChild(p)}else{const p=document.createElement("span");p.style.display="block",p.style.fontSize="3.5rem",p.style.lineHeight="0.6",p.style.color=f,p.style.fontFamily="Georgia, serif",p.style.marginBottom="0.15rem",p.textContent='"',d.appendChild(p)}const m=document.createElement("div");if(m.style.fontSize="18px",m.style.fontStyle="italic",m.style.color=g,m.style.lineHeight="1.7",m.innerHTML=e.content,d.appendChild(m),!u&&e.author){const p=document.createElement("div");p.style.display="flex",p.style.justifyContent=h?"flex-end":"flex-start";const y=document.createElement("div");y.style.fontSize="0.875rem",y.style.color=v,y.style.fontWeight="600",y.style.fontFamily="Georgia, serif",y.style.fontStyle="italic",y.textContent=e.author,p.appendChild(y),d.appendChild(p)}s.appendChild(d),t.appendChild(s);break}case"statement":{const s=document.createElement("div");s.style.margin="1rem 0",s.style.borderRadius="12px",s.style.border="1px solid #2d2d34",s.style.overflow="hidden",s.style.background="#18181b",s.style.boxShadow="0 4px 20px rgba(0,0,0,0.3)";const o=document.createElement("div");o.style.position="relative",o.style.width="100%",o.style.height=String(e.imageHeight||"380px"),o.style.overflow="hidden",o.style.backgroundSize="cover",o.style.backgroundPosition="center",o.style.backgroundRepeat="no-repeat";const l=e.image;if(l)o.style.backgroundImage=`url(${l})`;else{o.style.background="#202026";const c=document.createElement("div");c.style.position="absolute",c.style.inset="0",c.style.display="flex",c.style.alignItems="center",c.style.justifyContent="center",c.style.color="#a1a1aa",c.style.fontSize="0.88rem",c.style.fontWeight="600",c.textContent="No image uploaded",o.appendChild(c)}(e.textLayers||[]).forEach((c,a)=>{const u=document.createElement("div");u.style.position="absolute",u.style.left=`${Math.max(0,Math.min(88,Number(c.x??8)))}%`,u.style.top=`${Math.max(0,Math.min(88,Number(c.y??8)))}%`,u.style.display="block",u.style.minWidth="100px",u.style.zIndex="10";const h=document.createElement("div");h.style.minWidth="90px",h.style.background="transparent",h.style.border="none",h.style.borderRadius="0",h.style.backdropFilter="none",h.style.backdropFilter="none";const d=document.createElement("div");d.className="cf-rt-text",d.style.color="#1a1a1a",d.style.minWidth="140px",d.style.minHeight="1.6em",d.style.textShadow="0 1px 2px rgba(255,255,255,0.7)",d.innerHTML=c.content||"",h.appendChild(d),u.appendChild(h),o.appendChild(u)}),s.appendChild(o),t.appendChild(s);break}case"audio":{if(e.mandatory){const o=this.state.mandatoryCompleted.includes(e.id),l=document.createElement("div");l.id=`mandatory-badge-${e.id}`,l.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(l.textContent="✓ COMPLETED",l.style.background="#052e16",l.style.color="#4ade80",l.style.border="1px solid #166534"):(l.textContent="⚠ MANDATORY — Listen to continue",l.style.background="#2a0a0a",l.style.color="#f87171",l.style.border="1px solid #7f1d1d"),t.appendChild(l)}const s=document.createElement("div");if(s.innerHTML=`
          <div style="margin-bottom:6px;font-size:10px;font-weight:700;letter-spacing:0.15em;color:#c0392b;">AUDIO</div>
          <div style="font-size:14px;font-weight:600;color:#fafafa;margin-bottom:10px;">${e.label||"Audio Track"}</div>
          <audio id="audio-el-${e.id}" controls style="display:block;width:100%;border-radius:8px;background:transparent;">
            <source src="${e.src}">
            Your browser does not support audio.
          </audio>
        `,t.appendChild(s),e.mandatory){const o=e.id,l=this.state.mandatoryCompleted.includes(o);requestAnimationFrame(()=>{const c=document.getElementById(`audio-el-${o}`);if(c){if(!l){let a=0;c.addEventListener("timeupdate",()=>{c.seeking||(a=Math.max(a,c.currentTime))}),c.addEventListener("seeking",()=>{c.currentTime>a+1&&(c.currentTime=a)})}c.addEventListener("ended",()=>{this.markMandatoryComplete(o)})}})}break}case"process":t.innerHTML=this.renderProcessHTML(e),requestAnimationFrame(()=>this.attachProcessListeners(e.id,e.steps.length));break;case"game_quiz":{t.className+=" cf-rt-quiz-block";const s=e.id,o=this.state.mandatoryCompleted.includes(s);if(e.mandatory){const f=document.createElement("div");f.id=`mandatory-badge-${s}`,f.style.cssText="font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;border-radius:6px;margin-bottom:8px;display:inline-block;",o?(f.textContent="✓ COMPLETED",f.style.background="#052e16",f.style.color="#4ade80",f.style.border="1px solid #166534"):(f.textContent="⚠ MANDATORY — Complete to continue",f.style.background="#2a0a0a",f.style.color="#f87171",f.style.border="1px solid #7f1d1d"),t.appendChild(f)}const l=document.createElement("div");l.style.position="relative",l.style.width="100%",l.style.maxWidth="800px",l.style.margin="0 auto",l.style.aspectRatio="800 / 450",l.style.backgroundColor="#0f172a",l.style.borderRadius="8px",l.style.overflow="hidden",l.style.boxShadow="0 10px 15px -3px rgba(0, 0, 0, 0.3)";const c=document.createElement("canvas"),a=`kaboom-canvas-${s}`;c.id=a,c.style.width="100%",c.style.height="100%",c.style.display="block",l.appendChild(c);const u=document.createElement("div");l.appendChild(u),t.appendChild(l);const h=()=>{if(!document.body.contains(l)){document.removeEventListener("fullscreenchange",h);return}document.fullscreenElement||l.classList.remove("cf-rt-game-fullslide")};document.addEventListener("fullscreenchange",h);const d=f=>{if(!document.body.contains(l)){document.removeEventListener("keydown",d);return}f.key==="Escape"&&l.classList.contains("cf-rt-game-fullslide")&&l.classList.remove("cf-rt-game-fullslide")};document.addEventListener("keydown",d),requestAnimationFrame(()=>{Wu(e,a,u,()=>document.fullscreenElement||l.classList.contains("cf-rt-game-fullslide")?(document.fullscreenElement&&document.exitFullscreen().catch(f=>console.error("Exit fullscreen failed:",f)),l.classList.remove("cf-rt-game-fullslide"),!1):(l.requestFullscreen?l.requestFullscreen().catch(f=>{console.warn("Fullscreen request failed, falling back to CSS full-slide mode:",f),l.classList.add("cf-rt-game-fullslide")}):l.classList.add("cf-rt-game-fullslide"),!0),f=>{this.submitGenericQuiz(s,f/100)})});break}default:return null}return this.applyComponentAnimation(t,n,i),t}renderQuizHTML(e){const t=this.state.quizScores[e.id],n=t&&t.score>0,i=e.questionImage,r=e.options.map((o,l)=>`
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
