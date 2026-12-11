/**
 * Animações vetoriais Lottie no padrão Bodymovin 5.7+ (inline JSON, zero dependência de CDN).
 * Cada layer possui ip/op/st/bm e grupos (gr + tr) completos para renderização SVG garantida.
 */

const BASE_TR = {
  ty: "tr",
  p: { a: 0, k: [0, 0] },
  a: { a: 0, k: [0, 0] },
  s: { a: 0, k: [100, 100] },
  r: { a: 0, k: 0 },
  o: { a: 0, k: 100 },
  sk: { a: 0, k: 0 },
  sa: { a: 0, k: 0 },
};

export const LOTTIE_CHECK_APROVACAO = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 100,
  h: 100,
  nm: "CheckAprovacao",
  ddd: 0,
  assets: [],
  layers: [
    // Halo pulsante suave em esmeralda
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Halo",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 0, s: [40] },
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 60, s: [12] },
            { t: 120, s: [40] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 0, s: [88, 88, 100] },
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 60, s: [112, 112, 100] },
            { t: 120, s: [88, 88, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "HaloGroup",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [84, 84] }, p: { a: 0, k: [0, 0] }, nm: "Ellipse" },
            { ty: "fl", c: { a: 0, k: [0.063, 0.725, 0.506, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    // Círculo sólido esmeralda
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Badge",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "CircleGroup",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [68, 68] }, p: { a: 0, k: [0, 0] }, nm: "Circle" },
            { ty: "fl", c: { a: 0, k: [0.02, 0.588, 0.412, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    // Visto branco desenhando e respirando suavemente
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Check",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "CheckGroup",
          it: [
            {
              ty: "sh",
              d: 1,
              ks: {
                a: 0,
                k: {
                  i: [[0, 0], [0, 0], [0, 0]],
                  o: [[0, 0], [0, 0], [0, 0]],
                  v: [[-15, 1], [-4, 12], [17, -11]],
                  c: false,
                },
              },
              nm: "Path",
            },
            {
              ty: "st",
              c: { a: 0, k: [1, 1, 1, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 8 },
              lc: 2,
              lj: 2,
              nm: "Stroke",
            },
            BASE_TR,
          ],
        },
        {
          ty: "tm",
          s: { a: 0, k: 0 },
          e: {
            a: 1,
            k: [
              { i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] }, t: 0, s: [0] },
              { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 35, s: [100] },
              { t: 120, s: [100] },
            ],
          },
          o: { a: 0, k: 0 },
          m: 1,
          nm: "Trim",
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
  ],
};

export const LOTTIE_ESTRELA_PRO = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 100,
  h: 100,
  nm: "EstrelaPRO",
  ddd: 0,
  assets: [],
  layers: [
    // Estrela principal âmbar girando sutilmente
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "StarMain",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 0, s: [0] },
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 60, s: [18] },
            { t: 120, s: [0] },
          ],
        },
        p: { a: 0, k: [46, 54, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 0, s: [90, 90, 100] },
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 60, s: [110, 110, 100] },
            { t: 120, s: [90, 90, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "StarGroup",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 12 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 34 },
              os: { a: 0, k: 0 },
              nm: "Polystar",
            },
            { ty: "fl", c: { a: 0, k: [0.961, 0.62, 0.043, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    // Brilho esmeralda no canto superior direito
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "SparkleMini",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 0, s: [35] },
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 60, s: [100] },
            { t: 120, s: [35] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [76, 24, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 0, s: [65, 65, 100] },
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 60, s: [115, 115, 100] },
            { t: 120, s: [65, 65, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "MiniStarGroup",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 5 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 15 },
              os: { a: 0, k: 0 },
              nm: "MiniStar",
            },
            { ty: "fl", c: { a: 0, k: [0.063, 0.725, 0.506, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
  ],
};

export const LOTTIE_RADAR_ATIVO = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 100,
  h: 100,
  nm: "RadarAtivo",
  ddd: 0,
  assets: [],
  layers: [
    // Onda expansiva azul royal
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Wave",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 0, s: [85] },
            { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 90, s: [0] },
            { t: 120, s: [0] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { i: { x: [0.22, 0.22, 0.22], y: [1, 1, 1] }, o: { x: [0.36, 0.36, 0.36], y: [0, 0, 0] }, t: 0, s: [35, 35, 100] },
            { i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }, o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }, t: 90, s: [105, 105, 100] },
            { t: 120, s: [35, 35, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "RingGroup",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [76, 76] }, p: { a: 0, k: [0, 0] }, nm: "Ring" },
            { ty: "st", c: { a: 0, k: [0.114, 0.306, 0.847, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, lc: 2, lj: 2, nm: "Stroke" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    // Núcleo esmeralda
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Core",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          nm: "DotGroup",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [36, 36] }, p: { a: 0, k: [0, 0] }, nm: "Dot" },
            { ty: "fl", c: { a: 0, k: [0.02, 0.588, 0.412, 1] }, o: { a: 0, k: 100 }, r: 1, nm: "Fill" },
            BASE_TR,
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
  ],
};
