
export async function createAsterionTerrain(THREE, options = {}) {
  const size = options.size ?? 8000;
  const segments = options.segments ?? 1024;
  const maxHeight = options.maxHeight ?? 620;
  const sectorCount = options.sectorCount ?? 4;

  const sectorSegments = segments / sectorCount;

  if (!Number.isInteger(sectorSegments)) {
    throw new Error(
      'Количество segments должно делиться на sectorCount без остатка'
    );
  }

  // ===== ЗАГРУЗКА КАРТЫ ВЫСОТ =====
  const loader = new THREE.TextureLoader();

  const texture = await loader.loadAsync(
    './textures/asterion_heightmap_8km_16bit.png'
  );

  const image = texture.image;

  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;

  const ctx = canvas.getContext('2d', {
    willReadFrequently: true
  });

  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(
    0, 0, image.width, image.height
  );

  const pixels = imageData.data;

  // ===== ВЫСОТА ПО КАРТЕ =====
  function heightAt(worldX, worldZ) {
    const u = THREE.MathUtils.clamp(
      (worldX + size / 2) / size, 0, 1
    );

    const v = THREE.MathUtils.clamp(
      (worldZ + size / 2) / size, 0, 1
    );

    const px = u * (image.width - 1);
    const py = v * (image.height - 1);

    const x0 = Math.floor(px);
    const y0 = Math.floor(py);
    const x1 = Math.min(x0 + 1, image.width - 1);
    const y1 = Math.min(y0 + 1, image.height - 1);

    const fx = px - x0;
    const fy = py - y0;

    function brightness(x, y) {
      const i = (y * image.width + x) * 4;

      return (
        pixels[i] * 0.299 +
        pixels[i + 1] * 0.587 +
        pixels[i + 2] * 0.114
      ) / 255;
    }

    const a =
      brightness(x0, y0) * (1 - fx) +
      brightness(x1, y0) * fx;

    const b =
      brightness(x0, y1) * (1 - fx) +
      brightness(x1, y1) * fx;

    return (a * (1 - fy) + b * fy) * maxHeight;
  }

  // ===== СОЗДАЁМ ОБЩУЮ ГЕОМЕТРИЮ =====
  // Она нужна для расчёта общей высоты и нормалей
  const baseGeometry = new THREE.PlaneGeometry(
    size, size, segments, segments
  );

  baseGeometry.rotateX(-Math.PI / 2);

  const basePositions = baseGeometry.attributes.position;

  const rowSize = segments + 1;
  const terrainStep = size / segments;

  let minHeight = Infinity;
  let maxTerrainHeight = -Infinity;

  for (let i = 0; i < basePositions.count; i++) {
    const worldX = basePositions.getX(i);
    const worldZ = basePositions.getZ(i);

    const height = heightAt(worldX, worldZ);

    basePositions.setY(i, height);

    minHeight = Math.min(minHeight, height);
    maxTerrainHeight = Math.max(maxTerrainHeight, height);
  }

  basePositions.needsUpdate = true;

  baseGeometry.computeVertexNormals();
  baseGeometry.computeBoundingBox();
  baseGeometry.computeBoundingSphere();

  // ===== ОБЩАЯ КАРТА ВЫСОТ ДЛЯ ВСЕХ СЕКТОРОВ =====
  const heightGrid = new Float32Array(
    (segments + 1) * (segments + 1)
  );

  for (let i = 0; i < heightGrid.length; i++) {
    heightGrid[i] = basePositions.getY(i);
  }
 
  // ===== ЕДИНЫЕ ИЗВИЛИСТЫЕ ТРАЕКТОРИИ БОЛЬШИХ ДОРОГ =====

  const roadCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-size / 2, 0, -size / 2),
      new THREE.Vector3(-3000, 0, -2850),
      new THREE.Vector3(-2200, 0, -1900),
      new THREE.Vector3(-1300, 0, -1550),
      new THREE.Vector3(-650, 0, -650),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(850, 0, 550),
      new THREE.Vector3(1700, 0, 1450),
      new THREE.Vector3(2500, 0, 2050),
      new THREE.Vector3(3300, 0, 3200),
      new THREE.Vector3(size / 2, 0, size / 2)
    ], false, 'centripetal'),

    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-size / 2, 0, size / 2),
      new THREE.Vector3(-3300, 0, 3200),
      new THREE.Vector3(-2500, 0, 2050),
      new THREE.Vector3(-1700, 0, 1450),
      new THREE.Vector3(-850, 0, 550),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(650, 0, -650),
      new THREE.Vector3(1300, 0, -1550),
      new THREE.Vector3(2200, 0, -1900),
      new THREE.Vector3(3000, 0, -2850),
      new THREE.Vector3(size / 2, 0, -size / 2)
    ], false, 'centripetal')
  ];

  const ROAD_HALF_WIDTH = 6.0;
  const ROAD_DEPTH = 0.45;
  const ROAD_SEGMENTS = 8000;

  // Предварительно рассчитываем точки кривых.
  // Они будут использоваться геометрией и расчётом высоты.
  const roadCurveSamples = roadCurves.map(curve =>
    curve.getSpacedPoints(ROAD_SEGMENTS)
  );


  
  
  // ===== ФИЗИЧЕСКОЕ УГЛУБЛЕНИЕ С НЕРOВНЫМИ КРАЯМИ =====

  const ROAD_CUT_DEPTH = 2.2;
  const ROAD_CUT_BASE_WIDTH = 22.0;

  // Плавная нерегулярность краёв выемки.
  function getCutEdgeVariation(t, side) {
    const phase = side === 0 ? 0.0 : 2.7;

    return (
      Math.sin(t * 37.0 + phase) * 2.8 +
      Math.sin(t * 91.0 + phase * 1.6) * 1.4 +
      Math.sin(t * 211.0 + phase * 2.3) * 0.7
    );
  }

  // Быстрый поиск индекса по координате X.
  // Контрольные точки обеих кривых расположены
  // последовательно по X.
  function lowerBoundX(samples, targetX) {
    let low = 0;
    let high = samples.length;

    while (low < high) {
      const mid = (low + high) >> 1;

      if (samples[mid].x < targetX) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    return low;
  }

  // Ищем ближайший участок CatmullRom,
// проверяя только соседние точки по X.
function getRoadCutDepth(worldX, worldZ) {
  let deepestCut = 0;

  for (let curveIndex = 0; curveIndex < roadCurveSamples.length; curveIndex++) {
    const samples = roadCurveSamples[curveIndex];
    const curve = roadCurves[curveIndex];

   let low = 0;
let high = samples.length - 1;

while (low < high) {
  const mid = (low + high) >> 1;

  if (samples[mid].x < worldX) {
    low = mid + 1;
  } else {
    high = mid;
  }
}

let bestDistanceSq = Infinity;
let bestIndex = low;

const searchRadius = 24;

for (
  let i = Math.max(0, low - searchRadius);
  i <= Math.min(samples.length - 1, low + searchRadius);
  i++
) {
  const p = samples[i];

  const dx = worldX - p.x;
  const dz = worldZ - p.z;
  const distanceSq = dx * dx + dz * dz;

  if (distanceSq < bestDistanceSq) {
    bestDistanceSq = distanceSq;
    bestIndex = i;
  }
}

const distance = Math.sqrt(bestDistanceSq);

    if (distance >= 40) continue;

    // Положение вдоль дороги в метрах.
    const along = (bestIndex / ROAD_SEGMENTS) * curve.getLength();

    // Направление дороги.
    const tangent = curve.getTangentAt(
      bestIndex / ROAD_SEGMENTS
    );

    const point = samples[bestIndex];

    // Определяем, с какой стороны дороги находится точка.
    const sideValue =
      tangent.x * (worldZ - point.z) -
      tangent.z * (worldX - point.x);

    const sidePhase = sideValue < 0 ? 0 : 2.1;

    // Неровный контур выемки.
    const edgeNoise =
      Math.sin(along * 0.035 + sidePhase) * 3.5 +
      Math.sin(along * 0.081 + sidePhase * 1.7) * 2.0 +
      Math.sin(along * 0.17 + sidePhase * 2.3) * 0.8;

    const cutWidth = 8.5 + edgeNoise * 0.6;

    // Небольшие изменения глубины вдоль дороги.
    const depthNoise =
      Math.sin(along * 0.045 + sidePhase) * 0.25 +
      Math.sin(along * 0.12 + sidePhase * 2.0) * 0.12;

    const cutDepth = 2.6 + depthNoise;

    if (distance >= cutWidth) continue;

    const t = distance / cutWidth;

    // Плавное, но неровное углубление.
    const profile =
      1 - THREE.MathUtils.smoothstep(t, 0, 1);

    const cut = cutDepth * profile;

    deepestCut = Math.max(deepestCut, cut);
  }

  return deepestCut;
}

// ===== ПРИМЕНЯЕМ ФИЗИЧЕСКУЮ ВЫЕМКУ К РЕЛЬЕФУ =====
for (let z = 0; z <= segments; z++) {
  for (let x = 0; x <= segments; x++) {
    const index = x + z * rowSize;

    const worldX = -size / 2 + x * terrainStep;
    const worldZ = -size / 2 + z * terrainStep;

    heightGrid[index] -= getRoadCutDepth(worldX, worldZ);
  }
}

  // ===== ВЫСОТА РЕАЛЬНОЙ ТРЕУГОЛЬНОЙ ПОВЕРХНОСТИ =====
  function surfaceHeightAt(worldX, worldZ) {
    const gx = THREE.MathUtils.clamp(
      (worldX + size / 2) / terrainStep,
      0,
      segments
    );

    const gz = THREE.MathUtils.clamp(
      (worldZ + size / 2) / terrainStep,
      0,
      segments
    );

    const ix = Math.min(Math.floor(gx), segments - 1);
    const iz = Math.min(Math.floor(gz), segments - 1);

    const fx = gx - ix;
    const fz = gz - iz;

    const a = ix + iz * rowSize;
    const b = ix + (iz + 1) * rowSize;
    const c = (ix + 1) + (iz + 1) * rowSize;
    const d = (ix + 1) + iz * rowSize;

    const hA = heightGrid[a];
    const hB = heightGrid[b];
    const hC = heightGrid[c];
    const hD = heightGrid[d];

    if (fx + fz <= 1) {
      return (
        hA * (1 - fx - fz) +
        hB * fz +
        hD * fx
      );
    }

    return (
      hB * (1 - fx) +
      hC * (fx + fz - 1) +
      hD * (1 - fz)
    );
  }


    // ===== ВЫСОТА ПОВЕРХНОСТИ С УЧЁТОМ ДОРОГ =====
  
function roadSurfaceHeightAt(worldX, worldZ) {

  const groundHeight = surfaceHeightAt(worldX, worldZ);

  const halfWidth = 6.0;
  const roadDepth = 0.45;

  // Тот же профиль, который используется
  // при построении геометрии дорожного полотна.
  function getRoadDepth(distance) {

    if (distance >= halfWidth) return 0;

    const normalized = distance / halfWidth;

    const centerProfile =
      1 - THREE.MathUtils.smoothstep(
        normalized,
        0.0,
        0.75
      );

    const edgeProfile =
      1 - THREE.MathUtils.smoothstep(
        normalized,
        0.75,
        1.0
      );

    const profile = Math.max(
      centerProfile,
      edgeProfile * 0.25
    );

    return roadDepth * profile;
  }

  // Ищем ближайшее расстояние до центра кривой.
  function getRoadDistance(sign) {

    let bestDistance = Infinity;

    const searchStart = Math.max(
      -size / 2,
      worldX - 16
    );

    const searchEnd = Math.min(
      size / 2,
      worldX + 16
    );

    const searchStep = 0.5;

    for (
      let x = searchStart;
      x <= searchEnd;
      x += searchStep
    ) {

      const centerZ = getRoadCenterZ(x, sign);

      const dx = worldX - x;
      const dz = worldZ - centerZ;

      const distance = Math.sqrt(
        dx * dx + dz * dz
      );

      if (distance < bestDistance) {
        bestDistance = distance;
      }
    }

    return bestDistance;
  }

  const distance1 = getRoadDistance(1);
  const distance2 = getRoadDistance(-1);

  const depth1 = getRoadDepth(distance1);
  const depth2 = getRoadDepth(distance2);

  return groundHeight - Math.max(depth1, depth2);
}


 // ===== ВРЕМЕННАЯ ТЕКСТУРА ТРАВЫ НА ВСЕЙ КАРТЕ =====
const grassTexture = new THREE.TextureLoader().load(
  './textures/Poliigon_GrassPatchyGround_4585_BaseColor.jpg'
);

grassTexture.colorSpace = THREE.SRGBColorSpace;
grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;

// Повторяем текстуру по всей карте
const repeatCount = size / 80;
grassTexture.repeat.set(repeatCount, repeatCount);

// ===== ТЕКСТУРА ПЕСКА =====
const sandTexture = new THREE.TextureLoader().load(
  './textures/Pesok.webp'
);

sandTexture.colorSpace = THREE.SRGBColorSpace;
sandTexture.wrapS = THREE.RepeatWrapping;
sandTexture.wrapT = THREE.RepeatWrapping;
sandTexture.repeat.set(repeatCount, repeatCount);
sandTexture.anisotropy = 8;

const material = new THREE.MeshStandardMaterial({
  map: grassTexture,
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});

// ===== ТЕКСТУРА И МАТЕРИАЛ БОЛЬШИХ ДОРОГ =====
const roadTexture = new THREE.TextureLoader().load(
  './textures/Dorojka_les.jpg'
);

roadTexture.colorSpace = THREE.SRGBColorSpace;
roadTexture.wrapS = THREE.RepeatWrapping;
roadTexture.wrapT = THREE.RepeatWrapping;
roadTexture.anisotropy = 8;

const roadMaterial = new THREE.MeshStandardMaterial({
  map: roadTexture,
  roughness: 1,
  metalness: 0,
  side: THREE.DoubleSide
});

  // ===== ВЫРЕЗ ПОД СТАРЫЙ СТАРТОВЫЙ ЛЕС =====
material.onBeforeCompile = (shader) => {

  // Передаём текстуру песка в шейдер
  shader.uniforms.sandMap = {
    value: sandTexture
  };

  // ===== VERTEX SHADER =====
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
     varying vec2 vAsterionWorldXZ;
     varying float vAsterionHeight;`
  );

  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
     vAsterionWorldXZ = position.xz;
     vAsterionHeight = position.y;`
  );

  // ===== FRAGMENT SHADER =====
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
     varying vec2 vAsterionWorldXZ;
     varying float vAsterionHeight;
     uniform sampler2D sandMap;`
  );

    shader.fragmentShader = shader.fragmentShader.replace(
  '#include <clipping_planes_fragment>',
  `#include <clipping_planes_fragment>

   vec2 forestOffset =
     vAsterionWorldXZ - vec2(-3200.0, 2800.0);

   float forestDistance = length(forestOffset);
   float forestAngle = atan(forestOffset.y, forestOffset.x);

   float forestWave =
     sin(forestAngle * 5.0 + 0.7) * 3.0 +
     sin(forestAngle * 9.0 + 1.8) * 1.6 +
     sin(forestAngle * 15.0 + 0.4) * 0.8;

   float forestCutRadius = 115.0 + forestWave;

   if (forestDistance < forestCutRadius) {
     discard;
   }
  `
);
        `#include <clipping_planes_fragment>

   vec2 forestOffset =
     vAsterionWorldXZ - vec2(-3200.0, 2800.0);

   float forestDistance = length(forestOffset);
   float forestAngle = atan(forestOffset.y, forestOffset.x);

   float forestWave =
     sin(forestAngle * 5.0 + 0.7) * 3.0 +
     sin(forestAngle * 9.0 + 1.8) * 1.6 +
     sin(forestAngle * 15.0 + 0.4) * 0.8;

   float forestCutRadius = 115.0 + forestWave;
     if (forestDistance < forestCutRadius) {
     discard;
   }
  `
);

   if (forestDistance < forestCutRadius) {
     discard;
   }
  `
);
      `#include <clipping_planes_fragment>

       vec2 forestOffset =
         vAsterionWorldXZ - vec2(-3200.0, 2800.0);

       float forestDistance = length(forestOffset);
       float forestAngle = atan(forestOffset.y, forestOffset.x);

       float forestWave =
         sin(forestAngle * 5.0 + 0.7) * 3.0 +
         sin(forestAngle * 9.0 + 1.8) * 1.6 +
         sin(forestAngle * 15.0 + 0.4) * 0.8;

       float forestCutRadius = 115.0 + forestWave;
if (forestDistance < forestCutRadius) { discard; }

      `
    );
  };

  // ===== ГРУППА СЕКТОРОВ =====
  const terrain = new THREE.Group();

  terrain.name = 'Asterion_Terrain';

  const sectorSize = size / sectorCount;
  const localRowSize = sectorSegments + 1;

  const baseNormals = baseGeometry.attributes.normal;

 
  // ===== ПОДГОТОВКА ДАННЫХ ДЛЯ ДИНАМИЧЕСКИХ СЕКТОРОВ =====
// Переносим изменённые высоты обратно в общую геометрию.
for (let i = 0; i < basePositions.count; i++) {
  basePositions.setY(i, heightGrid[i]);
}

basePositions.needsUpdate = true;

// Пересчитываем нормали с учётом дорожных выемок.
baseGeometry.computeVertexNormals();
  const normalGrid = new Float32Array(
    (segments + 1) * (segments + 1) * 3
  );

  for (let i = 0; i < basePositions.count; i++) {
    normalGrid[i * 3] = baseNormals.getX(i);
    normalGrid[i * 3 + 1] = baseNormals.getY(i);
    normalGrid[i * 3 + 2] = baseNormals.getZ(i);
  }

  // Общая геометрия больше не нужна:
  // высоты и нормали уже сохранены в массивах.
  baseGeometry.dispose();

  // Здесь хранятся ссылки на загруженные сектора.
  const sectorMeshes = new Array(
    sectorCount * sectorCount
  ).fill(null);

// ===== ЕСТЕСТВЕННЫЕ ИЗВИЛИСТЫЕ ДОРОГИ =====


function getRoadCenterZ(x, sign) {

  const t = THREE.MathUtils.clamp(
    (x + size / 2) / size,
    0,
    1
  );

  const wideTurns =
    65 * Math.sin(t * Math.PI * 3.2 + 0.4) +
    42 * Math.sin(t * Math.PI * 5.4 + 1.7);

  const tightTurns =
    18 * Math.sin(t * Math.PI * 11.0 + 0.8) +
    12 * Math.sin(t * Math.PI * 17.0 + 2.1);

  const smallTurns =
    6 * Math.sin(t * Math.PI * 29.0 + 0.5);

  const edgeFade = Math.sin(Math.PI * t);

  const bend =
    (wideTurns + tightTurns + smallTurns) * edgeFade;

  return sign * (x + bend);
}



// ===== СОЗДАНИЕ ДИАГОНАЛЬНОЙ ДОРОГИ В СЕКТОРЕ =====


function createRoadInSector(
  sector,
  minX,
  maxX,
  minZ,
  maxZ,
  curveIndex
) {
  const curve = roadCurves[curveIndex];

  // Увеличенная ширина дороги.
  const halfWidth = 11.5;
  function getRoadEdgeVariation(t, side) {
  const phase = side === 0 ? 0 : 2.4;

  return (
    Math.sin(t * 173.0 + phase) * 2.5 +
    Math.sin(t * 397.0 + phase * 1.7) * 1.4 +
    Math.sin(t * 71.0 + phase * 2.1) * 2.0 +
    Math.sin(t * 23.0 + phase * 3.0) * 1.8
  );
}

  // Более выраженное заглубление.
  const roadDepth = 1.8;

  const crossSegments = 20;
  const margin = halfWidth + 5;

  const samples = roadCurveSamples[curveIndex];

  // Ищем участки кривой, проходящие через сектор.
  const ranges = [];
  let rangeStart = -1;
  let rangeEnd = -1;

  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];

    const inside =
      p.x >= minX - margin &&
      p.x <= maxX + margin &&
      p.z >= minZ - margin &&
      p.z <= maxZ + margin;

    if (inside) {
      if (rangeStart === -1) {
        rangeStart = Math.max(0, i - 1);
      }

      rangeEnd = Math.min(samples.length - 1, i + 1);
    } else if (rangeStart !== -1) {
      if (rangeEnd - rangeStart >= 2) {
        ranges.push([rangeStart, rangeEnd]);
      }

      rangeStart = -1;
      rangeEnd = -1;
    }
  }

  if (rangeStart !== -1 && rangeEnd - rangeStart >= 2) {
    ranges.push([rangeStart, rangeEnd]);
  }

  // Создаём отдельную полосу для каждого участка кривой.
  for (const [start, end] of ranges) {
    const alongSegments = end - start;

    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = start; i <= end; i++) {
      const t = i / ROAD_SEGMENTS;

      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();

      // Перпендикуляр к направлению движения.
      const side = new THREE.Vector3(
        tangent.z,
        0,
        -tangent.x
      ).normalize();

      for (let j = 0; j <= crossSegments; j++) {
        const u = j / crossSegments;

       const leftWidth =
  halfWidth + getRoadEdgeVariation(t, 0);

const rightWidth =
  halfWidth + getRoadEdgeVariation(t, 1);

const offset = u < 0.5
  ? -leftWidth + u * 2 * leftWidth
  : (u - 0.5) * 2 * rightWidth;

const worldX = point.x + side.x * offset;
const worldZ = point.z + side.z * offset;

const groundY = surfaceHeightAt(worldX, worldZ);

const normalizedDistance = Math.abs(u * 2 - 1);

const profile =
  1 - THREE.MathUtils.smoothstep(
    normalizedDistance,
    0.0,
    1.0
  );

const roadY = groundY + 0.45;

positions.push(worldX, roadY, worldZ);
uvs.push(
  u,
  (i / ROAD_SEGMENTS) * curve.getLength() / 5
);
      }
    }

    const rowLength = crossSegments + 1;

    for (let i = 0; i < alongSegments; i++) {
      for (let j = 0; j < crossSegments; j++) {
        const a = i * rowLength + j;
        const b = a + rowLength;
        const c = a + 1;
        const d = b + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const roadGeometry = new THREE.BufferGeometry();

    roadGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    roadGeometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(uvs, 2)
    );

    roadGeometry.setIndex(indices);
    roadGeometry.computeVertexNormals();
    roadGeometry.computeBoundingBox();
    roadGeometry.computeBoundingSphere();

    const roadMesh = new THREE.Mesh(
      roadGeometry,
      roadMaterial
    );

    roadMesh.name =
      `Asterion_Road_${curveIndex}_${sector.userData.sectorX}_${sector.userData.sectorZ}`;

    roadMesh.receiveShadow = true;
    roadMesh.castShadow = false;
    roadMesh.userData.isAsterionRoad = true;

    sector.add(roadMesh);
  }
}


  // ===== СОЗДАНИЕ ОДНОГО СЕКТОРА =====
  function createSector(sx, sz) {

    const sectorGeometry = new THREE.PlaneGeometry(
      sectorSize,
      sectorSize,
      sectorSegments,
      sectorSegments
    );

    sectorGeometry.rotateX(-Math.PI / 2);

    const sectorPositions =
      sectorGeometry.attributes.position;

    const sectorNormals =
      sectorGeometry.attributes.normal;

    for (let z = 0; z <= sectorSegments; z++) {
      for (let x = 0; x <= sectorSegments; x++) {

        const localIndex = x + z * localRowSize;

        const globalX = sx * sectorSegments + x;
        const globalZ = sz * sectorSegments + z;

        const globalIndex = globalX + globalZ * rowSize;

        sectorPositions.setXYZ(
          localIndex,
          -size / 2 + globalX * terrainStep,
          heightGrid[globalIndex],
          -size / 2 + globalZ * terrainStep
        );

        sectorNormals.setXYZ(
          localIndex,
          normalGrid[globalIndex * 3],
          normalGrid[globalIndex * 3 + 1],
          normalGrid[globalIndex * 3 + 2]
        );
      }
    }

    sectorPositions.needsUpdate = true;
    sectorNormals.needsUpdate = true;

    sectorGeometry.computeBoundingBox();
    sectorGeometry.computeBoundingSphere();

    const sector = new THREE.Mesh(
      sectorGeometry,
      material
    );

    sector.name = `Asterion_Sector_${sx}_${sz}`;
    sector.receiveShadow = true;
    sector.castShadow = false;

    sector.userData.sectorX = sx;
    sector.userData.sectorZ = sz;

    // ===== ВНЕШНЯЯ ГРАНИЦА СЕКТОРА =====
    const borderPoints = [];

    // Верхняя сторона
    for (let x = 0; x <= sectorSegments; x++) {
      const i = x;

      borderPoints.push(
        new THREE.Vector3(
          sectorPositions.getX(i),
          sectorPositions.getY(i) + 1.5,
          sectorPositions.getZ(i)
        )
      );
    }

    // Правая сторона
    for (let z = 1; z <= sectorSegments; z++) {
      const i = sectorSegments + z * localRowSize;

      borderPoints.push(
        new THREE.Vector3(
          sectorPositions.getX(i),
          sectorPositions.getY(i) + 1.5,
          sectorPositions.getZ(i)
        )
      );
    }

    // Нижняя сторона
    for (let x = sectorSegments - 1; x >= 0; x--) {
      const i = x + sectorSegments * localRowSize;

      borderPoints.push(
        new THREE.Vector3(
          sectorPositions.getX(i),
          sectorPositions.getY(i) + 1.5,
          sectorPositions.getZ(i)
        )
      );
    }

    // Левая сторона
    for (let z = sectorSegments - 1; z > 0; z--) {
      const i = z * localRowSize;

      borderPoints.push(
        new THREE.Vector3(
          sectorPositions.getX(i),
          sectorPositions.getY(i) + 1.5,
          sectorPositions.getZ(i)
        )
      );
    }

    const borderGeometry = new THREE.BufferGeometry()
      .setFromPoints(borderPoints);

    const borderMaterial = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.9,
      depthTest: true
    });

    const sectorBorder = new THREE.LineLoop(
      borderGeometry,
      borderMaterial
    );

    sectorBorder.name = `Sector_Border_${sx}_${sz}`;
    sectorBorder.userData.isSectorBorder = true;

    
sector.add(sectorBorder);

// ===== ДОРОГИ ВНУТРИ СЕКТОРА =====
const minX = -size / 2 + sx * sectorSize;
const maxX = minX + sectorSize;

const minZ = -size / 2 + sz * sectorSize;
const maxZ = minZ + sectorSize;

// Первая диагональ: z = x
createRoadInSector(
  sector,
  minX,
  maxX,
  minZ,
  maxZ,
  0
);

createRoadInSector(
  sector,
  minX,
  maxX,
  minZ,
  maxZ,
  1
);
terrain.add(sector);

return sector;
  }

  // ===== ВЫГРУЗКА СЕКТОРА ИЗ ПАМЯТИ =====
  function unloadSector(sector) {

    terrain.remove(sector);

    // ===== ОСВОБОЖДАЕМ ПАМЯТЬ ДОЧЕРНИХ ОБЪЕКТОВ =====
for (const child of sector.children) {

  // Геометрия рамки сектора.
  if (child.userData.isSectorBorder) {
    child.geometry.dispose();
    child.material.dispose();
  }

  // Геометрия дороги.
  if (child.userData.isAsterionRoad) {
    child.geometry.dispose();
  }
}

    // Освобождаем геометрию земли.
    // Общий материал material НЕ удаляем.
    sector.geometry.dispose();
  }

  // ===== ДИНАМИЧЕСКАЯ ЗАГРУЗКА И ВЫГРУЗКА =====
  function updateSectors(playerX, playerZ, radius = 3000) {

    for (let sz = 0; sz < sectorCount; sz++) {
      for (let sx = 0; sx < sectorCount; sx++) {

        const index = sx + sz * sectorCount;

        const minX = -size / 2 + sx * sectorSize;
        const maxX = minX + sectorSize;

        const minZ = -size / 2 + sz * sectorSize;
        const maxZ = minZ + sectorSize;

        const dx = Math.max(
          minX - playerX,
          0,
          playerX - maxX
        );

        const dz = Math.max(
          minZ - playerZ,
          0,
          playerZ - maxZ
        );

        const distance = Math.sqrt(dx * dx + dz * dz);

        const shouldBeLoaded = distance <= radius;

        // Сектор нужен, но ещё не создан.
        if (shouldBeLoaded && !sectorMeshes[index]) {
          sectorMeshes[index] = createSector(sx, sz);
        }

        // Сектор больше не нужен.
        else if (!shouldBeLoaded && sectorMeshes[index]) {
          unloadSector(sectorMeshes[index]);
          sectorMeshes[index] = null;
        }
      }
    }
  }

  // ===== ПЕРВИЧНАЯ ЗАГРУЗКА СЕКТОРОВ =====
updateSectors(0, 0, 3000);

  // Общие данные доступны через terrain.userData
  terrain.userData = {
    worldSize: size,
    minHeight,
    maxHeight: maxTerrainHeight,
    heightAt,
    surfaceHeightAt: roadSurfaceHeightAt,
    sectorCount,
    sectorSize,
    updateSectors
  };

  return terrain;
}
