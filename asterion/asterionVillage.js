// ===== ДЕРЕВНЯ АСТЕРИОНА =====
export function createAsterionVillage(THREE) {
  const arenaVillage = new THREE.Group();
  arenaVillage.name = 'Asterion_StartingVillage';
  arenaVillage.position.set(-3200, 0, 2800);

  // ===== ПЕРВЫЙ ДОМ ДЕРЕВНИ =====
  function createAsterionHouse(THREE) {
  const house = new THREE.Group();
  house.name = 'Asterion_FirstHouse';

  const stone = new THREE.MeshStandardMaterial({ color: 0x77736b });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x39251a });

  // ===== ТЕКСТУРА СТЕН ДОМА =====
const wallTexture = new THREE.TextureLoader().load(
  './textures/Стена.webp'
);

wallTexture.colorSpace = THREE.SRGBColorSpace;
wallTexture.wrapS = THREE.RepeatWrapping;
wallTexture.wrapT = THREE.RepeatWrapping;
wallTexture.repeat.set(2, 1);

const plaster = new THREE.MeshStandardMaterial({
  map: wallTexture,
  color: 0xffffff,
  roughness: 1
});

// ===== ТЕКСТУРА ДЕРЕВЯННЫХ ФРОНТОНОВ =====
const gableTexture = new THREE.TextureLoader().load(
  './textures/Франтон.webp'
);

gableTexture.colorSpace = THREE.SRGBColorSpace;
gableTexture.wrapS = THREE.RepeatWrapping;
gableTexture.wrapT = THREE.RepeatWrapping;
gableTexture.repeat.set(1, 0.5);

const gableMaterial = new THREE.MeshStandardMaterial({
  map: gableTexture,
  color: 0xffffff,
  roughness: 1,
  side: THREE.DoubleSide
});

// ===== ТЕКСТУРА БРУСА ДЛЯ КРЫЛЬЦА =====
const timberTexture = new THREE.TextureLoader().load(
  './textures/Брус.webp'
);

timberTexture.colorSpace = THREE.SRGBColorSpace;
timberTexture.wrapS = THREE.RepeatWrapping;
timberTexture.wrapT = THREE.RepeatWrapping;
timberTexture.repeat.set(2, 1);

const timberMaterial = new THREE.MeshStandardMaterial({
  map: timberTexture,
  color: 0xffffff,
  roughness: 1
});

// Материал крыльца
const porchWood = timberMaterial;

// Отдельный масштаб текстуры для боковых щитов лестницы
const stairPanelTexture = timberTexture.clone();
stairPanelTexture.repeat.set(1, 0.5);

const stairPanelMaterial = new THREE.MeshStandardMaterial({
  map: stairPanelTexture,
  color: 0xffffff,
  roughness: 1
});


// ===== ТЕКСТУРА БАЛОК ОСНОВНОГО ДОМА =====
const beamTexture = new THREE.TextureLoader().load(
  './textures/Балка.webp'
);

beamTexture.colorSpace = THREE.SRGBColorSpace;
beamTexture.wrapS = THREE.RepeatWrapping;
beamTexture.wrapT = THREE.RepeatWrapping;
beamTexture.repeat.set(4, 1);

const beamMaterial = new THREE.MeshStandardMaterial({
  map: beamTexture,
  color: 0xffffff,
  roughness: 1
});

const wood = beamMaterial;


// ===== ОТДЕЛЬНАЯ ТЕКСТУРА ВЕРТИКАЛЬНЫХ БАЛОК =====
const verticalBeamTexture = beamTexture.clone();
verticalBeamTexture.rotation = Math.PI / 2;
verticalBeamTexture.center.set(0.5, 0.5);
verticalBeamTexture

const verticalBeamMaterial = new THREE.MeshStandardMaterial({
  map: verticalBeamTexture,
  color: 0xffffff,
  roughness: 1
});

// ===== ТЕКСТУРА РАМОК ОКОН И ДВЕРИ =====
const frameTexture = beamTexture.clone();
frameTexture.rotation = Math.PI / 2;
frameTexture.center.set(0.5, 0.5);
frameTexture.repeat.set(1, 0.25);
frameTexture


const frameMaterial = new THREE.MeshStandardMaterial({
  map: frameTexture,
  color: 0xffffff,
  roughness: 1
});

// Увеличенная текстура верхних и нижних планок
const horizontalFrameTexture = beamTexture.clone();
horizontalFrameTexture.repeat.set(1, 0.25);
horizontalFrameTexture

const horizontalFrameMaterial = new THREE.MeshStandardMaterial({
  map: horizontalFrameTexture,
  color: 0xffffff,
  roughness: 1
});

// ===== ТЕКСТУРА ДЫМОХОДА =====
const chimneyTexture = new THREE.TextureLoader().load(
  './textures/Дымоход.webp'
);

chimneyTexture.colorSpace = THREE.SRGBColorSpace;
chimneyTexture.wrapS = THREE.RepeatWrapping;
chimneyTexture.wrapT = THREE.RepeatWrapping;
chimneyTexture.repeat.set(0.25, 1);

const chimneyMaterial = new THREE.MeshStandardMaterial({
  map: chimneyTexture,
  color: 0xffffff,
  roughness: 1
});

const chimneyTopTexture = chimneyTexture.clone();
chimneyTopTexture.repeat.set(0.5, 0.5);
chimneyTopTexture

const chimneyTopMaterial = new THREE.MeshStandardMaterial({
  map: chimneyTopTexture,
  color: 0xffffff,
  roughness: 1
});

  // Текстура основной крыши и крыши крыльца.
  // Файл должен лежать в папке textures рядом с arena3d.html.
  const houseRoofTexture = new THREE.TextureLoader().load(
    './textures/Крыша1.webp'
  );
  houseRoofTexture.colorSpace = THREE.SRGBColorSpace;
  houseRoofTexture.wrapS = THREE.RepeatWrapping;
  houseRoofTexture.wrapT = THREE.RepeatWrapping;
  houseRoofTexture.repeat.set(3, 2);
  houseRoofTexture.rotation = -Math.PI / 2;
  houseRoofTexture.center.set(0.5, 0.5);

  const roof = new THREE.MeshStandardMaterial({
    map: houseRoofTexture,
    color: 0xffffff,
    roughness: 1,
    side: THREE.DoubleSide
  });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffc45c,
    emissive: 0xff8c24,
    emissiveIntensity: 0.7
  });

  const rightRoofTexture = houseRoofTexture.clone();
rightRoofTexture.center.set(0.5, 0.5);
rightRoofTexture.rotation = houseRoofTexture.rotation + Math.PI;
rightRoofTexture

const rightRoofMaterial = new THREE.MeshStandardMaterial({
  map: rightRoofTexture,
  color: 0xffffff,
  roughness: 1,
  side: THREE.DoubleSide
});

  function box(w, h, d, mat, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d), mat
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    house.add(mesh);
    return mesh;
  }

// ===== ТЕКСТУРА ФУНДАМЕНТА =====
const foundationTexture = new THREE.TextureLoader().load(
  './textures/Фундамент.webp'
);

foundationTexture.colorSpace = THREE.SRGBColorSpace;
foundationTexture.wrapS = THREE.RepeatWrapping;
foundationTexture.wrapT = THREE.RepeatWrapping;
foundationTexture.anisotropy = 16;

// Верх и низ
const foundationTopTexture = foundationTexture.clone();
foundationTopTexture.repeat.set(7, 5);

// Боковые грани по оси X
const foundationXTexture = foundationTexture.clone();
foundationXTexture.repeat.set(6, 1);

// Передняя и задняя грани по оси Z
const foundationZTexture = foundationTexture.clone();
foundationZTexture.repeat.set(7, 1);

// Материал верха и низа
const foundationTopMaterial = new THREE.MeshStandardMaterial({
  map: foundationTopTexture,
  color: 0xffffff,
  roughness: 1
});

// Материал боковых граней X
const foundationXMaterial = new THREE.MeshStandardMaterial({
  map: foundationXTexture,
  color: 0xffffff,
  roughness: 1
});

// Материал передней и задней граней Z
const foundationZMaterial = new THREE.MeshStandardMaterial({
  map: foundationZTexture,
  color: 0xffffff,
  roughness: 1
});

// ===== ФУНДАМЕНТ =====
const foundation = new THREE.Mesh(
  new THREE.BoxGeometry(13, 1.4, 11),
  [
    foundationXMaterial,  // правая
    foundationXMaterial,  // левая
    foundationTopMaterial, // верх
    foundationTopMaterial, // низ
    foundationZMaterial,  // перед
    foundationZMaterial   // зад
  ]
);

foundation.position.set(0, 0.7, 0);
foundation.castShadow = true;
foundation.receiveShadow = true;
house.add(foundation);

  // СТЕНЫ
  box(12, 5.5, 10, plaster, 0, 3.85, 0);

  // УГЛОВЫЕ БАЛКИ
  for (const x of [-5.8, 5.8]) {
  for (const z of [-5, 5]) {
    box(0.35, 5.8, 0.35, verticalBeamMaterial, x, 3.5, z);
  }
}

    // ===== ВЕРХНИЕ И НИЖНИЕ БАЛКИ =====

  // Передняя и задняя стены
  for (const z of [-5.05, 5.05]) {
    box(12, 0.35, 0.3, wood, 0, 6.45, z);
    box(12, 0.35, 0.3, wood, 0, 1.55, z);
  }

  // Две боковые стены: верхние и нижние балки
// Две боковые стены: верхние и нижние балки
for (const side of [-1, 1]) {
  // Верхняя балка
  box(0.3, 0.35, 10, wood, side * 5.88, 6.45, 0);

  // Нижняя балка
  box(0.3, 0.35, 10, wood, side * 5.88, 1.55, 0);
}

    // ===== ОКНА С ДЕРЕВЯННЫМИ КРЕСТОВИНАМИ =====
  function frontWindow(x, z, side = 'front') {
    const front = side === 'front' || side === 'back';

    const outward = side === 'front' ? -1 :
                    side === 'back' ? 1 :
                    side === 'left' ? -1 : 1;

    const frameX = front ? x : x + outward * 0.13;
    const frameZ = front ? z + outward * 0.13 : z;

    const glassX = front ? x : x + outward * 0.24;
    const glassZ = front ? z + outward * 0.24 : z;

    // Рама
    box(
      front ? 1.8 : 0.25,
      2,
      front ? 0.25 : 1.8,
      darkWood,
      frameX, 4, frameZ
    );

    // Боковые доски оконной рамы
if (front) {
  box(0.18, 2.15, 0.30, frameMaterial, x - 0.98, 4, frameZ);
  box(0.18, 2.15, 0.30, frameMaterial, x + 0.98, 4, frameZ);
} else {
  box(0.30, 2.15, 0.18, frameMaterial, frameX, 4, z - 0.98);
  box(0.30, 2.15, 0.18, frameMaterial, frameX, 4, z + 0.98);
}

    // Стекло
    box(
      front ? 1.35 : 0.08,
      1.55,
      front ? 0.08 : 1.35,
      glass,
      glassX, 4, glassZ
    );

        // Вертикальная перекладина — по центру стекла
    box(
      0.14,
      1.61,
      0.14,
      frameMaterial,
      front ? x : glassX,
      4,
      glassZ + (front ? outward * 0.06 : 0)
    );

    // Горизонтальная перекладина
box(
  front ? 1.45 : 0.08,
  0.14,
  front ? 0.12 : 1.45,
  wood,
  glassX + (front ? 0 : outward * 0.02),
  4,
  glassZ + (front ? outward * 0.06 : 0)
);


    // Верхняя и нижняя планки
if (front) {
  box(1.78, 0.18, 0.3, horizontalFrameMaterial, x, 5.05, frameZ);
  box(1.78, 0.18, 0.3, horizontalFrameMaterial, x, 2.95, frameZ);
} else {
  box(0.3, 0.18, 1.78, horizontalFrameMaterial, frameX, 5.05, z);
  box(0.3, 0.18, 1.78, horizontalFrameMaterial, frameX, 2.95, z);
}
  }

 

 // УВЕЛИЧЕННАЯ ВХОДНАЯ ДВЕРЬ
// ===== ВХОДНАЯ ДВЕРЬ С ДЕРЕВЯННОЙ КОРОБКОЙ =====

// Дверное полотно
box(2.5, 4.0, 0.3, darkWood,
    -3.6, 2.8, -5.18);

// Левая и правая вертикальные стойки коробки
box(0.18, 4.25, 0.22, frameMaterial,
    -4.94, 2.8, -5.40);

box(0.18, 4.25, 0.22, frameMaterial,
    -2.26, 2.8, -5.40);



// Дверная ручка
box(0.12, 0.18, 0.12, stone,
    -2.75, 3.3, -5.39);

// Верхняя деревянная перекладина двери
box(2.7, 0.18, 0.2, horizontalFrameMaterial, -3.6, 4.82, -5.38);


  frontWindow(1.0, -5.05, 'front');
  frontWindow(4.0, -5.05, 'front');

  // ЗАДНЯЯ СТЕНА: ДВА ОКНА
  frontWindow(-2.5, 5.05, 'back');
  frontWindow(2.5, 5.05, 'back');

  // БОКОВЫЕ СТЕНЫ: ПО ДВА ОКНА
  for (const side of [-1, 1]) {
    for (const z of [-2.3, 2.3]) {
      frontWindow(side * 6, z, side < 0 ? 'left' : 'right');
    }
  }
  
  
    // ===== ЗАКРЫТЫЕ ДЕРЕВЯННЫЕ ФРОНТОНЫ =====
  const shape = new THREE.Shape();
  // Основание фронтона точно на уровне верха стен (y=6.6),
  // вершина совпадает с коньком крыши (y=10.85).
  shape.moveTo(-8, 0);
  shape.lineTo(8, 0);
  shape.lineTo(0, 4.25);
  shape.closePath();

  const gableGeometry = new THREE.ShapeGeometry(shape);

  for (const z of [-5.62, 5.62]) {
    const gable = new THREE.Mesh(gableGeometry, gableMaterial);
    gable.position.set(0, 6.6, z);
    gable.castShadow = true;
    gable.receiveShadow = true;
    house.add(gable);

    // Деревянные балки фронтона
    for (let i = -4; i <= 4; i += 2) {
      const height = 4.25 * (1 - Math.abs(i) / 8);

      box(
        0.16,
        Math.max(0.15, height),
        0.18,
        darkWood,
        i,
        6.6 + height / 2,
        z
      );
    }
  }

      

  // ===== СПЛОШНАЯ СИММЕТРИЧНАЯ КРЫША =====
  function roofPanel(points, material = roof) {
    const geometry = new THREE.BufferGeometry();

    const vertices = new Float32Array([
      ...points[0], ...points[1], ...points[2],
      ...points[0], ...points[2], ...points[3]
    ]);

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(vertices, 3)
    );

    // UV-развёртка на всю четырёхугольную панель крыши.
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute([
        0, 0,  1, 0,  1, 1,
        0, 0,  1, 1,  0, 1
      ], 2)
    );

    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    house.add(mesh);
  }

  // Скаты начинаются точно на уровне верхней кромки стен (y=6.6).
  // Основание фронтона и край кровли совпадают по высоте.
   // Левый скат — исходная текстура
roofPanel([
  [-8.0, 6.6, -5.6],
  [0, 10.85, -5.6],
  [0, 10.85, 5.6],
  [-8.0, 6.6, 5.6]
]);

// Правый скат — текстура повёрнута на 180°
roofPanel([
  [0, 10.85, -5.6],
  [8.0, 6.6, -5.6],
  [8.0, 6.6, 5.6],
  [0, 10.85, 5.6]
], rightRoofMaterial);

  // Деревянные торцевые накладки по обоим фронтонам — как на крыльце.
  const mainRakeLength = Math.hypot(8, 4.25);
  const mainRakeAngle = Math.atan2(4.25, 8);

  for (const z of [-5.76, 5.76]) {
    const leftRake = box(
      mainRakeLength, 0.34, 0.32, darkWood,
      -4, 8.725, z
    );
    leftRake.rotation.z = mainRakeAngle;

    const rightRake = box(
      mainRakeLength, 0.34, 0.32, darkWood,
      4, 8.725, z
    );
    rightRake.rotation.z = -mainRakeAngle;

  // Нижняя торцевая балка фронтона — сдвинута внутрь.
box(15.8, 0.30, 0.28, darkWood,
    0, 6.6, z > 0 ? 5.60 : -5.60);
  }
  
// Длинные деревянные балки под свисающими краями крыши
for (const side of [-1, 1]) {
  box(
    0.30, 0.34, 11.5,
    darkWood,
    side * 7.90, 6.60, 0
  );
}

  // ===== ГОРИЗОНТАЛЬНЫЕ ЗАПОЛНЕНИЯ ПОД БОКОВЫМИ СКАТАМИ =====
  // Это горизонтальные софиты над боковыми стенами, а не вертикальные панели.
  // ТЕКСТУРА ОБШИВКИ СКАТА КРЫШИ
const sideRoofFillTexture = new THREE.TextureLoader().load(
  './textures/Обшивка_ската.webp'
);

sideRoofFillTexture.colorSpace = THREE.SRGBColorSpace;
sideRoofFillTexture.wrapS = THREE.RepeatWrapping;
sideRoofFillTexture.wrapT = THREE.RepeatWrapping;
sideRoofFillTexture.repeat.set(1, 8);

const sideRoofFillMaterial = new THREE.MeshStandardMaterial({
  map: sideRoofFillTexture,
  color: 0xffffff,
  roughness: 1,
  side: THREE.DoubleSide
});

  for (const side of [-1, 1]) {
    // Горизонтальная софит-панель закрывает полосу от боковой стены
    // до края кровли; она лежит плашмя, а не стоит вертикально.
    const horizontalSoffit = box(
      2.05, 0.16, 11.15, sideRoofFillMaterial,
      side * 7.02, 6.62, 0
    );
    horizontalSoffit.receiveShadow = true;
  }

    // ===== ГОРИЗОНТАЛЬНАЯ ДЕРЕВЯННАЯ ПОДШИВКА ТОРЦОВ =====
  // Плотно примыкает к стенам и не выступает за край крыши.

  for (const z of [-1, 1]) {
    const endSoffit = box(
      12.0,           // длина между боковыми подшивками
      0.16,           // толщина доски
      0.50,           // глубина от стены до края крыши
      sideRoofFillMaterial,
      0,
      6.62,
      z * 5.45        // центр полосы между 5.2 и 5.6
    );

    endSoffit.receiveShadow = true;
  }

  // Конёк
  box(0.4, 0.35, 12.5, darkWood, 0, 10.85, 0);

  // Дымоход
  box(1.2, 3.2, 1.2, chimneyMaterial, 3.5, 9.3, 2.5);
  box(1.6, 0.3, 1.6, chimneyTopMaterial, 3.5, 11, 2.5);




  // ===== КРЫЛЬЦО АСТЕРИОНА — ЕДИНАЯ КОНСТРУКЦИЯ =====

  const porchX = -3.6;

  const porchDark = new THREE.MeshStandardMaterial({
    color: 0x39251a,
    roughness: 1
  });

  const porchStone = new THREE.MeshStandardMaterial({
    color: 0x77736b,
    roughness: 1
  });

  const porchRoof = new THREE.MeshStandardMaterial({
    map: houseRoofTexture,
    color: 0xffffff,
    roughness: 1,
    side: THREE.DoubleSide
  });

  const leftPorchRoofTexture = houseRoofTexture.clone();
leftPorchRoofTexture.repeat.set(1.8, 0.95);
leftPorchRoofTexture

porchRoof.map = leftPorchRoofTexture;

  // Отдельная текстура правого ската крыши крыльца
const rightPorchRoofTexture = houseRoofTexture.clone();
rightPorchRoofTexture.center.set(0.5, 0.5);
rightPorchRoofTexture.rotation = houseRoofTexture.rotation + Math.PI;
rightPorchRoofTexture
rightPorchRoofTexture.repeat.set(1.8, 0.95);

const rightPorchRoof = new THREE.MeshStandardMaterial({
  map: rightPorchRoofTexture,
  color: 0xffffff,
  roughness: 1,
  side: THREE.DoubleSide
});

  const porchGlass = new THREE.MeshStandardMaterial({
    color: 0xffb52e,
    emissive: 0xff8c24,
    emissiveIntensity: 1.5
  });

  // 1. ПЛОЩАДКА — вровень с дверью, без лишних боковых коробов
  box(4.8, 0.35, 2.3, porchWood,
      porchX, 1.225, -6.65);

  // Тонкая передняя кромка площадки
  box(4.50, 0.14, 0.12, porchDark,
      porchX, 1.16, -7.75);

  // 2. ДВЕ НЕБОЛЬШИЕ КАМЕННЫЕ ПОДПЯТНИКИ
  const porchPostX = [-5.65, -1.55];
  for (const x of porchPostX) {
    box(0.42, 0.45, 0.42, porchStone,
        x, 0.225, -7.1);
  }

  // 3. ТОНКИЕ ДЕРЕВЯННЫЕ СТОЛБЫ — от камня до карниза
  for (const x of porchPostX) {
    box(0.28, 4.3, 0.28, porchWood,
        x, 2.6, -7.1);
  }

  // 4. ДВУСКАТНАЯ КРЫША. Конёк по центру двери.
  function createPorchRoofPanel(points, material = porchRoof) {
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      ...points[0], ...points[1], ...points[2],
      ...points[0], ...points[2], ...points[3]
    ]);
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(vertices, 3)
    );
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute([
        0, 0,  1, 0,  1, 1,
        0, 0,  1, 1,  0, 1
      ], 2)
    );
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    house.add(mesh);
  }

  // Левый скат
  createPorchRoofPanel([
    [-6.1, 4.75, -5.08],
    [-3.6, 6.05, -5.08],
    [-3.6, 6.05, -8.85],
    [-6.1, 4.75, -8.85]
  ]);

  // Правый скат
createPorchRoofPanel([
  [-3.6, 6.05, -5.08],
  [-1.1, 4.75, -5.08],
  [-1.1, 4.75, -8.85],
  [-3.6, 6.05, -8.85]
], rightPorchRoof);

// Коньковый брус крыши крыльца
box(
  0.22, 0.22, 4.05,
  darkWood,
  -3.6, 6.05, -6.965
);

  // 5. ДЕРЕВЯННЫЙ КАРКАС КРЫШИ — по одному комплекту балок
  const roofRafterLength = Math.hypot(2.5, 1.3);
  const roofRafterAngle = Math.atan2(1.3, 2.5);

  for (const z of [-5.12, -8.82]) {
    const leftRafter = box(
      roofRafterLength, 0.18, 0.18, porchDark,
      -4.85, 5.4, z
    );
    leftRafter.rotation.z = roofRafterAngle;

    const rightRafter = box(
      roofRafterLength, 0.18, 0.18, porchDark,
      -2.35, 5.4, z
    );
    rightRafter.rotation.z = -roofRafterAngle;
  }

  // Продольные балки по карнизам
  box(0.18, 0.18, 3.77, porchDark,
      -6.02, 4.75, -6.965);
  box(0.18, 0.18, 3.77, porchDark,
      -1.18, 4.75, -6.965);

  // Горизонтальная деревянная перемычка в месте примыкания
  // заднего края крыши крыльца к стене дома (не торец-фронтон).
  box(4.95, 0.22, 0.24, porchWood,
      porchX, 4.74, -5.12);

  // 6. ЗАКРЫТЫЙ ФРОНТОН — светлая вставка вместо тяжёлой сплошной коричневой плиты
  const porchGableShape = new THREE.Shape();
  porchGableShape.moveTo(-2.5, 0);
  porchGableShape.lineTo(2.5, 0);
  porchGableShape.lineTo(0, 1.3);
  porchGableShape.closePath();

    const porchGable = new THREE.Mesh(
    new THREE.ShapeGeometry(porchGableShape),
    new THREE.MeshStandardMaterial({
      color: 0x754326,
      roughness: 1,
      side: THREE.DoubleSide
    })
  );
  porchGable.position.set(porchX, 4.77, -8.88);
  house.add(porchGable);


  // Деревянная окантовка фронтона
  const gableLeft = box(
    roofRafterLength, 0.16, 0.16, porchDark,
    -4.85, 5.4, -8.91
  );
  gableLeft.rotation.z = roofRafterAngle;

  const gableRight = box(
    roofRafterLength, 0.16, 0.16, porchDark,
    -2.35, 5.4, -8.91
  );
  gableRight.rotation.z = -roofRafterAngle;

  box(5.0, 0.18, 0.18, porchDark,
      porchX, 4.76, -8.91);

    // 6Б. ПОЛНОЕ ДЕРЕВЯННОЕ ЗАКРЫТИЕ НИЖНЕЙ ЧАСТИ КРЫЛЬЦА

  // Левая и правая боковые перегородки под площадкой
  for (const x of [-5.93, -1.27]) {
    box(0.16, 1.15, 2.28, porchWood,
        x, 0.575, -6.65);

    box(0.19, 0.12, 2.30, porchDark,
        x, 0.22, -6.65);
    box(0.19, 0.12, 2.30, porchDark,
        x, 0.80, -6.65);
  }

  // 7. ТРИ ОДИНАКОВЫЕ СТУПЕНИ.
  // Первая ступень заходит под край площадки на 10 см;
  box(4.0, 0.30, 0.90, porchWood,
      porchX, 0.895, -8.15);

  box(4.0, 0.30, 0.80, porchWood,
      porchX, 0.545, -9.00);

  box(4.0, 0.30, 0.80, porchWood,
      porchX, 0.195, -9.80);

  // Подступёнки закрывают промежутки между ступенями.
box(4.02, 0.10, 0.05, porchDark,
    porchX, 0.72, -8.62);
  box(4.02, 0.10, 0.07, porchDark,
      porchX, 0.37, -9.40);

  // Передняя накладка площадки закрывает стык над первой ступенью.
  box(4.60, 0.16, 0.12, porchDark,
    porchX, 1.13, -7.72);

        // Боковые деревянные щиты лестницы.
  // Повторяют высоту ступеней и закрывают просветы по краям.
  const stairSidePanels = [
  { z: -8.17, h: 1.22 },
  { z: -8.94, h: 0.87 },
  { z: -9.69, h: 0.52 }
];

  for (const x of [-5.62, -1.58]) {
  for (const step of stairSidePanels) {
    const innerX = step.h === 0.52
      ? x + (x < porchX ? 0.05 : -0.05)
      : x;

    const depth = step.h === 0.52 ? 0.82 : 0.76;

    box(
      0.52,
      step.h,
      depth,
     stairPanelMaterial,
      innerX,
      step.h / 2,
      step.z
    );
  }
}

// Закрывающие торцевые накладки — перекрывают стык с лестницей.
for (const x of [-5.62, -1.58]) {
  box(
    0.16, 0.95, 0.24,
    porchWood,
    x, 0.50, -7.80
  );
}

  // 8. ПРОДОЛЖЕННЫЕ ПЕРИЛА ПЛОЩАДКИ ДО ДОМА
for (const x of [-5.65, -1.55]) {

  // Верхний поручень
  box(0.17, 0.17, 2.55, porchDark,
      x, 2.27, -6.50);

  // Нижняя перекладина
  box(0.12, 0.12, 2.55, porchWood,
      x, 1.63, -6.50);

  // Вертикальные балясины
  for (const z of [-5.40, -5.98, -6.56, -7.14, -7.72]) {
    box(0.10, 0.61, 0.10, porchWood,
        x, 1.95, z);
  }
}

// Вертикальные опорные балки у фундамента дома
for (const x of [-5.65, -1.55]) {
  box(0.22, 0.78, 0.22, porchWood,
      x, 1.79, -5.35);
}

  // 9. ВЫСОКИЕ ПЕРИЛА ВДОЛЬ ЛЕСТНИЦЫ
  // Верх поручня держится примерно на 1.1–1.2 м выше каждой ступени.
  const stairRailCenterY = 1.90;
  const stairRailAngle = -0.34;
  const stairPosts = [
    { z: -8.20, stepTop: 1.05 },
    { z: -9.00, stepTop: 0.70 },
    { z: -9.80, stepTop: 0.35 }
  ];

  for (const x of [-5.65, -1.55]) {
    for (const post of stairPosts) {
      // Высота поручня в точке стойки с учётом наклона.
      const railY = stairRailCenterY +
        Math.sin(-stairRailAngle) * (post.z + 9.00);
      const postHeight = railY - 0.085 - post.stepTop;

      box(0.14, postHeight, 0.14, porchWood,
          x, post.stepTop + postHeight / 2, post.z);
    }

    const handrail = box(
      0.18, 0.18, 2.45,
      porchDark, x, stairRailCenterY, -9.00
    );
    handrail.rotation.x = stairRailAngle;
  }

  // 10. ФОНАРЬ НА ВНУТРЕННЕЙ СТОРОНЕ ПРАВОГО СТОЛБА
  box(0.12, 0.12, 0.58, porchDark,
      -1.55, 4.0, -7.42);

  box(0.38, 0.12, 0.34, porchDark,
      -1.55, 3.82, -7.72);

  box(0.24, 0.42, 0.24, porchGlass,
      -1.55, 3.57, -7.72);

  box(0.38, 0.12, 0.34, porchDark,
      -1.55, 3.32, -7.72);

  const porchLight = new THREE.PointLight(0xffa52e, 1.4, 7);
  porchLight.position.set(-1.55, 3.58, -7.78);
  house.add(porchLight);

  // ===== ДЫМ ИЗ ДЫМОХОДА =====
  const smokeParticles = [];

  const smokeMaterial = new THREE.MeshBasicMaterial({
    color: 0x888888,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });

  const smokeGeometry = new THREE.SphereGeometry(0.5, 12, 12);

  for (let i = 0; i < 14; i++) {
    const smoke = new THREE.Mesh(
      smokeGeometry,
      smokeMaterial.clone()
    );

    const duration = 3.5 + Math.random() * 1.5;
    const life = Math.random() * duration;

    smoke.position.set(
      3.5 + (Math.random() - 0.5) * 0.4,
      11 + life * 0.65,
      2.5 + (Math.random() - 0.5) * 0.4
    );

    smoke.scale.setScalar(0.5 + life * 0.15);

    house.add(smoke);

    smokeParticles.push({
      mesh: smoke,
      life,
      duration,
      startX: smoke.position.x,
      startZ: smoke.position.z,
      driftX: (Math.random() - 0.5) * 0.3,
      driftZ: (Math.random() - 0.5) * 0.3
    });
  }

  house.userData.smokeParticles = smokeParticles;

  return house;
}


// Добавляем дом на поляну
const firstAsterionHouse = createAsterionHouse(THREE);
firstAsterionHouse.position.set(28, 2, 0);
arenaVillage.add(firstAsterionHouse);
arenaVillage.userData.firstHouse = firstAsterionHouse;

console.log('МОДУЛЬ: дом сохранён', arenaVillage.userData.firstHouse);

  return arenaVillage;
}
