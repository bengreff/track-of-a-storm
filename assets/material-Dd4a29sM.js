import{U as e,fr as t,io as n,ro as r,sr as i}from"./three.core-BF58tRDi.js";var a=(e,t,n)=>`
attribute vec2 slot;
${t.transform?`attribute vec2 aJ;
attribute float aW;`:``}
attribute float aM;
${e===`aP`?`attribute vec4 aP; attribute vec4 aA;
${n===`packed`?`attribute vec4 aCPa; attribute vec4 aCPb;
vec3 unpackC_( float f ) { float r = floor( f / 65536.0 ), g = floor( ( f - r * 65536.0 ) / 256.0 ), b = f - r * 65536.0 - g * 256.0;
  return pow( vec3( r, g, b ) / 255.0, vec3( 2.2 ) ); }`:`attribute vec3 aC1; attribute vec3 aC2; attribute vec3 aC3; attribute vec3 aC4; attribute vec3 aC5; attribute vec3 aC6; attribute vec3 aC7;`}`:`uniform vec3 uC[7];`}
uniform float uT;
varying vec3 vOP;
varying vec3 vON;
varying vec3 vStripe;
flat varying float vM;
// ===== SKINNING PARS (P05: opts.skinChunk.pars is inserted here) =====
${t.pars||``}
// ===== end SKINNING PARS =====
`,o=(e,t)=>`
	vColor = vec4( 1.0 );
	{ int s = int( slot.x + 0.5 ); vec3 c = color;
	  ${e===`aP`&&t===`packed`?`
	  if ( s >= 1 && s <= 7 ) { float f = s == 1 ? aCPa.x : s == 2 ? aCPa.y : s == 3 ? aCPa.z : s == 4 ? aCPa.w : s == 5 ? aCPb.x : s == 6 ? aCPb.y : aCPb.z;
	    c = unpackC_( f ) * slot.y; }`:e===`aP`?`
	  if ( s == 1 ) c = aC1 * slot.y; else if ( s == 2 ) c = aC2 * slot.y; else if ( s == 3 ) c = aC3 * slot.y;
	  else if ( s == 4 ) c = aC4 * slot.y; else if ( s == 5 ) c = aC5 * slot.y; else if ( s == 6 ) c = aC6 * slot.y;
	  else if ( s == 7 ) c = aC7 * slot.y;`:`if ( s >= 1 && s <= 7 ) c = uC[ s - 1 ] * slot.y;`}
	  vColor.rgb = c; vStripe = color; }
`,s=(e,t)=>`
	vec3 pP = position;
	vec3 pN = normal;
	vOP = position; vON = normal; vM = aM;
	{
	// ===== SKINNING TRANSFORM (P05: opts.skinChunk.transform is inserted here; edit pP and pN in place) =====
	${t.transform||``}
	// ===== end SKINNING TRANSFORM =====
	}
	${e===`aP`?`{ float c_ = cos( aP.w ), s_ = sin( aP.w ); mat3 H_ = mat3( c_, 0.0, -s_, 0.0, 1.0, 0.0, s_, 0.0, c_ );
	  float sc_ = aA.w > 0.0 ? aA.w : 1.0; pP = H_ * ( pP * sc_ ) + aP.xyz; pN = H_ * pN; }`:``}
`,c=`
varying vec3 vOP;
varying vec3 vON;
varying vec3 vStripe;
flat varying float vM;
uniform float uWet;
uniform float uNight;
uniform vec3 uHorC;
uniform vec3 uZenC;
float gM_ = 0.0, gWrap_ = 0.0, gScat_ = 0.0, gSheen_ = 0.0, gSpec_ = 0.0, gShin_ = 10.0, gThin_ = 0.0;
vec3 gSheenC_ = vec3( 1.0 );
float fH_( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float fN_( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( fH_( i ), fH_( i + vec2( 1.0, 0.0 ) ), f.x ), mix( fH_( i + vec2( 0.0, 1.0 ) ), fH_( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
// plain weave: threads over and under in a checker, each thread a rounded profile, a little slub per thread
float weave_( vec2 q ) { vec2 f = fract( q ), i = floor( q ); float c = mod( i.x + i.y, 2.0 );
  float a = sin( 3.14159 * f.x ) * ( 0.85 + 0.3 * fH_( vec2( i.x, 7.0 ) ) ), b = sin( 3.14159 * f.y ) * ( 0.85 + 0.3 * fH_( vec2( 3.0, i.y ) ) );
  return mix( a, b, c ); }
// twill: diagonal ribs, the wool's nap
float twill_( vec2 q ) { return 0.5 + 0.5 * sin( 6.28318 * ( q.x + q.y ) ) * ( 0.8 + 0.4 * fN_( q * vec2( 0.25, 2.0 ) ) ); }
// the pattern on the three planes around the rest-pose object-space normal, blended (no UVs on the figures)
vec3 triW_( vec3 n ) { vec3 w = pow( abs( n ), vec3( 4.0 ) ); return w / ( w.x + w.y + w.z + 1e-5 ); }

void RE_Direct_Fig( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction );
	float w = gWrap_ * ( 1.0 + gThin_ );
	float d = clamp( ( nl + w ) / ( 1.0 + w ), 0.0, 1.0 ) / ( 1.0 + 0.5 * w );   // wrap light, about energy-neutral
	// scatter: a warm band just inside the shadow edge (skin), wider where the skin is thin
	float band = gScat_ * ( 1.0 + 0.8 * gThin_ ) * smoothstep( -w - 0.15, 0.0, nl ) * ( 1.0 - smoothstep( 0.0, 0.5, nl ) );
	vec3 irr = directLight.color * ( d + band * vec3( 0.75, 0.22, 0.12 ) );
	reflectedLight.directDiffuse += irr * BRDF_Lambert( material.diffuseColor );
	float nv = clamp( dot( geometryNormal, geometryViewDir ), 0.0, 1.0 );
	// sheen: silk, hair, wool fuzz; strongest at grazing view, lit side only
	reflectedLight.directDiffuse += directLight.color * gSheen_ * pow( 1.0 - nv, 3.0 ) * clamp( nl + 0.25, 0.0, 1.0 ) * gSheenC_;
	reflectedLight.directSpecular += clamp( nl, 0.0, 1.0 ) * directLight.color * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_Fig( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	float nv = clamp( dot( geometryNormal, geometryViewDir ), 0.0, 1.0 );
	reflectedLight.indirectDiffuse += irradiance * gSheen_ * 0.35 * pow( 1.0 - nv, 3.0 ) * gSheenC_;
	if ( abs( gM_ - 8.0 ) < 0.5 ) {   // eye: a small fixed catch light from above the viewer's left, scaled by the sky light
		vec3 h = normalize( normalize( vec3( -0.35, 0.5, 1.0 ) ) + geometryViewDir );
		reflectedLight.indirectSpecular += pow( clamp( dot( geometryNormal, h ), 0.0, 1.0 ), 350.0 ) * 1.6 * ( irradiance + 0.05 );
	}
}
#undef RE_Direct
#undef RE_IndirectDiffuse
#define RE_Direct RE_Direct_Fig
#define RE_IndirectDiffuse RE_IndirectDiffuse_Fig
`,l=`
	{
	float mid = floor( vM + 0.01 ); gM_ = mid; float striped = step( 0.25, vM - mid );
	int m = int( mid + 0.5 );
	float dist = length( vViewPosition );
#ifdef FIG3_FAR
	float near = 0.0;   // the far variant: no fabric detail, no thin-skin tint (the compiler drops that code)
#else
	float near = 1.0 - smoothstep( 3.0, 12.0, dist );
#endif
	vec3 tw = triW_( normalize( vON ) );
	vec3 col = diffuseColor.rgb;
	// woven stripes (aM + 0.5): ground = slot colour, stripe = the template colour; along the figure's height
	if ( striped > 0.5 ) {
		vec3 s3 = vec3( vOP.z, vOP.x, vOP.x ) / 0.028;   // x-facing planes stripe along z, z- and y-facing along x
		vec3 fw = fwidth( s3 ) + 1e-4, f = fract( s3 );
		vec3 band = smoothstep( 0.55 - fw, 0.55 + fw, f ) * ( 1.0 - smoothstep( 1.0 - fw, vec3( 1.0 ), f ) );   // stripe 45% of the pitch
		float aa = 1.0 - smoothstep( 0.3, 0.6, dot( tw, fw ) );                                          // far: the average colour
		col = mix( mix( col, vStripe, 0.45 ), mix( col, vStripe, dot( tw, band ) ), aa );
	}
	// per material: wrap, scatter, sheen, specular strength and shininess; fabric detail
	float det = 0.0, k = 0.0, wetD = 0.4, wetG = 1.0;
	gSheenC_ = col;
	if ( m == 0 ) {   // skin
		if ( near > 0.0 && dist < 9.0 ) { float curv = length( fwidth( normal ) ) / max( length( fwidth( vViewPosition ) ), 1e-5 );   // 1 / radius (1/m)
		gThin_ = smoothstep( 28.0, 90.0, curv ) * ( 1.0 - smoothstep( 4.0, 9.0, dist ) ); }
		col *= mix( vec3( 1.0 ), vec3( 1.045, 0.94, 0.91 ), gThin_ );
		gWrap_ = 0.38; gScat_ = 0.3; gSpec_ = 0.035; gShin_ = 14.0; wetD = 0.06; wetG = 0.5;
	} else if ( m == 1 ) {   // hair: soft sheen along the strands (approximated)
		gWrap_ = 0.15; gSheen_ = 0.10; gSheenC_ = mix( col, vec3( 1.0 ), 0.4 ); gSpec_ = 0.07; gShin_ = 26.0; wetD = 0.3;
		if ( near > 0.0 ) { k = 1.0 / 0.006; float s = fN_( vec2( vOP.x * k, vOP.y * 9.0 ) ) * tw.z + fN_( vec2( vOP.z * k, vOP.y * 9.0 ) ) * tw.x + fN_( vOP.xz * k ) * tw.y;
		det = ( s - 0.5 ) * 0.22; }
	} else if ( m == 2 ) {   // linen: plain weave, 4 mm threads (stylised, coarser than real so it reads at 2 m)
		gWrap_ = 0.2; gSpec_ = 0.01; gShin_ = 8.0; wetD = 0.42;
		if ( near > 0.0 ) { k = 1.0 / 0.004;
		vec3 q = vOP * k;
		float s = ( tw.x > 0.02 ? weave_( q.zy ) * tw.x : 0.0 ) + ( tw.y > 0.02 ? weave_( q.xz ) * tw.y : 0.0 ) + ( tw.z > 0.02 ? weave_( q.xy ) * tw.z : 0.0 );
		float fwq = length( fwidth( q ) );
		det = ( s - 0.62 ) * 0.30 * ( 1.0 - smoothstep( 0.35, 0.7, fwq ) );
		det += ( fN_( vOP.xy * 18.0 + vOP.z * 11.0 ) - 0.5 ) * 0.06; }
	} else if ( m == 3 ) {   // wool: twill nap, 5 mm ribs, a soft fuzz at the rim, a slow mottle
		gWrap_ = 0.28; gSheen_ = 0.16; gSheenC_ = col * 1.25 + 0.02; gSpec_ = 0.0; gShin_ = 6.0; wetD = 0.45;
		if ( near > 0.0 ) { k = 1.0 / 0.005;
		vec3 q = vOP * k;
		float s = ( tw.x > 0.02 ? twill_( q.zy ) * tw.x : 0.0 ) + ( tw.y > 0.02 ? twill_( q.xz ) * tw.y : 0.0 ) + ( tw.z > 0.02 ? twill_( q.xy ) * tw.z : 0.0 );
		float fwq = length( fwidth( q ) );
		det = ( s - 0.5 ) * 0.20 * ( 1.0 - smoothstep( 0.35, 0.7, fwq ) );
		det += ( fN_( vOP.xy * 25.0 + vOP.z * 13.0 ) - 0.5 ) * 0.10; }
	} else if ( m == 4 ) {   // silk: smooth, a broad soft sheen
		gWrap_ = 0.12; gSheen_ = 0.30; gSheenC_ = mix( col, vec3( 1.0 ), 0.55 ); gSpec_ = 0.10; gShin_ = 24.0; wetD = 0.35;
		if ( near > 0.0 ) det = ( fN_( vOP.xy * 40.0 + vOP.z * 23.0 ) - 0.5 ) * 0.04;
	} else if ( m == 5 ) {   // leather: some gloss, a faint grain
		gWrap_ = 0.05; gSpec_ = 0.22; gShin_ = 40.0; wetD = 0.25;
		if ( near > 0.0 ) det = ( fN_( vOP.xz * 300.0 + vOP.y * 170.0 ) - 0.5 ) * 0.10 + ( fN_( vOP.xy * 30.0 ) - 0.5 ) * 0.10;
	} else if ( m == 6 ) {   // wood: some gloss, grain along y
		gWrap_ = 0.05; gSpec_ = 0.16; gShin_ = 32.0; wetD = 0.25;
		if ( near > 0.0 ) det = ( fN_( vec2( ( vOP.x + vOP.z ) * 160.0, vOP.y * 6.0 ) ) - 0.5 ) * 0.22;
	} else if ( m == 7 ) {   // metal: tinted gloss and the sky in it
		gWrap_ = 0.0; gSpec_ = 1.0; gShin_ = 70.0; wetD = 0.0; wetG = 0.3;
	} else if ( m == 8 ) {   // eye: glossy, catch light in RE_IndirectDiffuse_Fig
		gWrap_ = 0.1; gSpec_ = 0.5; gShin_ = 180.0; wetD = 0.0; wetG = 0.0;
	} else {                 // felt: matte, mottled
		gWrap_ = 0.2; gSheen_ = 0.06; gSheenC_ = col * 1.2; gSpec_ = 0.015; gShin_ = 6.0; wetD = 0.42;
		if ( near > 0.0 ) det = ( fN_( vOP.xz * 30.0 + vOP.y * 17.0 ) - 0.5 ) * 0.14;
	}
	col *= 1.0 + det * near;
	// wet: cloth soaks dark and turns glossy; more on the parts that face up (shoulders, hat brims)
	float wet = uWet * ( 0.75 + 0.25 * clamp( vON.y, 0.0, 1.0 ) );
	col *= 1.0 - wetD * wet;
	gSpec_ += wet * wetG * 0.22; gShin_ = mix( gShin_, 60.0, wet * wetG );
	gSheen_ *= 1.0 - 0.6 * wet;
	if ( wet * wetG > 0.001 || m == 7 ) {
	vec3 Vw = ( vec4( -normalize( vViewPosition ), 0.0 ) * viewMatrix ).xyz, Nw = ( vec4( normal, 0.0 ) * viewMatrix ).xyz, Rw = reflect( Vw, Nw );
	vec3 sky = mix( uHorC, uZenC, clamp( Rw.y * 1.6, 0.0, 1.0 ) ) * mix( 0.3, 1.0, smoothstep( -0.25, 0.1, Rw.y ) ) * ( 1.0 - 0.85 * uNight );
	float F = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 5.0 );
	totalEmissiveRadiance += sky * ( F * wet * wetG * 0.35 + ( m == 7 ? 0.18 + 0.5 * F : 0.0 ) * col ); }
	diffuseColor.rgb = m == 7 ? col * 0.35 : col;
	}
`,u=`
	material.specularColor = gM_ > 6.5 && gM_ < 7.5 ? diffuseColor.rgb * 2.6 * gSpec_ : vec3( gSpec_ );
	material.specularShininess = gShin_;
`,d={uLampP:{value:Array.from({length:16},()=>new n)},uLampN:{value:0},uLampC:{value:new r(1,.62,.3)},uLampR:{value:13},uLampH:{value:0},uRoomC:{value:new r(1,1,1)}},f=`
uniform vec4 uLampP[16]; uniform int uLampN; uniform vec3 uLampC; uniform float uLampR; uniform float uLampH; uniform vec3 uRoomC;
`,p=`
	diffuseColor.rgb *= uRoomC;
	if ( uLampN > 0 ) { vec3 la_ = vec3( 0.0 ), pv_ = - vViewPosition;
	  for ( int i_ = 0; i_ < 16; i_ ++ ) { if ( i_ >= uLampN ) break;
	    vec3 d_ = ( viewMatrix * vec4( uLampP[ i_ ].xyz, 1.0 ) ).xyz - pv_; float R_ = i_ == 0 && uLampH > 0.0 ? uLampH : uLampR;
	    float r2_ = dot( d_, d_ ), w_ = 1.0 - smoothstep( 0.0, 1.0, r2_ / ( R_ * R_ ) );
	    if ( w_ <= 0.0 ) continue;
	    float nl_ = max( dot( normal, d_ * inversesqrt( max( r2_, 1e-4 ) ) ), 0.0 ) * 0.75 + 0.25;
	    la_ += uLampP[ i_ ].w * w_ * nl_ / ( 1.0 + max( r2_, 6.25 ) * 0.25 ); }
	  totalEmissiveRadiance += diffuseColor.rgb * uLampC * la_; }
`;function m(t,n,i){let a={uT:n||{value:0},uWet:t?.uWet||{value:0},uNight:t?.uNight||{value:0},uHorC:t?.uHorC||{value:new r(.7,.76,.84)},uZenC:t?.uZenC||{value:new r(.2,.38,.7)},...d};return i!==`aP`&&(a.uC={value:Array.from({length:7},()=>new e(.5,.5,.5))}),a}function h({uT:e,env:n,place:r=`aP`,skinChunk:d=null,colours:h=`aC`,quality:g=`near`}={}){let _=d||{},y=new t({color:16777215,vertexColors:!0,specular:0,shininess:10});g===`far`&&(y.defines={FIG3_FAR:``});let b=m(n,e,r);y.userData.wet=b.uWet,y.userData.uniforms=b;let x=`rot_fig3_v1_`+r+h+g+`_`+(_.transform?v(_.pars+_.transform):`0`);y.customProgramCacheKey=()=>x,y.onBeforeCompile=e=>{Object.assign(e.uniforms,b),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
`+a(r,_,h)).replace(`#include <color_vertex>`,o(r,h)).replace(`#include <beginnormal_vertex>`,s(r,_)+`
	vec3 objectNormal = pN;`).replace(`#include <begin_vertex>`,`vec3 transformed = pP;`),e.fragmentShader=e.fragmentShader.replace(`void main() {`,c+f+`
void main() {`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
`+l+p).replace(`#include <lights_phong_fragment>`,`#include <lights_phong_fragment>
`+u)};let S=new i;return S.customProgramCacheKey=()=>x+`_depth`,S.onBeforeCompile=e=>{Object.assign(e.uniforms,b),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
`+a(r,_,h)).replace(`#include <begin_vertex>`,s(r,_)+`
	vec3 transformed = pP;`)},y.userData.depth=S,y}function g(e,t){return e.material=t,e.castShadow=!0,e.receiveShadow=!0,t.userData.depth&&(e.customDepthMaterial=t.userData.depth),e}function _(e,t=new Float32Array(8),n=0){for(let r=0;r<8;r++){let i=e[r];if(!i){t[n+r]=0;continue}let a=e=>Math.max(0,Math.min(255,Math.round(255*Math.max(0,e)**(1/2.2)))),o=i.r??i[0],s=i.g??i[1],c=i.b??i[2];t[n+r]=a(o)*65536+a(s)*256+a(c)}return t}function v(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return(t>>>0).toString(36)}export{h as a,g as i,p as n,_ as o,f as r,d as t};