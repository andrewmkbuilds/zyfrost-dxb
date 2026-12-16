"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import pendantData from "@/data/pendantGeometry.json";
import { useIsTouchDevice, useReducedMotion } from "@/hooks/useReducedMotion";

export interface HeroNecklaceProps {
  /** 0 = Hero center, 1 = Settled & stopped on Left side of Details Matter */
  travelProgressRef: React.MutableRefObject<number>;
  /** Normalized mouse pointer [-1..1] */
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  /** Optional hovered feature index (0..4) in Details Matter for subtle inspection tilt */
  activeFeatureRef?: React.MutableRefObject<number | null>;
}

const studioDomeVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Luxury jewelry photography studio dome (preserved unchanged).
 */
const studioDomeFragment = /* glsl */ `
  varying vec3 vDir;

  void main() {
    vec3 d = normalize(vDir);

    float up = d.y * 0.5 + 0.5;
    vec3 darkFloor = vec3(0.045, 0.052, 0.068);
    vec3 midCharcoal = vec3(0.11, 0.125, 0.155);
    vec3 upperSlate = vec3(0.19, 0.215, 0.26);

    vec3 col = mix(darkFloor, midCharcoal, smoothstep(0.05, 0.5, up));
    col = mix(col, upperSlate, smoothstep(0.5, 0.95, up));

    float horizonFlag = exp(-pow(d.y * 3.4, 2.0));
    col *= mix(1.0, 0.42, horizonFlag);

    vec3 keyDir = normalize(vec3(-0.56, 0.66, 0.50));
    float keySoft = pow(max(dot(d, keyDir), 0.0), 8.0);
    col += vec3(1.0, 1.0, 1.0) * keySoft * 2.1;

    vec3 fillDir = normalize(vec3(0.74, 0.26, 0.61));
    float fillSoft = pow(max(dot(d, fillDir), 0.0), 9.0);
    col += vec3(0.86, 0.91, 1.0) * fillSoft * 1.45;

    vec3 topBar = normalize(vec3(0.12, 0.96, 0.25));
    float topSoft = pow(max(dot(d, topBar), 0.0), 10.0);
    col += vec3(0.95, 0.97, 1.0) * topSoft * 1.35;

    vec3 rimDir = normalize(vec3(-0.15, 0.42, -0.89));
    float rimSoft = pow(max(dot(d, rimDir), 0.0), 7.0);
    col += vec3(0.76, 0.85, 0.98) * rimSoft * 1.25;

    vec3 bounceDir = normalize(vec3(0.18, -0.58, 0.79));
    float bounceSoft = pow(max(dot(d, bounceDir), 0.0), 5.0);
    col += vec3(0.32, 0.36, 0.44) * bounceSoft * 0.65;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function StudioSilverEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    const domeGeo = new THREE.SphereGeometry(20, 48, 32);
    const domeMat = new THREE.ShaderMaterial({
      vertexShader: studioDomeVertex,
      fragmentShader: studioDomeFragment,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    envScene.add(domeMesh);

    const rt = pmrem.fromScene(envScene, 0.048);
    const prevEnv = scene.environment;
    scene.environment = rt.texture;

    return () => {
      scene.environment = prevEnv;
      rt.dispose();
      pmrem.dispose();
      domeGeo.dispose();
      domeMat.dispose();
    };
  }, [gl, scene]);

  return null;
}

function easeInOutQuad(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function ZyfrostNecklaceRig({
  travelProgressRef,
  pointerRef,
  activeFeatureRef,
}: HeroNecklaceProps) {
  const { camera, gl, size } = useThree();
  const assemblyRef = useRef<THREE.Group | null>(null);
  const pendantGroupRef = useRef<THREE.Group | null>(null);
  const chainMeshRef = useRef<THREE.InstancedMesh | null>(null);

  // Match CSS media queries (window.innerWidth includes vertical scrollbar, preventing 1024px mismatch!)
  const viewportW = typeof window !== "undefined" ? window.innerWidth : size.width;
  const isCompact = viewportW < 768;

  const motionState = useRef({
    introStarted: false,
    introSkipped: false,
    yaw: 0,
    pitch: 0,
    roll: 0,
    floatY: 0,
    posX: 0,
    posY: 0.42,
    scale: 1,
    // Trailing physics for closed silver chain (both rotational & horizontal travel inertia!)
    chainYaw1: 0,
    chainYaw2: 0,
    chainPitch1: 0,
    chainPitch2: 0,
    chainX1: 0,
    chainX2: 0,
  });

  // 1. Load preserved PBR textures (albedo + smooth roughness + bump)
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 16);

    const albedo = loader.load("/media/pendant-albedo.webp");
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.minFilter = THREE.LinearMipmapLinearFilter;
    albedo.magFilter = THREE.LinearFilter;
    albedo.generateMipmaps = true;
    albedo.anisotropy = maxAniso;

    const roughness = loader.load("/media/pendant-roughness.webp");
    roughness.minFilter = THREE.LinearMipmapLinearFilter;
    roughness.magFilter = THREE.LinearFilter;
    roughness.generateMipmaps = true;
    roughness.anisotropy = Math.min(maxAniso, 8);

    const bump = loader.load("/media/pendant-bump.webp");
    bump.minFilter = THREE.LinearMipmapLinearFilter;
    bump.magFilter = THREE.LinearFilter;
    bump.generateMipmaps = true;
    bump.anisotropy = Math.min(maxAniso, 8);

    return { albedo, roughness, bump };
  }, [gl]);

  useEffect(() => {
    return () => {
      textures.albedo.dispose();
      textures.roughness.dispose();
      textures.bump.dispose();
    };
  }, [textures]);

  // 2. Exact Extruded 3D ZYFROST Pendant (watertight front + back caps both mapped to faceMat, seamless bevels to sideSilverMat)
  const pendantGeometry = useMemo(() => {
    const { shapes, uvTransform } = pendantData;
    const threeShapes = shapes.map((s) => {
      const shape = new THREE.Shape();
      s.outer.forEach(([x, y], idx) => {
        if (idx === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      });
      shape.closePath();

      s.holes.forEach((h) => {
        const hole = new THREE.Path();
        h.forEach(([x, y], idx) => {
          if (idx === 0) hole.moveTo(x, y);
          else hole.lineTo(x, y);
        });
        hole.closePath();
        shape.holes.push(hole);
      });

      return shape;
    });

    const depth = 0.14;
    const geo = new THREE.ExtrudeGeometry(threeShapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.018,
      bevelSegments: 6,
      curveSegments: 2,
    });

    geo.translate(0, 0, -depth / 2);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const { cx, cy, spanNorm, worldScale } = uvTransform;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = cx + (x / worldScale) * spanNorm;
      const v = 1 - (cy - (y / worldScale) * spanNorm);
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
    geo.computeVertexNormals();

    return geo;
  }, []);

  useEffect(() => {
    return () => {
      pendantGeometry.dispose();
    };
  }, [pendantGeometry]);

  // 3. Authentic silver & diamond-pavé PBR materials (shared seamlessly across front & back pendant caps)
  const { pendantMaterials, bailMaterial } = useMemo(() => {
    // Group 0: Shared front & back pendant face material (rich dark chrome metal + diamond-pavé relief)
    const faceMat = new THREE.MeshStandardMaterial({
      map: textures.albedo,
      roughnessMap: textures.roughness,
      bumpMap: textures.bump,
      bumpScale: 0.014,
      color: new THREE.Color("#e8edf5"),
      metalness: 0.72,
      roughness: 0.44,
      envMapIntensity: 1.4,
    });

    // Group 1: Seamless mirrored chrome 6-segment bevels & extruded side walls
    const sideSilverMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ced5e2"),
      metalness: 0.98,
      roughness: 0.14,
      envMapIntensity: 1.65,
    });

    const bailMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d0d7e4"),
      metalness: 0.98,
      roughness: 0.14,
      envMapIntensity: 1.65,
    });

    return {
      pendantMaterials: [faceMat, sideSilverMat],
      bailMaterial: bailMat,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      pendantMaterials.forEach((m) => m.dispose());
      bailMaterial.dispose();
    };
  }, [pendantMaterials, bailMaterial]);

  // 4. Preserved Complete Closed 3D Interlocking Sterling-Silver Necklace Loop
  const totalLinks = isCompact ? 64 : 78;

  const linkGeometry = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.062, 0.021, 16, 28);
    geo.rotateX(Math.PI / 2);
    geo.scale(0.76, 1.0, 1.38);
    return geo;
  }, []);

  const chainMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#cfd6e3"),
        metalness: 0.98,
        roughness: 0.14,
        envMapIntensity: 1.7,
      }),
    []
  );

  useEffect(() => {
    return () => {
      linkGeometry.dispose();
      chainMaterial.dispose();
    };
  }, [linkGeometry, chainMaterial]);

  const temp = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      tangent: new THREE.Vector3(),
      prevTangent: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      binormal: new THREE.Vector3(),
      rotAxis: new THREE.Vector3(),
      deltaQuat: new THREE.Quaternion(),
      quat: new THREE.Quaternion(),
      twistQuat: new THREE.Quaternion(),
      basisMat: new THREE.Matrix4(),
      loopPts: Array.from({ length: 11 }, () => new THREE.Vector3()),
      loopCurve: new THREE.CatmullRomCurve3(
        Array.from({ length: 11 }, () => new THREE.Vector3())
      ),
      pos: new THREE.Vector3(),
      anchorL: new THREE.Vector3(
        pendantData.bailAnchors.left[0],
        pendantData.bailAnchors.left[1],
        0
      ),
      anchorR: new THREE.Vector3(
        pendantData.bailAnchors.right[0],
        pendantData.bailAnchors.right[1],
        0
      ),
      pendantQuat: new THREE.Quaternion(),
      pendantEuler: new THREE.Euler(),
      camTarget: new THREE.Vector3(0, 0.22, 0),
      axisZ: new THREE.Vector3(0, 0, 1),
      startL: new THREE.Vector3(),
      startR: new THREE.Vector3(),
      localTmp: new THREE.Vector3(),
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const travel = THREE.MathUtils.clamp(travelProgressRef.current, 0, 1);
    const easedTravel = easeInOutQuad(travel);
    const ptr = pointerRef.current;
    const m = motionState.current;

    // Aspect-aware viewport width calculation so horizontal left travel aligns cleanly at 1024px, 1440px, and 1920px!
    const liveViewportW = typeof window !== "undefined" ? window.innerWidth : size.width;
    const liveIsDesktop = liveViewportW >= 1024;
    const liveIsCompactDesktop = liveIsDesktop && liveViewportW < 1280;
    const liveIsCompact = liveViewportW < 768;

    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.4);
    const halfFovTan = Math.tan(THREE.MathUtils.degToRad(32 / 2));
    const widthFitZ = 2.42 / (halfFovTan * aspect);
    const heroBaseZ = Math.max(liveIsCompact ? 11.4 : 11.0, widthFitZ);
    const detailsBaseZ = Math.max(
      liveIsCompact ? 11.4 : liveIsCompactDesktop ? 11.5 : 10.35,
      widthFitZ * 0.96
    );

    // Visible horizontal half-span in world units at settled Details camera distance
    const detailsHalfWidth = detailsBaseZ * halfFovTan * aspect;

    // Subtle hover inspection tilt when hovering 01..05 spec cards in Details Matter
    const featIdx = activeFeatureRef?.current ?? null;
    const featurePitchNudge =
      featIdx !== null && liveIsDesktop ? (featIdx === 3 ? 0.12 : -0.04) : 0;

    // 1. HORIZONTAL LEFT TRAVEL + CLEAN HARD STOP AT DETAILS MATTER + CAMERA TARGETS:
    //    Hero (travel=0): Dead-center X=0, Y=+0.42 (below navbar & cleanly above tagline)
    //    Journey (0 < travel < 1): Glides smoothly LEFT at a normal, natural speed
    //    Details Matter (travel=1): STOPS horizontal & vertical travel completely inside the open LEFT space!
    const desktopLeftTargetX = liveIsCompactDesktop
      ? -detailsHalfWidth * 0.2
      : -Math.min(detailsHalfWidth * 0.34, 1.88);
    const settledY = liveIsCompactDesktop ? -1.1 : -0.62;
    const settledScale = liveIsCompactDesktop ? 0.75 : 0.92;
    const targetPosX = liveIsDesktop ? easedTravel * desktopLeftTargetX : 0;
    const targetPosY = liveIsDesktop
      ? THREE.MathUtils.lerp(0.42, settledY, easedTravel)
      : liveIsCompact
      ? 0.64
      : 0.42;
    const targetScale = liveIsDesktop
      ? THREE.MathUtils.lerp(1.0, settledScale, easedTravel) + Math.sin(travel * Math.PI) * 0.035
      : 1.0;

    // Scroll-linked camera perspective orbit targets (computed first so settled pendant aims directly at camera!)
    const camTargetZ =
      THREE.MathUtils.lerp(heroBaseZ, detailsBaseZ, easedTravel) -
      Math.sin(travel * Math.PI) * (liveIsDesktop ? 0.58 : 0.3);
    const camTargetX =
      (liveIsDesktop
        ? easedTravel * (liveIsCompactDesktop ? 0.2 : 0.36) + Math.sin(travel * Math.PI) * 0.32
        : 0) +
      ptr.x * 0.14;
    const camTargetY =
      THREE.MathUtils.lerp(0.42, liveIsCompactDesktop ? 0.08 : 0.18, easedTravel) +
      Math.sin(travel * Math.PI) * 0.14 +
      ptr.y * 0.08;

    // 2. SINGLE UNIFIED FRONT-SETTLING ROTATION CONTROLLER:
    //    - Starts facing directly toward the camera (0 rad)
    //    - Intro showcase spin (t = 0.85s..5.45s): ONE smooth 360° (2*PI) turn revealing sides & backside,
    //      easing smoothly back to exact front-facing orientation (skipped if user starts scrolling immediately)
    //    - Scroll spin (travel 0 -> 1): ONE smooth 360° (2*PI) turn synchronized with left travel,
    //      easing directly back to exact camera-facing front orientation upon arrival at DETAILS MATTER.
    //    - Resting state (Hero & Details Matter): Subtle front-predominant breathing sway (±11.5°) + float;
    //      NEVER rests with its backside facing the camera!
    const introStart = 0.85;
    const introDuration = 4.6;
    const introEnd = introStart + introDuration;

    if (!m.introStarted && !m.introSkipped) {
      if (travel > 0.05) {
        m.introSkipped = true;
      } else if (t >= introStart) {
        m.introStarted = true;
      }
    }

    const introT = m.introSkipped
      ? 0
      : THREE.MathUtils.clamp((t - introStart) / introDuration, 0, 1);
    const introSpinYaw = m.introSkipped ? 0 : easeInOutSine(introT) * Math.PI * 2;

    // Exact 360° scroll-linked spin: both travel=0 (0) and travel=1 (2*PI) end strictly front-facing!
    const scrollYaw = easeInOutSine(travel) * Math.PI * 2;

    // Turn slightly toward the camera when settled on the LEFT in Details Matter so the ZYFROST front faces straight at the viewer
    const settledCameraFacingYaw = liveIsDesktop
      ? Math.atan2(camTargetX - targetPosX, Math.max(camTargetZ, 1)) * easedTravel
      : 0;

    // Subtle slow front-predominant resting rotation (±0.20 rad ≈ ±11.5°), smoothly blended after spin finishes
    const spinQuietFactor = 1 - Math.sin(travel * Math.PI) * 0.85;
    const restBlend = m.introSkipped
      ? THREE.MathUtils.smoothstep(t, 0.4, 1.4)
      : THREE.MathUtils.smoothstep(t, introEnd - 0.35, introEnd + 0.65);
    const restClock = m.introSkipped ? t : Math.max(0, t - introEnd);
    const restingFrontSway = Math.sin(restClock * 0.52) * 0.2 * restBlend * spinQuietFactor;

    const idlePitch = Math.sin(t * 0.34 + 0.4) * 0.045;
    const idleRoll = Math.cos(t * 0.28) * 0.025;
    const idleFloat = Math.sin(t * 0.72) * 0.055;
    const scrollPitch = Math.sin(travel * Math.PI) * 0.14;
    const scrollRoll = Math.sin(travel * Math.PI) * -0.075; // subtle banking tilt during left glide

    const targetYaw =
      introSpinYaw + scrollYaw + settledCameraFacingYaw + restingFrontSway + ptr.x * 0.16;
    const targetPitch = idlePitch - ptr.y * 0.09 + scrollPitch + featurePitchNudge;
    const targetRoll = idleRoll - ptr.x * 0.025 + scrollRoll;

    // Natural, responsive cinematic damping (normal speed, zero sluggish lag, zero jerk/teleport!)
    const moveLerp = 1 - Math.exp(-9.0 * dt);
    const rotLerp = 1 - Math.exp(-6.5 * dt);
    m.yaw += (targetYaw - m.yaw) * rotLerp;
    m.pitch += (targetPitch - m.pitch) * rotLerp;
    m.roll += (targetRoll - m.roll) * rotLerp;
    m.floatY += (idleFloat - m.floatY) * (1 - Math.exp(-3.8 * dt));
    m.posX += (targetPosX - m.posX) * moveLerp;
    m.posY += (targetPosY - m.posY) * moveLerp;
    m.scale += (targetScale - m.scale) * moveLerp;

    // Trailing physical inertia on closed silver chain (follows 360° spin cleanly with zero twisting!)
    const lag1 = 1 - Math.exp(-4.6 * dt);
    const lag2 = 1 - Math.exp(-3.2 * dt);
    m.chainYaw1 += (m.yaw - m.chainYaw1) * lag1;
    m.chainYaw2 += (m.chainYaw1 - m.chainYaw2) * lag2;
    m.chainPitch1 += (m.pitch - m.chainPitch1) * lag1;
    m.chainPitch2 += (m.chainPitch1 - m.chainPitch2) * lag2;
    m.chainX1 += (m.posX - m.chainX1) * lag1;
    m.chainX2 += (m.chainX1 - m.chainX2) * lag2;

    // Unified quaternion orientation applied to both pendant and chain bail anchors
    temp.pendantEuler.set(m.pitch, m.yaw, m.roll);
    temp.pendantQuat.setFromEuler(temp.pendantEuler);

    if (pendantGroupRef.current) {
      pendantGroupRef.current.position.set(0, m.floatY - 0.16, 0);
      pendantGroupRef.current.quaternion.copy(temp.pendantQuat);
    }

    if (assemblyRef.current) {
      assemblyRef.current.position.set(m.posX, m.posY, 0);
      assemblyRef.current.scale.setScalar(m.scale);
    }

    // 3. Apply Scroll-Linked Camera Orbit & Depth Shift (stops cleanly at travel=1!)
    const camLerp = 1 - Math.exp(-7.5 * dt);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, camLerp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, camLerp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, camLerp);

    // Camera lookAt settles smoothly and stops once arrived in Details Matter
    const lookX = liveIsDesktop ? easedTravel * -0.16 : 0;
    const lookY = THREE.MathUtils.lerp(0.22, liveIsCompactDesktop ? -0.14 : -0.05, easedTravel);
    temp.camTarget.set(lookX, lookY, 0);
    camera.lookAt(temp.camTarget);

    // 4. Update Closed 3D Sterling-Silver Chain Loop (1:1 continuous 360° follow + fluid inertia trail!)
    if (chainMeshRef.current && pendantGroupRef.current) {

      const pY = pendantGroupRef.current.position.y;
      const lagDelta1 = THREE.MathUtils.clamp(m.yaw - m.chainYaw1, -0.42, 0.42);
      // World-space horizontal travel drag trails the upper chain opposite to glide direction
      const horizDrag = THREE.MathUtils.clamp((m.chainX2 - m.posX) * 0.48, -0.38, 0.38);

      temp.startL.copy(temp.anchorL).applyQuaternion(temp.pendantQuat);
      temp.startL.y += pY;
      temp.startR.copy(temp.anchorR).applyQuaternion(temp.pendantQuat);
      temp.startR.y += pY;

      const archTemplate: [number, number, number, number][] = [
        [-0.31, 1.38, -0.02, 0.1],
        [-0.64, 1.82, -0.14, 0.38],
        [-0.84, 2.26, -0.34, 0.68],
        [-0.58, 2.58, -0.58, 0.9],
        [0.0, 2.68, -0.72, 1.0],
        [0.58, 2.58, -0.58, 0.9],
        [0.84, 2.26, -0.34, 0.68],
        [0.64, 1.82, -0.14, 0.38],
        [0.31, 1.38, -0.02, 0.1],
      ];

      temp.loopPts[0].copy(temp.startL);
      temp.loopPts[10].copy(temp.startR);

      for (let k = 0; k < archTemplate.length; k++) {
        const [bx, by, bz, w] = archTemplate[k];
        if (k === 0 || k === archTemplate.length - 1) {
          temp.localTmp.set(bx, by, bz).applyQuaternion(temp.pendantQuat);
          temp.loopPts[k + 1].set(temp.localTmp.x, temp.localTmp.y + pY, temp.localTmp.z);
        } else {
          // Full 1:1 follow of m.chainYaw2 keeps the closed loop untwisted across infinite 360° rotations,
          // while clamped rotational lag + organic wave add realistic heavy silver chain inertia!
          const swirlAngle =
            m.chainYaw2 +
            lagDelta1 * (1 - w) * 0.45 +
            Math.sin(t * 0.62 - w * 1.9) * (0.032 + 0.048 * w);

          const cosA = Math.cos(swirlAngle);
          const sinA = Math.sin(swirlAngle);
          const localSwayX = Math.sin(t * 0.72 - w * 2.0) * 0.035 * w;
          const localSwayZ = Math.cos(t * 0.55 - w * 1.6) * 0.055 * w;

          const rx = (bx + localSwayX) * cosA - (bz + localSwayZ) * sinA + horizDrag * w;
          const rz = (bx + localSwayX) * sinA + (bz + localSwayZ) * cosA;
          const ry = by + pY * (1 - w * 0.48) + m.chainPitch2 * 0.14 * w;

          temp.loopPts[k + 1].set(rx, ry, rz);
        }
      }

      temp.loopCurve.points = temp.loopPts;

      temp.loopCurve.getTangent(0, temp.prevTangent).normalize();
      temp.normal.set(0, 0, 1);
      if (Math.abs(temp.prevTangent.dot(temp.normal)) > 0.92) {
        temp.normal.set(1, 0, 0);
      }
      temp.normal
        .addScaledVector(temp.prevTangent, -temp.prevTangent.dot(temp.normal))
        .normalize();

      for (let i = 0; i < totalLinks; i++) {
        const u = i / (totalLinks - 1);
        temp.loopCurve.getPoint(u, temp.pos);
        temp.loopCurve.getTangent(u, temp.tangent).normalize();

        if (i > 0) {
          temp.rotAxis.crossVectors(temp.prevTangent, temp.tangent);
          const sinAng = temp.rotAxis.length();
          if (sinAng > 1e-5) {
            temp.rotAxis.divideScalar(sinAng);
            const cosAng = THREE.MathUtils.clamp(
              temp.prevTangent.dot(temp.tangent),
              -1,
              1
            );
            temp.deltaQuat.setFromAxisAngle(
              temp.rotAxis,
              Math.atan2(sinAng, cosAng)
            );
            temp.normal.applyQuaternion(temp.deltaQuat).normalize();
          }
          temp.prevTangent.copy(temp.tangent);
        }

        temp.binormal.crossVectors(temp.tangent, temp.normal).normalize();
        temp.basisMat.makeBasis(temp.normal, temp.binormal, temp.tangent);
        temp.quat.setFromRotationMatrix(temp.basisMat);

        const linkAngle = (i % 2) * (Math.PI / 2) + i * 0.04;
        temp.twistQuat.setFromAxisAngle(temp.axisZ, linkAngle);
        temp.quat.multiply(temp.twistQuat);

        temp.dummy.position.copy(temp.pos);
        temp.dummy.quaternion.copy(temp.quat);
        temp.dummy.scale.setScalar(0.95);
        temp.dummy.updateMatrix();
        chainMeshRef.current.setMatrixAt(i, temp.dummy.matrix);
      }

      chainMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const bailTop = pendantData.bailAnchors.top;

  return (
    <>
      <StudioSilverEnvironment />

      {/* Preserved Balanced Jewelry Studio Lighting */}
      <ambientLight intensity={0.08} color="#d4deee" />
      <hemisphereLight args={["#dfe7f4", "#121620", 0.18]} />
      <directionalLight position={[-3.8, 5.4, 5.8]} intensity={1.15} color="#ffffff" />
      <directionalLight position={[4.6, 1.6, 3.8]} intensity={0.55} color="#c6d8f2" />
      <directionalLight position={[0.0, 3.2, -5.2]} intensity={0.95} color="#d2e4ff" />

      <group ref={assemblyRef} position={[0, 0.42, 0]}>
        <group ref={pendantGroupRef}>
          <mesh geometry={pendantGeometry} material={pendantMaterials} />

          <mesh
            position={[bailTop[0], bailTop[1] - 0.12, -0.055]}
            rotation={[0, Math.PI / 2, 0]}
            material={bailMaterial}
          >
            <torusGeometry args={[0.13, 0.036, 18, 36]} />
          </mesh>
        </group>

        <instancedMesh
          ref={chainMeshRef}
          args={[linkGeometry, chainMaterial, totalLinks]}
          frustumCulled={false}
        />
      </group>
    </>
  );
}

export function HeroNecklace3D({
  travelProgressRef,
  pointerRef,
  activeFeatureRef,
}: HeroNecklaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const [inView, setInView] = useState(true);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl2") || test.getContext("webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.01, rootMargin: "200px 0px" }
      );
      observer.observe(el);
    }

    return () => {
      observer?.disconnect();
    };
  }, []);

  if (reducedMotion || !webglOk) {
    return (
      <div
        ref={containerRef}
        className="flex h-full w-full items-center justify-center mix-blend-screen"
      >
        <img
          src="/media/zyfrost-pendant.webp"
          alt="ZYFROST silver chain and diamond-encrusted chrome orbital pendant"
          fetchPriority="high"
          className="h-full max-h-[460px] w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={isTouch ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.42, 11.0], fov: 32 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
          powerPreference: "high-performance",
        }}
      >
        <ZyfrostNecklaceRig
          travelProgressRef={travelProgressRef}
          pointerRef={pointerRef}
          activeFeatureRef={activeFeatureRef}
        />
      </Canvas>
    </div>
  );
}
