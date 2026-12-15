(() => {
  'use strict';

  // =========================================================================
  // 1. CONFIGURACIÓN, OBJETIVOS Y CONSTANTES BASE
  // =========================================================================
  const STORAGE_KEY = 'microbiota_macros_state_v4';

  const DEFAULT_GOALS = {
    training: { p: 140, c: 280, f: 85, water: 12 }, // ~2445 kcal
    rest:     { p: 130, c: 210, f: 80, water: 10 }  // ~2080 kcal
  };

  const MEALS = [
    { id: 'desayuno', label: 'Desayuno', icon: '🌅' },
    { id: 'comida',   label: 'Comida',   icon: '🍽️' },
    { id: 'merienda', label: 'Merienda', icon: '🍓' },
    { id: 'cena',     label: 'Cena',     icon: '🌙' }
  ];

  const CATEGORIES = [
    'Todos',
    'Gut Lining ⭐',
    'Lácteos',
    'Proteínas',
    'Carbohidratos',
    'Frutas y Verduras',
    'Grasas y Semillas',
    'Fermentados y Extras'
  ];

  const PILLARS = [
    { id: 'Probióticos',        icon: '🦠', label: 'Probióticos',        sub: 'Lactobacillus / Bifido' },
    { id: 'Polifenoles',        icon: '🫐', label: 'Polifenoles',        sub: 'Akkermansia' },
    { id: 'Almidón resistente', icon: '🥔', label: 'Almidón / Butirato', sub: 'Roseburia' },
    { id: 'Gut Lining',         icon: '🛡️', label: 'Gut Lining',         sub: 'Mucina / Epitelio' },
    { id: 'Omega-3',            icon: '🐟', label: 'Omega-3',            sub: 'Eje Intestino-Piel' },
    { id: 'Fibra soluble',      icon: '🌾', label: 'Fibra soluble',      sub: 'Tránsito / SII' }
  ];

  const BASE_SUPPLEMENTS = [
    { id: 'sup-omega3',     name: 'Omega-3',        dose: '1–2 cáps.', icon: '🐟', tags: ['Omega-3'],                            note: 'Cubre Omega-3 (piel)' },
    { id: 'sup-vitd',       name: 'Vitamina D3',    dose: '1 cáps.',   icon: '☀️', tags: [],                                     note: 'Inmunidad y barrera' },
    { id: 'sup-glutamina',  name: 'L-Glutamina',    dose: 'Pastilla',  icon: '🛡️', tags: ['Gut Lining'],                         note: 'Cubre Gut Lining' },
    { id: 'sup-butirato',   name: 'Butirato',       dose: '1–2 cáps.', icon: '🧬', tags: ['Gut Lining', 'Almidón resistente'],   note: 'Gut Lining y Butirato' },
    { id: 'sup-multi',      name: 'Multivitamínico',dose: '1 tab.',    icon: '🌈', tags: [],                                     note: 'Base vitaminas y oligoelementos' },
    { id: 'sup-probiotico', name: 'Probiótico',     dose: '1 cáps.',   icon: '🦠', tags: ['Probióticos'],                        note: 'Cubre Probióticos' },
    { id: 'sup-creatina',   name: 'Creatina',       dose: '5 g',       icon: '⚡', tags: [],                                     note: 'Fuerza y longevidad' },
    { id: 'sup-magnesio',   name: 'Magnesio',       dose: '300 mg',    icon: '🌙', tags: [],                                     note: 'Sueño y tránsito' }
  ];

  // =========================================================================
  // 2. CATÁLOGO COMPLETO DE ALIMENTOS (valores por 100g/ml o por unidad si unit='ud')
  // =========================================================================
  const BASE_FOODS = [
    // LÁCTEOS (formato habitual 500 ml / 500 g)
    { id: 'kefir',       name: 'Kéfir natural',            cat: 'Lácteos', kcal: 61,  p: 3.5, c: 4.5, f: 3.3, unit: 'ml', defaultQty: 500, step: 250, quickBtns: [{label:'+250 ml (½)', qty:250}, {label:'+500 ml (1x)', qty:500}], tags: ['Probióticos', 'Gut Lining'] },
    { id: 'skyr',        name: 'Skyr natural',             cat: 'Lácteos', kcal: 63,  p: 11,  c: 4.0, f: 0.2, unit: 'g',  defaultQty: 250, step: 250, quickBtns: [{label:'+250 g (½)', qty:250},  {label:'+500 g (1x)', qty:500}],  tags: ['Probióticos'] },
    { id: 'yogur',       name: 'Yogur griego natural',     cat: 'Lácteos', kcal: 97,  p: 9.0, c: 3.6, f: 5.0, unit: 'g',  defaultQty: 250, step: 250, quickBtns: [{label:'+250 g (½)', qty:250},  {label:'+500 g (1x)', qty:500}],  tags: ['Probióticos'] },
    { id: 'queso-batido',name: 'Queso fresco batido 0%',   cat: 'Lácteos', kcal: 46,  p: 8.0, c: 3.5, f: 0.1, unit: 'g',  defaultQty: 250, step: 250, quickBtns: [{label:'+250 g (½)', qty:250},  {label:'+500 g (1x)', qty:500}],  tags: ['Probióticos'] },

    // PROTEÍNAS
    { id: 'pollo',       name: 'Pechuga de pollo',         cat: 'Proteínas', kcal: 165, p: 31,  c: 0,   f: 3.6, unit: 'g', defaultQty: 180, step: 25, tags: [] },
    { id: 'pavo',        name: 'Pechuga de pavo',          cat: 'Proteínas', kcal: 135, p: 29,  c: 0,   f: 1.5, unit: 'g', defaultQty: 150, step: 25, tags: [] },
    { id: 'salmon',      name: 'Salmón salvaje',           cat: 'Proteínas', kcal: 182, p: 25,  c: 0,   f: 8.1, unit: 'g', defaultQty: 150, step: 25, tags: ['Omega-3', 'Gut Lining'] },
    { id: 'merluza',     name: 'Merluza / pescado blanco', cat: 'Proteínas', kcal: 86,  p: 18,  c: 0,   f: 1.3, unit: 'g', defaultQty: 180, step: 25, tags: ['Gut Lining'] },
    { id: 'sardinas',    name: 'Sardinas / caballa',       cat: 'Proteínas', kcal: 208, p: 24,  c: 0,   f: 11.5,unit: 'g', defaultQty: 120, step: 25, tags: ['Omega-3'] },
    { id: 'huevos',      name: 'Huevos enteros (~60g/ud)', cat: 'Proteínas', kcal: 143, p: 12.6,c: 0.7, f: 9.5, unit: 'g', defaultQty: 180, step: 60, quickBtns: [{label:'+2 uds (120g)', qty:120}, {label:'+4 uds (240g)', qty:240}], tags: ['Gut Lining'] },
    { id: 'parmesano',   name: 'Queso parmesano',          cat: 'Proteínas', kcal: 431, p: 38,  c: 4.1, f: 29,  unit: 'g', defaultQty: 30,  step: 10, tags: [] },
    { id: 'tempeh',      name: 'Tempeh (soja fermentada)', cat: 'Proteínas', kcal: 193, p: 20,  c: 7.6, f: 10.8,unit: 'g', defaultQty: 150, step: 25, tags: ['Probióticos', 'Fibra soluble'] },
    { id: 'tofu',        name: 'Tofu firme',               cat: 'Proteínas', kcal: 144, p: 15.8,c: 2.8, f: 8.7, unit: 'g', defaultQty: 150, step: 25, tags: [] },
    { id: 'mejillones',  name: 'Mejillones / ostras',      cat: 'Proteínas', kcal: 86,  p: 12,  c: 3.7, f: 2.2, unit: 'g', defaultQty: 120, step: 25, tags: ['Omega-3', 'Gut Lining'] },
    { id: 'whey',        name: 'Proteína Whey Isolate',    cat: 'Proteínas', kcal: 375, p: 88,  c: 2.5, f: 1.0, unit: 'g', defaultQty: 30,  step: 10, quickBtns: [{label:'+30 g', qty:30}, {label:'+40 g', qty:40}], tags: [] },

    // CARBOHIDRATOS (100% SIN GLUTEN)
    { id: 'arroz-enf',   name: 'Arroz basmati cocido y enfriado', cat: 'Carbohidratos', kcal: 130, p: 2.7, c: 28,  f: 0.3, unit: 'g', defaultQty: 250, step: 25, tags: ['Almidón resistente', 'Gut Lining'] },
    { id: 'patata-enf',  name: 'Patata cocida y enfriada',        cat: 'Carbohidratos', kcal: 87,  p: 1.9, c: 20,  f: 0.1, unit: 'g', defaultQty: 250, step: 25, tags: ['Almidón resistente', 'Fibra soluble', 'Gut Lining'] },
    { id: 'boniato-enf', name: 'Boniato cocido y enfriado',       cat: 'Carbohidratos', kcal: 90,  p: 2.0, c: 20.7,f: 0.2, unit: 'g', defaultQty: 200, step: 25, tags: ['Almidón resistente', 'Fibra soluble', 'Gut Lining'] },
    { id: 'avena-sg',    name: 'Avena sin gluten (en seco)',      cat: 'Carbohidratos', kcal: 379, p: 13.2,c: 67.7,f: 6.5, unit: 'g', defaultQty: 60,  step: 10, tags: ['Fibra soluble', 'Gut Lining'] },
    { id: 'quinoa',      name: 'Quinoa cocida',                   cat: 'Carbohidratos', kcal: 120, p: 4.4, c: 21.3,f: 1.9, unit: 'g', defaultQty: 180, step: 25, tags: ['Fibra soluble'] },
    { id: 'sarraceno',   name: 'Trigo sarraceno cocido',          cat: 'Carbohidratos', kcal: 92,  p: 3.4, c: 19.9,f: 0.6, unit: 'g', defaultQty: 180, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'lenteja-roja',name: 'Lenteja roja pelada cocida',      cat: 'Carbohidratos', kcal: 116, p: 9.0, c: 20.1,f: 0.4, unit: 'g', defaultQty: 100, step: 25, tags: ['Fibra soluble', 'Almidón resistente'] },
    { id: 'platano-v',   name: 'Plátano ligeramente verde',       cat: 'Carbohidratos', kcal: 89,  p: 1.1, c: 22.8,f: 0.3, unit: 'g', defaultQty: 110, step: 25, tags: ['Almidón resistente', 'Fibra soluble', 'Gut Lining'] },

    // FRUTAS Y VERDURAS
    { id: 'arandanos',   name: 'Arándanos',                       cat: 'Frutas y Verduras', kcal: 57,  p: 0.7, c: 14.5,f: 0.3, unit: 'g',  defaultQty: 100, step: 25, tags: ['Polifenoles', 'Fibra soluble', 'Gut Lining'] },
    { id: 'frambuesas',  name: 'Frambuesas',                      cat: 'Frutas y Verduras', kcal: 52,  p: 1.2, c: 11.9,f: 0.7, unit: 'g',  defaultQty: 100, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'granada',     name: 'Granada (granos)',                cat: 'Frutas y Verduras', kcal: 83,  p: 1.7, c: 18.7,f: 1.2, unit: 'g',  defaultQty: 100, step: 25, tags: ['Polifenoles', 'Gut Lining'] },
    { id: 'kiwi',        name: 'Kiwi',                            cat: 'Frutas y Verduras', kcal: 61,  p: 1.1, c: 14.7,f: 0.5, unit: 'g',  defaultQty: 75,  step: 25, tags: ['Fibra soluble', 'Polifenoles'] },
    { id: 'higo',        name: 'Higo fresco (~50g/ud)',           cat: 'Frutas y Verduras', kcal: 37,  p: 0.4, c: 9.6, f: 0.2, unit: 'ud', defaultQty: 1,   step: 1,  gramsPerUnit: 50, quickBtns: [{label:'+1 ud', qty:1}, {label:'+2 uds', qty:2}], tags: ['Fibra soluble', 'Polifenoles'] },
    { id: 'datiles',     name: 'Dátiles sin hueso (~20g/ud)',     cat: 'Frutas y Verduras', kcal: 56,  p: 0.5, c: 15.0,f: 0.0, unit: 'ud', defaultQty: 1,   step: 1,  gramsPerUnit: 20, quickBtns: [{label:'+1 ud', qty:1}, {label:'+2 uds', qty:2}], tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'manzana-f',   name: 'Manzana fresca (sin asar)',       cat: 'Frutas y Verduras', kcal: 52,  p: 0.3, c: 13.8,f: 0.2, unit: 'g',  defaultQty: 150, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'manzana-as',  name: 'Manzana asada (pectina)',         cat: 'Frutas y Verduras', kcal: 55,  p: 0.3, c: 14.2,f: 0.2, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Fibra soluble', 'Polifenoles'] },
    { id: 'naranja',     name: 'Naranja',                         cat: 'Frutas y Verduras', kcal: 47,  p: 0.9, c: 11.8,f: 0.1, unit: 'g',  defaultQty: 150, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'papaya',      name: 'Papaya (papaína)',                cat: 'Frutas y Verduras', kcal: 43,  p: 0.5, c: 10.8,f: 0.3, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Fibra soluble'] },
    { id: 'brocoli',     name: 'Brócoli al vapor',                cat: 'Frutas y Verduras', kcal: 35,  p: 2.4, c: 7.2, f: 0.4, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Polifenoles', 'Fibra soluble'] },
    { id: 'zanahoria',   name: 'Zanahoria cocida',                cat: 'Frutas y Verduras', kcal: 35,  p: 0.8, c: 8.2, f: 0.2, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Fibra soluble'] },
    { id: 'calabacin',   name: 'Calabacín cocido',                cat: 'Frutas y Verduras', kcal: 17,  p: 1.2, c: 3.1, f: 0.3, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Fibra soluble'] },
    { id: 'espinacas',   name: 'Espinacas cocidas',               cat: 'Frutas y Verduras', kcal: 23,  p: 2.9, c: 3.6, f: 0.4, unit: 'g',  defaultQty: 100, step: 25, tags: ['Polifenoles', 'Gut Lining'] },
    { id: 'pimiento',    name: 'Pimiento rojo/verde/amarillo',    cat: 'Frutas y Verduras', kcal: 28,  p: 1.0, c: 6.0, f: 0.3, unit: 'g',  defaultQty: 150, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'remolacha',   name: 'Remolacha cocida',                cat: 'Frutas y Verduras', kcal: 44,  p: 1.7, c: 10.0,f: 0.2, unit: 'g',  defaultQty: 150, step: 25, tags: ['Polifenoles', 'Fibra soluble'] },
    { id: 'apio',        name: 'Apio',                            cat: 'Frutas y Verduras', kcal: 16,  p: 0.7, c: 3.0, f: 0.2, unit: 'g',  defaultQty: 100, step: 25, tags: ['Gut Lining', 'Polifenoles', 'Fibra soluble'] },
    { id: 'pepino',      name: 'Pepino',                          cat: 'Frutas y Verduras', kcal: 15,  p: 0.7, c: 3.6, f: 0.1, unit: 'g',  defaultQty: 150, step: 25, tags: ['Gut Lining', 'Fibra soluble'] },
    { id: 'alcachofas',  name: 'Alcachofas cocidas',              cat: 'Frutas y Verduras', kcal: 53,  p: 2.9, c: 12.0,f: 0.3, unit: 'g',  defaultQty: 150, step: 25, tags: ['Polifenoles', 'Fibra soluble', 'Gut Lining'] },

    // GRASAS Y SEMILLAS
    { id: 'aguacate',    name: 'Aguacate',                        cat: 'Grasas y Semillas', kcal: 160, p: 2.0, c: 8.5, f: 14.7,unit: 'g', defaultQty: 150, step: 25, tags: ['Fibra soluble', 'Gut Lining'] },
    { id: 'aove',        name: 'Aceite de oliva virgen extra',    cat: 'Grasas y Semillas', kcal: 884, p: 0,   c: 0,   f: 100, unit: 'g', defaultQty: 10,  step: 5,  tags: ['Polifenoles', 'Gut Lining'] },
    { id: 'aceite-coco', name: 'Aceite de coco virgen extra',     cat: 'Grasas y Semillas', kcal: 862, p: 0,   c: 0,   f: 100, unit: 'g', defaultQty: 10,  step: 5,  tags: ['Gut Lining'] },
    { id: 'calabaza-sem',name: 'Semillas de calabaza',            cat: 'Grasas y Semillas', kcal: 559, p: 30.2,c: 10.7,f: 49.0,unit: 'g', defaultQty: 25,  step: 5,  tags: ['Gut Lining'] },
    { id: 'pipas-gira',  name: 'Pipas de girasol',                cat: 'Grasas y Semillas', kcal: 584, p: 20.8,c: 20.0,f: 51.5,unit: 'g', defaultQty: 25,  step: 5,  tags: [] },
    { id: 'lino',        name: 'Semillas de lino molido',         cat: 'Grasas y Semillas', kcal: 534, p: 18.3,c: 28.9,f: 42.2,unit: 'g', defaultQty: 15,  step: 5,  tags: ['Omega-3', 'Fibra soluble', 'Gut Lining'] },
    { id: 'chia',        name: 'Semillas de chía',                cat: 'Grasas y Semillas', kcal: 486, p: 16.5,c: 42.1,f: 30.7,unit: 'g', defaultQty: 15,  step: 5,  tags: ['Omega-3', 'Fibra soluble', 'Gut Lining'] },
    { id: 'nueces',      name: 'Nueces',                          cat: 'Grasas y Semillas', kcal: 654, p: 15.2,c: 13.7,f: 65.2,unit: 'g', defaultQty: 20,  step: 5,  tags: ['Omega-3', 'Polifenoles'] },
    { id: 'nuez-brasil', name: 'Nuez de Brasil (Selenio)',        cat: 'Grasas y Semillas', kcal: 656, p: 14.3,c: 12.3,f: 66.4,unit: 'g', defaultQty: 10,  step: 5,  quickBtns: [{label:'+1 ud (5g)', qty:5}, {label:'+2 uds (10g)', qty:10}], tags: ['Gut Lining'] },
    { id: 'almendras',   name: 'Almendras',                       cat: 'Grasas y Semillas', kcal: 579, p: 21.2,c: 21.6,f: 49.9,unit: 'g', defaultQty: 20,  step: 5,  tags: ['Fibra soluble'] },

    // FERMENTADOS Y EXTRAS DE GUT LINING
    { id: 'caldo-huesos',name: 'Caldo de huesos',                 cat: 'Fermentados y Extras', kcal: 18,  p: 4.0, c: 0.2, f: 0.2, unit: 'ml', defaultQty: 250, step: 50, tags: ['Gut Lining'] },
    { id: 'colageno',    name: 'Colágeno hidrolizado',            cat: 'Fermentados y Extras', kcal: 360, p: 90,  c: 0,   f: 0,   unit: 'g',  defaultQty: 10,  step: 5,  tags: ['Gut Lining'] },
    { id: 'gelatina',    name: 'Gelatina neutra',                 cat: 'Fermentados y Extras', kcal: 335, p: 85,  c: 0,   f: 0,   unit: 'g',  defaultQty: 10,  step: 5,  tags: ['Gut Lining'] },
    { id: 'glutamina-p', name: 'L-Glutamina en polvo',            cat: 'Fermentados y Extras', kcal: 0,   p: 0,   c: 0,   f: 0,   unit: 'g',  defaultQty: 5,   step: 5,  tags: ['Gut Lining'] },
    { id: 'aloe-vera',   name: 'Zumo de aloe vera (sin aloína)',  cat: 'Fermentados y Extras', kcal: 5,   p: 0,   c: 1.0, f: 0,   unit: 'ml', defaultQty: 50,  step: 25, tags: ['Gut Lining'] },
    { id: 'curcuma',     name: 'Cúrcuma + jengibre fresco',       cat: 'Fermentados y Extras', kcal: 80,  p: 2.0, c: 16,  f: 1.0, unit: 'g',  defaultQty: 5,   step: 5,  tags: ['Gut Lining', 'Polifenoles'] },
    { id: 'te-verde',    name: 'Té verde (Matcha / Sencha)',      cat: 'Fermentados y Extras', kcal: 2,   p: 0,   c: 0.3, f: 0,   unit: 'ml', defaultQty: 250, step: 50, tags: ['Polifenoles', 'Gut Lining'] },
    { id: 'choco85',     name: 'Chocolate negro >85%',            cat: 'Fermentados y Extras', kcal: 598, p: 9.0, c: 22,  f: 48,  unit: 'g',  defaultQty: 15,  step: 5,  tags: ['Polifenoles'] },
    { id: 'chucrut',     name: 'Chucrut sin pasteurizar',         cat: 'Fermentados y Extras', kcal: 19,  p: 0.9, c: 4.3, f: 0.1, unit: 'g',  defaultQty: 40,  step: 20, tags: ['Probióticos', 'Fibra soluble'] },
    { id: 'kimchi',      name: 'Kimchi vegano',                   cat: 'Fermentados y Extras', kcal: 20,  p: 1.1, c: 3.5, f: 0.3, unit: 'g',  defaultQty: 40,  step: 20, tags: ['Probióticos', 'Polifenoles'] },
    { id: 'miso',        name: 'Sopa de miso (sin hervir)',       cat: 'Fermentados y Extras', kcal: 35,  p: 2.5, c: 4.0, f: 1.0, unit: 'ml', defaultQty: 250, step: 50, tags: ['Probióticos', 'Gut Lining'] }
  ];

  // =========================================================================
  // 3. DEFINICIÓN DE VITAMINAS Y MINERALES (% de requerimiento diario por 100g/ml)
  // =========================================================================
  const VITAMINS_META = {
    lipo: [
      { id: 'vitA', name: 'Vitamina A', role: 'Regenera epitelio intestinal y piel (eccema)', sources: 'Zanahoria, boniato, espinacas, huevos, salmón' },
      { id: 'vitD', name: 'Vitamina D', role: 'Regula inmunidad cutánea y uniones estrechas', sources: 'Salmón, sardinas, huevos, suplemento D3' },
      { id: 'vitE', name: 'Vitamina E', role: 'Antioxidante de membranas y barrera cutánea', sources: 'AOVE, aguacate, almendras, pipas, kiwi' },
      { id: 'vitK', name: 'Vitamina K', role: 'Coagulación, salud ósea y sinergia con Vit D', sources: 'Brócoli, espinacas, kiwi, chucrut, apio' }
    ],
    hidro: [
      { id: 'vitB', name: 'Grupo B (B1–B12)', role: 'Energía muscular, sistema nervioso y mucosa', sources: 'Salmón, pollo, pavo, huevos, avena, lenteja roja' },
      { id: 'vitC', name: 'Vitamina C', role: 'Síntesis de colágeno para gut lining y piel', sources: 'Pimiento, kiwi, papaya, naranja, brócoli, arándanos' }
    ]
  };

  const MINERALS_META = {
    macro: [
      { id: 'ca', name: 'Calcio',  role: 'Huesos, contracción muscular y señalización', sources: 'Kéfir, Skyr, yogur, parmesano, sardinas, brócoli' },
      { id: 'p',  name: 'Fósforo', role: 'Energía celular (ATP) y estructura ósea',     sources: 'Pescados, aves, huevos, lácteos, semillas calabaza' },
      { id: 'mg', name: 'Magnesio',role: 'Sueño reparador, fuerza y tránsito intestinal',sources: 'Semillas calabaza, lino, avena, espinacas, cacao' },
      { id: 'na', name: 'Sodio',   role: 'Equilibrio hídrico y rendimiento en entreno', sources: 'Caldo de huesos, miso, chucrut, sal marina' },
      { id: 'k',  name: 'Potasio', role: 'Función muscular, presión arterial e hidratación', sources: 'Patata, boniato, aguacate, plátano, kiwi, espinacas' },
      { id: 'cl', name: 'Cloro',   role: 'Producción de ácido gástrico (buena digestión)', sources: 'Caldo de huesos, apio, miso, sal marina' }
    ],
    oligo: [
      { id: 'fe', name: 'Hierro',  role: 'Transporte de oxígeno y vitalidad física',    sources: 'Lenteja roja, mejillones, semillas calabaza, espinacas' },
      { id: 'zn', name: 'Zinc',    role: 'CRÍTICO para cerrar gut lining y calmar piel',sources: 'Mejillones, semillas calabaza, pavo, huevos, avena' },
      { id: 'se', name: 'Selenio', role: 'Antioxidante tiroideo y antiinflamatorio piel',sources: 'Nuez de Brasil (2 uds = 100%), salmón, huevos' },
      { id: 'i',  name: 'Yodo',    role: 'Función tiroidea y metabolismo basal',        sources: 'Merluza, salmón, mejillones, huevos, kéfir' },
      { id: 'cu', name: 'Cobre',   role: 'Colágeno, elastina y equilibrio con el Zinc', sources: 'Nueces, semillas calabaza, cacao, lenteja roja' }
    ]
  };

  // Contribución estimada (% de la IDR) por cada 100g/ml (o 100g equivalentes en ud)
  const FOOD_MICROS_PER_100 = {
    'kefir':       { vitA: 4, vitD: 2, vitB: 12, ca: 13, p: 14, mg: 3, na: 3, k: 4, cl: 4, zn: 4, se: 5, i: 15 },
    'skyr':        { vitB: 14, ca: 12, p: 18, mg: 3, na: 3, k: 4, cl: 3, zn: 5, se: 6, i: 14 },
    'yogur':       { vitA: 5, vitB: 12, ca: 11, p: 15, mg: 3, na: 3, k: 4, cl: 3, zn: 5, se: 6, i: 14 },
    'queso-batido':{ vitB: 10, ca: 10, p: 14, mg: 2, na: 3, k: 3, zn: 4, i: 10 },
    'pollo':       { vitB: 32, p: 30, mg: 7, na: 3, k: 7, fe: 6, zn: 10, se: 42 },
    'pavo':        { vitB: 34, p: 28, mg: 8, na: 3, k: 7, fe: 8, zn: 18, se: 45 },
    'salmon':      { vitA: 6, vitD: 75, vitE: 15, vitB: 45, p: 34, mg: 8, na: 3, k: 11, zn: 6, se: 65, i: 25 },
    'merluza':     { vitD: 12, vitB: 22, p: 25, mg: 7, na: 4, k: 9, zn: 5, se: 50, i: 55 },
    'sardinas':    { vitD: 45, vitB: 50, ca: 38, p: 55, mg: 10, na: 14, k: 10, cl: 12, fe: 18, zn: 13, se: 85, i: 25 },
    'huevos':      { vitA: 18, vitD: 14, vitE: 7, vitB: 25, ca: 5, p: 24, mg: 3, na: 7, k: 4, cl: 7, fe: 12, zn: 12, se: 55, i: 30 },
    'parmesano':   { vitA: 25, vitB: 18, ca: 110, p: 85, mg: 11, na: 65, k: 3, cl: 55, zn: 32, se: 40, i: 20 },
    'tempeh':      { vitB: 18, ca: 11, p: 32, mg: 20, k: 10, fe: 18, zn: 12, cu: 50 },
    'tofu':        { ca: 30, p: 20, mg: 12, k: 4, fe: 15, zn: 9, se: 18, cu: 25 },
    'mejillones':  { vitA: 8, vitB: 55, vitC: 10, ca: 4, p: 25, mg: 9, na: 14, k: 8, cl: 12, fe: 35, zn: 25, se: 75, i: 65, cu: 15 },
    'whey':        { ca: 40, p: 35, mg: 15, na: 10, k: 12 },
    'arroz-enf':   { vitB: 8, p: 6, mg: 3, k: 2, fe: 4, zn: 4, se: 12 },
    'patata-enf':  { vitB: 12, vitC: 14, p: 6, mg: 6, k: 12, fe: 4, zn: 3, cu: 12 },
    'boniato-enf': { vitA: 95, vitB: 12, vitC: 20, p: 6, mg: 7, k: 11, fe: 5, cu: 15 },
    'avena-sg':    { vitB: 28, ca: 5, p: 55, mg: 42, k: 11, fe: 30, zn: 36, se: 48, cu: 55 },
    'quinoa':      { vitE: 5, vitB: 12, p: 18, mg: 16, k: 5, fe: 10, zn: 11, cu: 20 },
    'sarraceno':   { vitB: 10, p: 10, mg: 14, k: 3, fe: 6, zn: 6, cu: 16 },
    'lenteja-roja':{ vitB: 22, p: 22, mg: 10, k: 10, fe: 22, zn: 12, cu: 28 },
    'platano-v':   { vitB: 14, vitC: 11, mg: 7, k: 10, cu: 9 },
    'arandanos':   { vitK: 16, vitC: 12, vitE: 4, k: 2, cu: 6 },
    'frambuesas':  { vitK: 7, vitC: 30, vitE: 6, mg: 6, k: 4, fe: 4, cu: 10 },
    'granada':     { vitK: 14, vitC: 12, vitB: 6, k: 6, cu: 16 },
    'kiwi':        { vitE: 10, vitK: 34, vitC: 105, ca: 3, mg: 4, k: 8, cu: 14 },
    'higo':        { vitK: 5, vitB: 5, ca: 4, mg: 5, k: 6, cu: 8 },
    'datiles':     { vitB: 8, ca: 4, p: 6, mg: 11, k: 18, fe: 6, cu: 22 },
    'manzana-f':   { vitC: 6, k: 3 },
    'manzana-as':  { vitC: 5, k: 3 },
    'naranja':     { vitC: 65, vitB: 8, ca: 4, k: 5 },
    'papaya':      { vitA: 12, vitC: 72, vitB: 6, mg: 5, k: 6 },
    'brocoli':     { vitA: 8, vitK: 95, vitC: 85, vitB: 10, ca: 5, p: 8, mg: 5, k: 8, fe: 5, zn: 4 },
    'zanahoria':   { vitA: 105, vitK: 12, vitC: 5, k: 7 },
    'calabacin':   { vitA: 4, vitC: 18, vitB: 8, mg: 5, k: 7 },
    'espinacas':   { vitA: 65, vitE: 14, vitK: 300, vitC: 20, vitB: 18, ca: 10, mg: 20, k: 14, fe: 20, zn: 6, cu: 14 },
    'pimiento':    { vitA: 25, vitE: 10, vitB: 14, vitC: 140, k: 6 },
    'remolacha':   { vitB: 16, vitC: 6, mg: 6, na: 4, k: 9, fe: 6, cu: 8 },
    'apio':        { vitK: 25, vitC: 4, na: 4, k: 7, cl: 6 },
    'pepino':      { vitK: 14, vitC: 4, mg: 3, k: 4, cl: 3 },
    'alcachofas':  { vitK: 12, vitC: 12, vitB: 14, ca: 4, p: 11, mg: 15, k: 10, fe: 8, zn: 5, cu: 22 },
    'aguacate':    { vitE: 14, vitK: 18, vitC: 12, vitB: 18, mg: 7, k: 13, zn: 6, cu: 20 },
    'aove':        { vitE: 95, vitK: 50 },
    'aceite-coco': { vitE: 1 },
    'calabaza-sem':{ vitE: 15, vitB: 20, p: 140, mg: 140, k: 22, fe: 65, zn: 78, se: 16, cu: 140 },
    'pipas-gira':  { vitE: 220, vitB: 40, p: 85, mg: 80, k: 18, fe: 35, zn: 50, se: 95, cu: 180 },
    'lino':        { vitB: 45, ca: 25, p: 75, mg: 95, k: 22, fe: 38, zn: 42, se: 45, cu: 125 },
    'chia':        { ca: 63, p: 95, mg: 82, k: 11, fe: 52, zn: 45, se: 95, cu: 95 },
    'nueces':      { vitB: 20, p: 42, mg: 38, k: 12, fe: 20, zn: 30, cu: 160 },
    'nuez-brasil': { vitE: 38, vitB: 25, ca: 16, p: 90, mg: 92, k: 18, fe: 16, zn: 40, se: 1000, cu: 175 },
    'almendras':   { vitE: 170, vitB: 25, ca: 26, p: 60, mg: 68, k: 20, fe: 25, zn: 30, cu: 105 },
    'caldo-huesos':{ na: 16, cl: 14, ca: 2, p: 3, k: 2 },
    'choco85':     { mg: 55, fe: 65, zn: 32, cu: 170, k: 18 },
    'chucrut':     { vitK: 12, vitC: 16, na: 28, cl: 25, fe: 8 },
    'kimchi':      { vitA: 6, vitK: 35, vitC: 20, na: 22, cl: 20 },
    'miso':        { na: 24, cl: 22, zn: 4, cu: 8 }
  };

  const SUP_MICROS = {
    'sup-vitd':    { vitD: 100 },
    'sup-magnesio':{ mg: 75 },
    'sup-multi':   { vitA: 80, vitD: 80, vitE: 80, vitK: 60, vitB: 100, vitC: 100, zn: 65, se: 65, i: 70, cu: 60 }
  };

  // =========================================================================
  // 4. ESTADO DE LA APLICACIÓN Y PERSISTENCIA
  // =========================================================================
  let state = {
    mode: 'training', // 'training' | 'rest'
    goals: JSON.parse(JSON.stringify(DEFAULT_GOALS)),
    activeMeal: 'desayuno',
    activeCategory: 'Todos',
    log: [], // { uid, foodId, meal, qty }
    water: 0,
    supplementsTaken: [], // array of sup IDs
    customFoods: [],
    customSupplements: [],
    collapsed: {
      vitamins: true,
      minerals: true,
      catalog: false
    }
  };

  let optimizerState = {
    active: false,
    variationIdx: 0,
    addedUids: []
  };

  let toastTimer = null;
  let lastUndoAction = null;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyProgressWidths(root) {
    if (!root) return;
    root.querySelectorAll('[data-width]').forEach(bar => {
      const pct = Number(bar.dataset.width);
      if (Number.isFinite(pct)) {
        bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
      }
    });
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = {
          ...state,
          ...parsed,
          goals: {
            training: { ...DEFAULT_GOALS.training, ...(parsed.goals && parsed.goals.training) },
            rest:     { ...DEFAULT_GOALS.rest,     ...(parsed.goals && parsed.goals.rest) }
          },
          collapsed: { ...state.collapsed, ...(parsed.collapsed || {}) }
        };
      }
    } catch (e) {
      console.error('Error cargando estado:', e);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Error guardando estado:', e);
    }
  }

  function getAllFoods() {
    return [...BASE_FOODS, ...state.customFoods];
  }

  function getFoodById(id) {
    return getAllFoods().find(f => f.id === id);
  }

  function getAllSupplements() {
    return [...BASE_SUPPLEMENTS, ...state.customSupplements];
  }

  function getCurrentGoals() {
    const g = state.goals[state.mode];
    return {
      ...g,
      kcal: Math.round(g.p * 4 + g.c * 4 + g.f * 9)
    };
  }

  // Calcula macros de un alimento según cantidad (si unit==='ud', los macros base ya son por 1 unidad)
  function calcFoodMacros(food, qty) {
    const factor = food.unit === 'ud' ? qty : qty / 100;
    return {
      kcal: food.kcal * factor,
      p: food.p * factor,
      c: food.c * factor,
      f: food.f * factor
    };
  }

  function getTotals() {
    let kcal = 0, p = 0, c = 0, f = 0;
    const tags = new Set();

    state.log.forEach(item => {
      const food = getFoodById(item.foodId);
      if (!food) return;
      const m = calcFoodMacros(food, item.qty);
      kcal += m.kcal;
      p += m.p;
      c += m.c;
      f += m.f;
      (food.tags || []).forEach(t => tags.add(t));
    });

    // Sumar pilares de suplementos activos
    getAllSupplements().forEach(sup => {
      if (state.supplementsTaken.includes(sup.id)) {
        (sup.tags || []).forEach(t => tags.add(t));
      }
    });

    return { kcal, p, c, f, tags };
  }

  function getMicroTotals() {
    const totals = {};
    state.log.forEach(item => {
      const food = getFoodById(item.foodId);
      if (!food) return;
      const micros = FOOD_MICROS_PER_100[food.id];
      if (!micros) return;
      const grams = food.unit === 'ud' ? item.qty * (food.gramsPerUnit || 50) : item.qty;
      const factor = grams / 100;
      Object.keys(micros).forEach(k => {
        totals[k] = (totals[k] || 0) + micros[k] * factor;
      });
    });

    state.supplementsTaken.forEach(supId => {
      const sm = SUP_MICROS[supId];
      if (!sm) return;
      Object.keys(sm).forEach(k => {
        totals[k] = (totals[k] || 0) + sm[k];
      });
    });

    return totals;
  }

  // =========================================================================
  // 5. RENDERIZADO DE LA INTERFAZ
  // =========================================================================
  function renderAll() {
    renderModeButtons();
    renderMacroCards();
    renderPillars();
    renderWater();
    renderSupplements();
    renderMicronutrients();
    renderMealTabs();
    renderCategoryTabs();
    renderCatalog();
    renderDailyLog();
    applyCollapsedStates();
  }

  function renderModeButtons() {
    const el = document.getElementById('modeButtons');
    el.innerHTML = `
      <button type="button" data-mode="training"
        class="px-2.5 py-1 rounded-lg text-xs font-semibold transition ${state.mode === 'training' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
        🏋️ Entreno
      </button>
      <button type="button" data-mode="rest"
        class="px-2.5 py-1 rounded-lg text-xs font-semibold transition ${state.mode === 'rest' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
        🧘 Descanso
      </button>
    `;
  }

  function renderMacroCards() {
    const goals = getCurrentGoals();
    const totals = getTotals();
    const items = [
      { label: 'Calorías', val: totals.kcal, goal: goals.kcal, unit: 'kcal', bar: 'bg-slate-800',  text: 'text-slate-900' },
      { label: 'Proteína', val: totals.p,    goal: goals.p,    unit: 'g',    bar: 'bg-emerald-500',text: 'text-emerald-700' },
      { label: 'Carbos',   val: totals.c,    goal: goals.c,    unit: 'g',    bar: 'bg-amber-500',  text: 'text-amber-700' },
      { label: 'Grasas',   val: totals.f,    goal: goals.f,    unit: 'g',    bar: 'bg-sky-500',    text: 'text-sky-700' }
    ];

    const container = document.getElementById('macroCards');
    container.innerHTML = items.map(m => {
      const diff = Math.round(m.goal - m.val);
      const pct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
      const over = diff < 0;
      const statusText = over ? `+${Math.abs(diff)} ${m.unit} extra` : `Faltan ${diff} ${m.unit}`;
      const statusColor = over ? 'text-rose-600 font-bold' : 'text-slate-500 font-medium';
      return `
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <div class="flex items-baseline justify-between gap-1">
            <span class="text-[11px] font-semibold text-slate-600">${m.label}</span>
            <span class="text-xs font-extrabold ${m.text}">${Math.round(m.val)}<span class="text-[10px] font-normal text-slate-400">/${m.goal}</span></span>
          </div>
          <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden my-1.5">
            <div class="h-full ${over ? 'bg-rose-500' : m.bar} rounded-full transition-all duration-300" data-width="${pct}"></div>
          </div>
          <div class="text-[11px] ${statusColor} truncate">${statusText}</div>
        </div>
      `;
    }).join('');
    applyProgressWidths(container);
  }

  function renderPillars() {
    const totals = getTotals();
    let count = 0;
    const html = PILLARS.map(p => {
      const active = totals.tags.has(p.id);
      if (active) count++;
      return `
        <div class="rounded-xl border p-2 transition ${active ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200 opacity-75'}">
          <div class="flex items-center justify-between">
            <span class="text-base">${p.icon}</span>
            <span class="text-[11px] font-bold ${active ? 'text-emerald-700' : 'text-slate-400'}">${active ? '✓' : '○'}</span>
          </div>
          <div class="text-xs font-bold mt-1 ${active ? 'text-emerald-900' : 'text-slate-700'} leading-tight">${p.label}</div>
          <div class="text-[10px] ${active ? 'text-emerald-700' : 'text-slate-400'} truncate">${p.sub}</div>
        </div>
      `;
    }).join('');

    document.getElementById('pillarsGrid').innerHTML = html;
    document.getElementById('pillarsCount').textContent = `${count}/${PILLARS.length}`;

    // Sugerencias inteligentes
    const goals = getCurrentGoals();
    const missingPillars = PILLARS.filter(p => !totals.tags.has(p.id)).map(p => p.label);
    const remP = Math.round(goals.p - totals.p);
    const remC = Math.round(goals.c - totals.c);
    const tips = [];

    if (missingPillars.length > 0) {
      tips.push(`<strong>Pilares pendientes:</strong> ${missingPillars.join(', ')}.`);
    } else {
      tips.push(`🎉 <strong>¡6/6 pilares completados!</strong> Tu microbiota y gut lining están cubiertos hoy.`);
    }
    if (remP > 25) tips.push(`Te faltan <strong>${remP}g de proteína</strong> (pavo, merluza, Skyr o Whey).`);
    if (remC > 40) tips.push(`Te faltan <strong>${remC}g de carbos</strong> (arroz/patata/boniato enfriado o avena sin gluten).`);

    document.getElementById('smartSuggestions').innerHTML = tips.join(' · ');
  }

  function renderWater() {
    const goal = getCurrentGoals().water || 12;
    const pct = Math.min(100, Math.round((state.water / Math.max(1, goal)) * 100));
    const liters = ((state.water * 250) / 1000).toFixed(2).replace('.', ',');
    const goalLiters = ((goal * 250) / 1000).toFixed(2).replace('.', ',');

    document.getElementById('waterSummaryBadge').textContent = `${state.water} / ${goal} vasos (${liters} / ${goalLiters} L)`;
    document.getElementById('waterProgressBar').style.width = `${pct}%`;

    let glassesHtml = '';
    const totalIcons = Math.max(goal, state.water);
    for (let i = 1; i <= totalIcons; i++) {
      const filled = i <= state.water;
      const targetWater = i === state.water ? i - 1 : i;
      glassesHtml += `
        <button type="button" data-water="${targetWater}"
          title="${i} vaso(s) (${i * 250} ml)"
          class="w-8 h-8 rounded-lg border text-sm flex items-center justify-center transition active:scale-95 ${filled ? 'bg-sky-500 border-sky-600 text-white shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-300 hover:border-sky-300'}">
          💧
        </button>
      `;
    }
    document.getElementById('waterGlassesGrid').innerHTML = glassesHtml;
  }

  function renderSupplements() {
    const sups = getAllSupplements();
    document.getElementById('supplementsGrid').innerHTML = sups.map(s => {
      const active = state.supplementsTaken.includes(s.id);
      return `
        <button type="button" data-sup-id="${escapeHtml(s.id)}"
          class="px-3 py-2 rounded-xl border text-left transition active:scale-[0.98] flex items-center gap-2 ${active ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'}">
          <span class="text-base leading-none">${escapeHtml(s.icon || '💊')}</span>
          <div>
            <div class="text-xs font-bold leading-tight">${escapeHtml(s.name)} <span class="font-normal opacity-80">(${escapeHtml(s.dose)})</span></div>
            <div class="text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}">${escapeHtml(s.note || '')}</div>
          </div>
          <span class="text-xs font-bold ml-1">${active ? '✓' : '+'}</span>
        </button>
      `;
    }).join('');
  }

  function renderMicroCard(item, val) {
    const pct = Math.min(100, Math.round(val || 0));
    const color = pct >= 70 ? 'bg-emerald-500' : (pct >= 35 ? 'bg-amber-400' : 'bg-rose-400');
    const badge = pct >= 70 ? 'text-emerald-700 bg-emerald-50' : (pct >= 35 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50');
    return `
      <div class="rounded-xl border border-slate-200 p-2.5 bg-slate-50/70">
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-xs font-bold text-slate-800">${item.name}</span>
          <span class="text-[11px] font-bold px-1.5 py-0.5 rounded-md ${badge}">${Math.round(val || 0)}%</span>
        </div>
        <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-1.5">
          <div class="h-full ${color} rounded-full transition-all duration-300" data-width="${pct}"></div>
        </div>
        <p class="text-[10px] text-slate-600 leading-snug">${item.role}</p>
        ${pct < 70 ? `<p class="text-[10px] text-slate-400 mt-0.5 truncate">💡 ${item.sources}</p>` : ''}
      </div>
    `;
  }

  function renderMicronutrients() {
    const totals = getMicroTotals();

    // Vitaminas
    const allVits = [...VITAMINS_META.lipo, ...VITAMINS_META.hidro];
    const vitOk = allVits.filter(v => (totals[v.id] || 0) >= 70).length;
    document.getElementById('vitaminsBadge').textContent = `${vitOk}/${allVits.length} óptimas`;

    const vitaminsEl = document.getElementById('vitaminsContent');
    vitaminsEl.innerHTML = `
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">Liposolubles (A, D, E, K — ligadas a grasas)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          ${VITAMINS_META.lipo.map(v => renderMicroCard(v, totals[v.id])).join('')}
        </div>
      </div>
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-sky-700 mb-2">Hidrosolubles (Grupo B y C)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${VITAMINS_META.hidro.map(v => renderMicroCard(v, totals[v.id])).join('')}
        </div>
      </div>
    `;
    applyProgressWidths(vitaminsEl);

    // Minerales
    const allMins = [...MINERALS_META.macro, ...MINERALS_META.oligo];
    const minOk = allMins.filter(m => (totals[m.id] || 0) >= 70).length;
    document.getElementById('mineralsBadge').textContent = `${minOk}/${allMins.length} óptimos`;

    const mineralsEl = document.getElementById('mineralsContent');
    mineralsEl.innerHTML = `
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">Macrominerales (Calcio, Fósforo, Magnesio, Sodio, Potasio, Cloro)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          ${MINERALS_META.macro.map(m => renderMicroCard(m, totals[m.id])).join('')}
        </div>
      </div>
      <div>
        <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">Oligoelementos (Hierro, Zinc, Selenio, Yodo, Cobre)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          ${MINERALS_META.oligo.map(m => renderMicroCard(m, totals[m.id])).join('')}
        </div>
      </div>
    `;
    applyProgressWidths(mineralsEl);
  }

  function renderMealTabs() {
    document.getElementById('mealTabs').innerHTML = MEALS.map(m => `
      <button type="button" data-meal-id="${m.id}"
        class="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${state.activeMeal === m.id ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
        ${m.icon} ${m.label}
      </button>
    `).join('');
  }

  function renderCategoryTabs() {
    document.getElementById('categoryTabs').innerHTML = CATEGORIES.map(cat => `
      <button type="button" data-category="${escapeHtml(cat)}"
        class="px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${state.activeCategory === cat ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">
        ${escapeHtml(cat)}
      </button>
    `).join('');
  }

  function renderCatalog() {
    const q = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
    let foods = getAllFoods();

    if (state.activeCategory === 'Gut Lining ⭐') {
      foods = foods.filter(f => (f.tags || []).includes('Gut Lining'));
    } else if (state.activeCategory !== 'Todos') {
      foods = foods.filter(f => f.cat === state.activeCategory);
    }

    if (q) {
      foods = foods.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.cat.toLowerCase().includes(q) ||
        (f.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    if (foods.length === 0) {
      document.getElementById('catalogGrid').innerHTML = `
        <div class="col-span-full text-center py-6 text-xs text-slate-400">
          No se encontraron alimentos con ese filtro.
        </div>
      `;
      return;
    }

    document.getElementById('catalogGrid').innerHTML = foods.map(f => {
      const m = calcFoodMacros(f, f.defaultQty);
      const safeId = escapeHtml(f.id);
      const tagBadges = (f.tags || []).map(t =>
        `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 font-medium">${escapeHtml(t)}</span>`
      ).join('');

      const quickHtml = (f.quickBtns || []).map(qb => `
        <button type="button" data-action="add-quick" data-food-id="${safeId}" data-qty="${qb.qty}"
          class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 text-[11px] font-semibold transition">
          ${escapeHtml(qb.label)}
        </button>
      `).join('');

      return `
        <div class="rounded-xl border border-slate-200 p-3 bg-white hover:border-emerald-300 transition flex flex-col justify-between gap-2">
          <div>
            <div class="flex items-start justify-between gap-1.5">
              <h4 class="text-xs sm:text-sm font-bold text-slate-800 leading-snug">${escapeHtml(f.name)}</h4>
              <span class="text-[10px] font-semibold text-slate-400 shrink-0">${escapeHtml(f.cat)}</span>
            </div>
            <div id="preview-${safeId}" class="text-[11px] text-slate-500 mt-1">
              <strong>${Math.round(m.kcal)} kcal</strong> · P ${m.p.toFixed(1)}g · C ${m.c.toFixed(1)}g · G ${m.f.toFixed(1)}g
            </div>
            ${tagBadges ? `<div class="flex flex-wrap gap-1 mt-1.5">${tagBadges}</div>` : ''}
          </div>

          <div class="space-y-1.5 pt-1 border-t border-slate-100">
            ${quickHtml ? `<div class="flex flex-wrap gap-1">${quickHtml}</div>` : ''}
            <div class="flex items-center gap-1.5">
              <div class="flex items-center flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                <input id="qty-${safeId}" type="number" min="1" step="${f.unit === 'ud' ? 1 : 5}" value="${f.defaultQty}"
                  data-action="preview-qty" data-food-id="${safeId}"
                  class="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none" />
                <span class="text-[11px] text-slate-400 font-semibold ml-1">${escapeHtml(f.unit)}</span>
              </div>
              <button type="button" data-action="add-from-input" data-food-id="${safeId}"
                class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold transition shrink-0">
                + Añadir
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateCatalogPreview(foodId) {
    const food = getFoodById(foodId);
    const input = document.getElementById(`qty-${foodId}`);
    const preview = document.getElementById(`preview-${foodId}`);
    if (!food || !input || !preview) return;
    const qty = Math.max(0, parseFloat(input.value) || 0);
    const m = calcFoodMacros(food, qty);
    preview.innerHTML = `<strong>${Math.round(m.kcal)} kcal</strong> · P ${m.p.toFixed(1)}g · C ${m.c.toFixed(1)}g · G ${m.f.toFixed(1)}g`;
  }

  function renderDailyLog() {
    document.getElementById('totalItemsBadge').textContent = `${state.log.length} alimento${state.log.length === 1 ? '' : 's'}`;
    const container = document.getElementById('dailyLogContainer');

    if (state.log.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
          Aún no has añadido alimentos hoy. Usa el catálogo o los botones rápidos de arriba.
        </div>
      `;
      return;
    }

    container.innerHTML = MEALS.map(meal => {
      const items = state.log.filter(i => i.meal === meal.id);
      if (items.length === 0) return '';

      let mKcal = 0, mP = 0, mC = 0, mF = 0;
      const rows = items.map(item => {
        const food = getFoodById(item.foodId);
        if (!food) return '';
        const m = calcFoodMacros(food, item.qty);
        mKcal += m.kcal; mP += m.p; mC += m.c; mF += m.f;
        const step = food.step || (food.unit === 'ud' ? 1 : 25);
        const safeUid = escapeHtml(item.uid);

        return `
          <div class="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0">
            <div class="min-w-[140px] flex-1">
              <div class="text-xs sm:text-sm font-semibold text-slate-800">${escapeHtml(food.name)}</div>
              <div class="text-[11px] text-slate-500">
                ${Math.round(m.kcal)} kcal · P ${m.p.toFixed(1)}g · C ${m.c.toFixed(1)}g · G ${m.f.toFixed(1)}g
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-action="adjust-qty" data-uid="${safeUid}" data-delta="-${step}"
                class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition">
                −
              </button>
              <div class="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 w-20">
                <input type="number" min="1" value="${item.qty}"
                  data-action="set-qty" data-uid="${safeUid}"
                  class="w-full bg-transparent text-xs font-bold text-center text-slate-800 focus:outline-none" />
                <span class="text-[10px] text-slate-400 ml-0.5">${escapeHtml(food.unit)}</span>
              </div>
              <button type="button" data-action="adjust-qty" data-uid="${safeUid}" data-delta="${step}"
                class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition">
                +
              </button>
              <button type="button" data-action="remove-item" data-uid="${safeUid}" title="Quitar"
                class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs transition ml-1">
                ✕
              </button>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="rounded-xl border border-slate-200 p-3 bg-white">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 mb-1 border-b border-slate-100">
            <h3 class="text-xs sm:text-sm font-extrabold text-slate-900">${meal.icon} ${meal.label}</h3>
            <span class="text-[11px] font-semibold text-slate-500">
              ${Math.round(mKcal)} kcal · P ${Math.round(mP)}g · C ${Math.round(mC)}g · G ${Math.round(mF)}g
            </span>
          </div>
          <div>${rows}</div>
        </div>
      `;
    }).join('');
  }

  function applyCollapsedStates() {
    const map = [
      { key: 'vitamins', contentId: 'vitaminsContent', btnId: 'vitaminsToggleBtn', openText: '▲ Ocultar', closeText: '▼ Ver detalle' },
      { key: 'minerals', contentId: 'mineralsContent', btnId: 'mineralsToggleBtn', openText: '▲ Ocultar', closeText: '▼ Ver detalle' },
      { key: 'catalog',  contentId: 'catalogContent',  btnId: 'catalogToggleBtn',  openText: '▲ Ocultar', closeText: '▼ Mostrar' }
    ];
    map.forEach(s => {
      const isCollapsed = !!state.collapsed[s.key];
      const content = document.getElementById(s.contentId);
      const btn = document.getElementById(s.btnId);
      if (content) content.classList.toggle('hidden', isCollapsed);
      if (btn) btn.textContent = isCollapsed ? s.closeText : s.openText;
    });
  }

  // =========================================================================
  // 6. ACCIONES DEL USUARIO
  // =========================================================================
  function toggleSection(key) {
    state.collapsed[key] = !state.collapsed[key];
    saveState();
    applyCollapsedStates();
  }

  function setMode(mode) {
    state.mode = mode;
    saveState();
    renderAll();
    showToast(mode === 'training' ? '🏋️ Modo Día de Entreno activado' : '🧘 Modo Día de Descanso activado');
  }

  function setActiveMeal(mealId) {
    state.activeMeal = mealId;
    saveState();
    renderMealTabs();
  }

  function setActiveCategory(cat) {
    state.activeCategory = cat;
    saveState();
    renderCategoryTabs();
    renderCatalog();
  }

  function addFoodFromInput(foodId) {
    const input = document.getElementById(`qty-${foodId}`);
    const qty = parseFloat(input?.value);
    if (!qty || qty <= 0) return;
    addFood(foodId, qty);
  }

  // silent = true omite tanto la persistencia (saveState) como el renderizado y toast
  function addFood(foodId, qty, mealOverride = null, silent = false) {
    const food = getFoodById(foodId);
    if (!food) return null;
    const meal = mealOverride || state.activeMeal;
    const uid = 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    state.log.push({ uid, foodId, meal, qty });
    if (!silent) {
      saveState();
      renderAll();
      showToast(`Añadido: ${food.name} (${qty} ${food.unit})`);
    }
    return uid;
  }

  function adjustLogQty(uid, delta) {
    const item = state.log.find(i => i.uid === uid);
    if (!item) return;
    item.qty = Math.max(1, Math.round((item.qty + delta) * 10) / 10);
    saveState();
    renderAll();
  }

  function setLogQty(uid, val) {
    const item = state.log.find(i => i.uid === uid);
    const num = parseFloat(val);
    if (!item || isNaN(num) || num <= 0) {
      renderDailyLog();
      return;
    }
    item.qty = num;
    saveState();
    renderAll();
  }

  function removeLogItem(uid) {
    state.log = state.log.filter(i => i.uid !== uid);
    saveState();
    renderAll();
  }

  function changeWater(delta) {
    state.water = Math.max(0, state.water + delta);
    saveState();
    renderWater();
  }

  function setWater(count) {
    state.water = Math.max(0, count);
    saveState();
    renderWater();
  }

  function toggleSupplement(supId) {
    const idx = state.supplementsTaken.indexOf(supId);
    if (idx >= 0) state.supplementsTaken.splice(idx, 1);
    else state.supplementsTaken.push(supId);
    saveState();
    renderSupplements();
    renderPillars();
    renderMicronutrients();
  }

  // =========================================================================
  // 7. PLANES RÁPIDOS (Desayuno habitual, Anti-Neurodermitis, Optimizador)
  // =========================================================================
  function loadHabitualBreakfast() {
    const prevLog = JSON.parse(JSON.stringify(state.log));
    const items = [
      { id: 'kefir',        qty: 500 },
      { id: 'aguacate',     qty: 150 },
      { id: 'calabaza-sem', qty: 25  },
      { id: 'higo',         qty: 1   },
      { id: 'kiwi',         qty: 75  },
      { id: 'huevos',       qty: 240 },
      { id: 'nuez-brasil',  qty: 10  }
    ];
    items.forEach(it => addFood(it.id, it.qty, 'desayuno', true));
    saveState();
    renderAll();
    showToast('🥑 Desayuno habitual cargado (con 4 huevos y 2 nueces de Brasil)', () => {
      state.log = prevLog;
      saveState();
      renderAll();
    });
  }

  function loadAntiNeurodermitisPlan() {
    const prevLog = JSON.parse(JSON.stringify(state.log));
    const isRest = state.mode === 'rest';

    // Reemplazar el día completo con el plan exacto adaptado al modo
    state.log = [];
    const plan = [
      // Desayuno
      { meal: 'desayuno', id: 'kefir',        qty: 250 },
      { meal: 'desayuno', id: 'avena-sg',     qty: 60  },
      { meal: 'desayuno', id: 'huevos',       qty: 120 },
      { meal: 'desayuno', id: 'arandanos',    qty: 100 },
      { meal: 'desayuno', id: 'kiwi',         qty: 75  },
      { meal: 'desayuno', id: 'lino',         qty: 15  },
      { meal: 'desayuno', id: 'calabaza-sem', qty: 20  },
      { meal: 'desayuno', id: 'nuez-brasil',  qty: 10  },
      // Comida
      { meal: 'comida',   id: 'pavo',         qty: 150 },
      { meal: 'comida',   id: 'arroz-enf',    qty: isRest ? 180 : 250 },
      { meal: 'comida',   id: 'zanahoria',    qty: 150 },
      { meal: 'comida',   id: 'calabacin',    qty: 150 },
      { meal: 'comida',   id: 'curcuma',      qty: 5   },
      { meal: 'comida',   id: 'aove',         qty: 10  },
      { meal: 'comida',   id: 'chucrut',      qty: 40  },
      // Merienda
      { meal: 'merienda', id: 'papaya',       qty: 150 },
      { meal: 'merienda', id: 'colageno',     qty: 10  },
      { meal: 'merienda', id: 'te-verde',     qty: 250 },
      ...(isRest ? [] : [
        { meal: 'merienda', id: 'platano-v',  qty: 110 },
        { meal: 'merienda', id: 'datiles',    qty: 1   }
      ]),
      // Cena
      { meal: 'cena',     id: 'caldo-huesos', qty: 250 },
      { meal: 'cena',     id: 'salmon',       qty: 140 },
      { meal: 'cena',     id: 'boniato-enf',  qty: isRest ? 130 : 200 },
      { meal: 'cena',     id: 'brocoli',      qty: 150 },
      { meal: 'cena',     id: 'aove',         qty: 5   }
    ];

    plan.forEach(p => addFood(p.id, p.qty, p.meal, true));
    saveState();
    renderAll();
    showToast(`🛡️ Plan Anti-Neurodermitis (${isRest ? 'Descanso' : 'Entreno'}) cargado`, () => {
      state.log = prevLog;
      saveState();
      renderAll();
    });
  }

  // 4 combinaciones culinarias para el optimizador
  const OPTIMIZER_VARIATIONS = [
    {
      title: 'Combinación 1: Pollo, Arroz enfriado & Salmón',
      comida:   { protein: 'pollo',   carb: 'arroz-enf',   veg: ['brocoli', 'zanahoria'], extra: 'chucrut' },
      merienda: { protein: 'skyr',    fruit: 'arandanos',  carb: 'platano-v', extra: 'te-verde' },
      cena:     { protein: 'salmon',  carb: 'lenteja-roja',veg: ['calabacin'], extra: 'caldo-huesos' }
    },
    {
      title: 'Combinación 2: Pavo, Patata enfriada & Merluza',
      comida:   { protein: 'pavo',    carb: 'patata-enf',  veg: ['zanahoria', 'calabacin'], extra: 'curcuma' },
      merienda: { protein: 'whey',    fruit: 'frambuesas', carb: 'platano-v', extra: 'te-verde' },
      cena:     { protein: 'merluza', carb: 'quinoa',      veg: ['brocoli'], extra: 'miso' }
    },
    {
      title: 'Combinación 3: Salmón, Boniato & Tempeh',
      comida:   { protein: 'salmon',  carb: 'boniato-enf', veg: ['brocoli', 'pepino'], extra: 'chucrut' },
      merienda: { protein: 'kefir',   fruit: 'granada',    carb: 'manzana-as', extra: 'colageno' },
      cena:     { protein: 'tempeh',  carb: 'arroz-enf',   veg: ['calabacin'], extra: 'caldo-huesos' }
    },
    {
      title: 'Combinación 4: Merluza, Quinoa & Pollo',
      comida:   { protein: 'merluza', carb: 'quinoa',      veg: ['alcachofas', 'zanahoria'], extra: 'aove' },
      merienda: { protein: 'skyr',    fruit: 'papaya',     carb: 'platano-v', extra: 'te-verde' },
      cena:     { protein: 'pollo',   carb: 'patata-enf',  veg: ['pimiento'], extra: 'caldo-huesos' }
    }
  ];

  function runDayOptimizer(variationIdx = null) {
    // Si ya había una recomendación activa y el usuario rota, primero quitamos la anterior
    if (optimizerState.active && optimizerState.addedUids.length > 0) {
      state.log = state.log.filter(i => !optimizerState.addedUids.includes(i.uid));
    }

    const idx = variationIdx !== null ? variationIdx % OPTIMIZER_VARIATIONS.length : optimizerState.variationIdx;
    const v = OPTIMIZER_VARIATIONS[idx];
    const goals = getCurrentGoals();
    const totals = getTotals();

    let remP = Math.max(0, goals.p - totals.p);
    let remC = Math.max(0, goals.c - totals.c);
    let remF = Math.max(0, goals.f - totals.f);

    if (remP < 10 && remC < 20 && remF < 10) {
      showToast('🎉 ¡Ya estás muy cerca de tus objetivos diarios!');
      return;
    }

    const added = [];
    const addOpt = (id, qty, meal) => {
      if (qty <= 0) return;
      const uid = addFood(id, Math.round(qty), meal, true);
      if (uid) added.push(uid);
    };

    // Si el desayuno está vacío, añadir base ligera
    const hasBreakfast = state.log.some(i => i.meal === 'desayuno');
    if (!hasBreakfast) {
      addOpt('skyr', 250, 'desayuno');
      addOpt('avena-sg', 50, 'desayuno');
      addOpt('arandanos', 100, 'desayuno');
      addOpt('lino', 15, 'desayuno');
    }

    // Recalcular restantes tras desayuno
    const afterB = getTotals();
    remP = Math.max(0, goals.p - afterB.p);
    remC = Math.max(0, goals.c - afterB.c);
    remF = Math.max(0, goals.f - afterB.f);

    const hasComida = state.log.some(i => i.meal === 'comida');
    const hasMerienda = state.log.some(i => i.meal === 'merienda');
    const hasCena = state.log.some(i => i.meal === 'cena');

    // Distribuir proteína y carbos entre comidas vacías
    const openSlots = (!hasComida ? 1 : 0) + (!hasMerienda ? 0.5 : 0) + (!hasCena ? 1 : 0);
    const divisor = Math.max(1, openSlots);

    if (!hasComida) {
      const pFood = getFoodById(v.comida.protein);
      const cFood = getFoodById(v.comida.carb);
      const pQty = Math.min(220, Math.max(100, Math.round(((remP / divisor) / (pFood.p / 100)) / 10) * 10));
      const cQty = Math.min(300, Math.max(100, Math.round(((remC / divisor) / (cFood.c / 100)) / 10) * 10));
      addOpt(v.comida.protein, pQty, 'comida');
      addOpt(v.comida.carb, cQty, 'comida');
      v.comida.veg.forEach(vg => addOpt(vg, 120, 'comida'));
      addOpt(v.comida.extra, getFoodById(v.comida.extra).defaultQty, 'comida');
    }

    if (!hasMerienda) {
      const pFood = getFoodById(v.merienda.protein);
      addOpt(v.merienda.protein, pFood.id === 'whey' ? 30 : 250, 'merienda');
      addOpt(v.merienda.fruit, 100, 'merienda');
      if (remC > 60) addOpt(v.merienda.carb, 100, 'merienda');
      addOpt(v.merienda.extra, getFoodById(v.merienda.extra).defaultQty, 'merienda');
    }

    if (!hasCena) {
      const cur = getTotals();
      const leftP = Math.max(20, goals.p - cur.p);
      const leftC = Math.max(0, goals.c - cur.c);
      const omegaCovered = cur.tags.has('Omega-3');
      const cenaProtId = (v.cena.protein === 'salmon' && omegaCovered && (goals.f - cur.f) < 15) ? 'merluza' : v.cena.protein;
      const pFood = getFoodById(cenaProtId);
      const cFood = getFoodById(v.cena.carb);
      const pQty = Math.min(220, Math.max(100, Math.round((leftP / (pFood.p / 100)) / 10) * 10));
      addOpt(cenaProtId, pQty, 'cena');
      if (leftC > 18) {
        const cQty = Math.min(250, Math.max(80, Math.round((leftC / (cFood.c / 100)) / 10) * 10));
        addOpt(v.cena.carb, cQty, 'cena');
      }
      v.cena.veg.forEach(vg => addOpt(vg, 150, 'cena'));
      addOpt(v.cena.extra, getFoodById(v.cena.extra).defaultQty, 'cena');
    }

    optimizerState = { active: true, variationIdx: idx, addedUids: added };
    saveState();
    renderAll();

    const banner = document.getElementById('optimizerBanner');
    document.getElementById('optimizerBannerTitle').textContent = `✨ ${v.title}`;
    document.getElementById('optimizerBannerDesc').textContent = `Se añadieron ${added.length} alimentos ajustados a tus macros y pilares pendientes.`;
    banner.classList.remove('hidden');
  }

  function nextOptimizerVariation() {
    runDayOptimizer((optimizerState.variationIdx + 1) % OPTIMIZER_VARIATIONS.length);
  }

  function undoOptimizer() {
    if (optimizerState.addedUids.length > 0) {
      state.log = state.log.filter(i => !optimizerState.addedUids.includes(i.uid));
    }
    optimizerState = { active: false, variationIdx: 0, addedUids: [] };
    document.getElementById('optimizerBanner').classList.add('hidden');
    saveState();
    renderAll();
    showToast('↩️ Recomendación deshecha');
  }

  // =========================================================================
  // 8. MODALES Y TOAST
  // =========================================================================
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function openGoalsModal() {
    const g = state.goals[state.mode];
    document.getElementById('goalsModalModeLabel').textContent = state.mode === 'training' ? 'Día de Entreno' : 'Día de Descanso';
    document.getElementById('goalProtein').value = g.p;
    document.getElementById('goalCarbs').value = g.c;
    document.getElementById('goalFat').value = g.f;
    document.getElementById('goalWater').value = g.water;
    openModal('goalsModal');
  }

  function saveGoals() {
    const p = Math.max(40, parseInt(document.getElementById('goalProtein').value, 10) || 140);
    const c = Math.max(20, parseInt(document.getElementById('goalCarbs').value, 10) || 250);
    const f = Math.max(20, parseInt(document.getElementById('goalFat').value, 10) || 80);
    const water = Math.max(4, parseInt(document.getElementById('goalWater').value, 10) || 10);
    state.goals[state.mode] = { p, c, f, water };
    saveState();
    closeModal('goalsModal');
    renderAll();
    showToast('✅ Objetivos actualizados');
  }

  function restoreDefaultGoals() {
    state.goals[state.mode] = { ...DEFAULT_GOALS[state.mode] };
    saveState();
    closeModal('goalsModal');
    renderAll();
    showToast('🔄 Objetivos recomendados restaurados');
  }

  function openCustomFoodModal() {
    openModal('customFoodModal');
  }

  function saveCustomFood() {
    const name = document.getElementById('cfName').value.trim();
    if (!name) return showToast('Escribe un nombre para el alimento');
    const newFood = {
      id: 'custom-' + Date.now(),
      name,
      cat: document.getElementById('cfCategory').value,
      kcal: parseFloat(document.getElementById('cfKcal').value) || 0,
      p: parseFloat(document.getElementById('cfP').value) || 0,
      c: parseFloat(document.getElementById('cfC').value) || 0,
      f: parseFloat(document.getElementById('cfF').value) || 0,
      unit: 'g',
      defaultQty: parseFloat(document.getElementById('cfDefaultQty').value) || 100,
      step: 25,
      tags: []
    };
    state.customFoods.push(newFood);
    saveState();
    closeModal('customFoodModal');
    document.getElementById('cfName').value = '';
    renderCatalog();
    showToast(`✅ "${name}" añadido al catálogo`);
  }

  function openCustomSupModal() {
    openModal('customSupModal');
  }

  function saveCustomSup() {
    const name = document.getElementById('csName').value.trim();
    if (!name) return showToast('Escribe el nombre del suplemento');
    const dose = document.getElementById('csDose').value.trim() || '1 dosis';
    const tag = document.getElementById('csTag').value;
    const newSup = {
      id: 'csup-' + Date.now(),
      name,
      dose,
      icon: '💊',
      tags: tag ? [tag] : [],
      note: tag ? `Cubre ${tag}` : 'Suplemento personal'
    };
    state.customSupplements.push(newSup);
    state.supplementsTaken.push(newSup.id);
    saveState();
    closeModal('customSupModal');
    document.getElementById('csName').value = '';
    document.getElementById('csDose').value = '';
    renderAll();
    showToast(`💊 "${name}" añadido y marcado`);
  }

  function openResetModal() {
    openModal('resetModal');
  }

  function confirmResetDay() {
    state.log = [];
    state.water = 0;
    state.supplementsTaken = [];
    optimizerState = { active: false, variationIdx: 0, addedUids: [] };
    document.getElementById('optimizerBanner').classList.add('hidden');
    saveState();
    closeModal('resetModal');
    renderAll();
    showToast('🗑️ Registro del día reiniciado');
  }

  function showToast(msg, undoCallback = null) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');
    const undoBtn = document.getElementById('toastUndoBtn');

    msgEl.textContent = msg;
    lastUndoAction = undoCallback;

    if (undoCallback) {
      undoBtn.classList.remove('hidden');
    } else {
      undoBtn.classList.add('hidden');
    }

    toast.classList.remove('hidden');
    toast.classList.add('flex');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, undoCallback ? 5500 : 2800);
  }

  // =========================================================================
  // 9. DELEGACIÓN DE EVENTOS Y ENLACES ESTÁTICOS
  // =========================================================================
  function bindEventListeners() {
    // Controles estáticos con data-action
    const staticActions = {
      'open-goals-modal': openGoalsModal,
      'open-reset-modal': openResetModal,
      'load-habitual-breakfast': loadHabitualBreakfast,
      'load-anti-neurodermitis-plan': loadAntiNeurodermitisPlan,
      'run-day-optimizer': () => runDayOptimizer(),
      'next-optimizer-variation': nextOptimizerVariation,
      'undo-optimizer': undoOptimizer,
      'change-water': el => changeWater(Number(el.dataset.delta)),
      'open-custom-sup-modal': openCustomSupModal,
      'toggle-section': el => toggleSection(el.dataset.section),
      'open-custom-food-modal': openCustomFoodModal,
      'close-modal': el => closeModal(el.dataset.modal),
      'restore-default-goals': restoreDefaultGoals,
      'save-goals': saveGoals,
      'save-custom-food': saveCustomFood,
      'save-custom-sup': saveCustomSup,
      'confirm-reset-day': confirmResetDay
    };

    document.querySelectorAll('[data-action]').forEach(el => {
      const action = el.dataset.action;
      const handler = staticActions[action];
      if (handler) {
        el.addEventListener('click', () => handler(el));
      }
    });

    // Buscador del catálogo
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', renderCatalog);
    }

    // Botón Deshacer del toast
    const toastUndoBtn = document.getElementById('toastUndoBtn');
    if (toastUndoBtn) {
      toastUndoBtn.addEventListener('click', () => {
        if (lastUndoAction) lastUndoAction();
        const toast = document.getElementById('toast');
        toast.classList.add('hidden');
        toast.classList.remove('flex');
      });
    }

    // Delegación: Selector de modo Entreno / Descanso
    document.getElementById('modeButtons').addEventListener('click', event => {
      const btn = event.target.closest('button[data-mode]');
      if (!btn) return;
      setMode(btn.dataset.mode);
    });

    // Delegación: Vasos de agua
    document.getElementById('waterGlassesGrid').addEventListener('click', event => {
      const btn = event.target.closest('button[data-water]');
      if (!btn) return;
      setWater(Number(btn.dataset.water));
    });

    // Delegación: Suplementos
    document.getElementById('supplementsGrid').addEventListener('click', event => {
      const btn = event.target.closest('button[data-sup-id]');
      if (!btn) return;
      toggleSupplement(btn.dataset.supId);
    });

    // Delegación: Pestañas de comida
    document.getElementById('mealTabs').addEventListener('click', event => {
      const btn = event.target.closest('button[data-meal-id]');
      if (!btn) return;
      setActiveMeal(btn.dataset.mealId);
    });

    // Delegación: Pestañas de categoría
    document.getElementById('categoryTabs').addEventListener('click', event => {
      const btn = event.target.closest('button[data-category]');
      if (!btn) return;
      setActiveCategory(btn.dataset.category);
    });

    // Delegación: Catálogo de alimentos (clics y vista previa de cantidad)
    const catalogGrid = document.getElementById('catalogGrid');
    catalogGrid.addEventListener('click', event => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const { action, foodId, qty } = btn.dataset;
      if (action === 'add-quick') {
        addFood(foodId, Number(qty));
      } else if (action === 'add-from-input') {
        addFoodFromInput(foodId);
      }
    });
    catalogGrid.addEventListener('input', event => {
      const input = event.target.closest('input[data-action="preview-qty"]');
      if (!input) return;
      updateCatalogPreview(input.dataset.foodId);
    });

    // Delegación: Registro diario (clics y edición directa de cantidad)
    const dailyLogContainer = document.getElementById('dailyLogContainer');
    dailyLogContainer.addEventListener('click', event => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const { action, uid, delta } = btn.dataset;
      if (action === 'adjust-qty') {
        adjustLogQty(uid, Number(delta));
      } else if (action === 'remove-item') {
        removeLogItem(uid);
      }
    });
    dailyLogContainer.addEventListener('change', event => {
      const input = event.target.closest('input[data-action="set-qty"]');
      if (!input) return;
      setLogQty(input.dataset.uid, input.value);
    });
  }

  // =========================================================================
  // 10. INICIALIZACIÓN
  // =========================================================================
  window.addEventListener('DOMContentLoaded', () => {
    loadState();
    bindEventListeners();
    renderAll();
  });
})();
