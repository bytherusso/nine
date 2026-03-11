// ==========================================
// PROYECTO NINE - MOTOR LÓGICO Y RENDERIZADO
// VERSIÓN MAESTRA (PUNTO 1, 2 Y 3 PERFECTOS)
// ==========================================

// --- 1. ESTADO GLOBAL ---
const state = {
  tab: 'punto1', 
  labels: ['MILES', 'CENTENAS', 'DECENAS', 'UNIDADES'],
  
  // Estado Punto 1 (Asíncrono 7490/7493)
  digits: ['8', '9', '9', '6'], 
  chips: ['7490', '7493', '7490', '7493'],
  decos: ['7447', '7448', '7447', '7448'],

  // Estado Punto 2 (Síncrono 74190 UP - De Morgan)
  inicio2: ['1', '7', '0', '9'],
  limit2: ['9', '0', '7', '1'],
  decos2: ['7447', '7447', '7447', '7447'],

  // Estado Punto 3 (Síncrono 74190 DOWN - NAND)
  inicio3: ['9', '0', '7', '1'],
  limit3: ['1', '7', '0', '9'],
  decos3: ['7448', '7448', '7448', '7448']
};

// Utilidad para extraer bits: '9' -> [1, 0, 0, 1]
const getBits = (numStr) => parseInt(numStr).toString(2).padStart(4, '0').split('').map(b => b === '1');

// Lógica Punto 1
function getLogic1() {
  const limitNum = parseInt(state.digits.join(''));
  const targetStr = (limitNum + 1).toString().padStart(4, '0');
  return { 
    limitStr: state.digits.join(''), 
    targetStr, 
    outBits: [getBits(targetStr[0]), getBits(targetStr[1]), getBits(targetStr[2]), getBits(targetStr[3])] 
  };
}

// Lógica Punto 2 (Cuenta hacia Arriba)
function getLogic2() {
  const limitNum = parseInt(state.limit2.join(''));
  const targetStr = (limitNum + 1).toString().padStart(4, '0');
  return {
    inicioStr: state.inicio2.join(''), 
    limitStr: state.limit2.join(''), 
    targetStr,
    inicioBits: [getBits(state.inicio2[0]), getBits(state.inicio2[1]), getBits(state.inicio2[2]), getBits(state.inicio2[3])],
    targetBits: [getBits(targetStr[0]), getBits(targetStr[1]), getBits(targetStr[2]), getBits(targetStr[3])]
  };
}

// Lógica Punto 3 (Cuenta hacia Abajo)
function getLogic3() {
  const limitNum = parseInt(state.limit3.join(''));
  let targetNum = limitNum - 1;
  if (targetNum < 0) targetNum = 9999; 
  const targetStr = targetNum.toString().padStart(4, '0');
  return {
    inicioStr: state.inicio3.join(''), 
    limitStr: state.limit3.join(''), 
    targetStr,
    inicioBits: [getBits(state.inicio3[0]), getBits(state.inicio3[1]), getBits(state.inicio3[2]), getBits(state.inicio3[3])],
    targetBits: [getBits(targetStr[0]), getBits(targetStr[1]), getBits(targetStr[2]), getBits(targetStr[3])]
  };
}

// --- EVENTOS DE LA INTERFAZ ---
window.updateData = (arrayName, index, value) => {
  if (/^\d$/.test(value) || value === '') { 
    state[arrayName][index] = value.slice(-1) || '0'; 
    renderApp(); 
  }
};
window.toggleChip = (index) => { 
  state.chips[index] = state.chips[index] === '7490' ? '7493' : '7490'; 
  renderApp(); 
};
window.toggleDeco = (arrayName, index) => { 
  state[arrayName][index] = state[arrayName][index] === '7448' ? '7447' : '7448'; 
  renderApp(); 
};
window.changeTab = (newTab) => { 
  state.tab = newTab; 
  currentScale = 1; currentPanX = 0; currentPanY = 0; 
  renderApp(); 
};

// --- COMPONENTES SVG NATIVOS ---
const getColor = (s) => s === 'high' ? '#ef4444' : s === 'low' ? '#3b82f6' : (s === 'clock' || s === 'ripple') ? '#f97316' : '#64748b';

const polyWire = (points, lineState, hasTap = false) => {
  const color = getColor(lineState);
  const ptsStr = points.map(p => p.join(',')).join(' ');
  const dashed = lineState === 'ripple' ? 'stroke-dasharray="6 6"' : '';
  let svg = `<polyline points="${ptsStr}" fill="none" stroke="${color}" stroke-width="2" ${dashed} stroke-linejoin="round"/>`;
  if (hasTap) {
    svg += `<circle cx="${points[0][0]}" cy="${points[0][1]}" r="3" fill="${color}" />`;
  }
  return svg;
};

const drawGround = (x, y) => `
  <g transform="translate(${x}, ${y})">
    <line x1="0" y1="0" x2="0" y2="10" stroke="#3b82f6" stroke-width="2" filter="drop-shadow(0 0 2px #3b82f6)"/>
    <line x1="-10" y1="10" x2="10" y2="10" stroke="#3b82f6" stroke-width="2" />
    <line x1="-6" y1="15" x2="6" y2="15" stroke="#3b82f6" stroke-width="2" />
    <line x1="-2" y1="20" x2="2" y2="20" stroke="#3b82f6" stroke-width="2" />
  </g>
`;

const drawVcc = (x, y) => `
  <g transform="translate(${x}, ${y})">
    <line x1="0" y1="0" x2="0" y2="-10" stroke="#ef4444" stroke-width="2" filter="drop-shadow(0 0 2px #ef4444)"/>
    <circle cx="0" cy="-13" r="3" fill="none" stroke="#ef4444" stroke-width="2" />
    <text x="0" y="-22" fill="#ef4444" font-size="10" text-anchor="middle" font-weight="bold">+Vcc</text>
  </g>
`;

const drawMiniPin = (x, y, isVcc) => isVcc ? `
  <g transform="translate(${x}, ${y})">
    <line x1="0" y1="0" x2="0" y2="-8" stroke="#ef4444" stroke-width="1.5"/>
    <line x1="-3" y1="-8" x2="3" y2="-8" stroke="#ef4444" stroke-width="1.5"/>
    <line x1="0" y1="-11" x2="0" y2="-5" stroke="#ef4444" stroke-width="1.5"/>
  </g>` : `
  <g transform="translate(${x}, ${y})">
    <line x1="0" y1="0" x2="0" y2="-8" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="-4" y1="-8" x2="4" y2="-8" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="-2" y1="-11" x2="2" y2="-11" stroke="#3b82f6" stroke-width="1.5"/>
  </g>`;

const drawGate = (type, x, y, rotation=0, scale=1, color="#facc15", label="") => {
  let path = '', bubble = '';
  if (type === 'AND' || type === 'NAND') {
     path = `M -5,-15 L 10,-15 A 15,15 0 0,1 10,15 L -5,15 Z`;
     if (type === 'NAND') bubble = `<circle cx="28" cy="0" r="3" fill="#0b1221" stroke="${color}" stroke-width="${2/scale}" />`;
  } else if (type === 'OR') {
     path = `M -10,-15 Q 0,0 -10,15 C 10,15 25,5 25,0 C 25,-5 10,-15 -10,-15 Z`;
  } else if (type === 'NOT') {
     path = `M -10,-10 L 10,0 L -10,10 Z`;
     bubble = `<circle cx="13" cy="0" r="3" fill="#0b1221" stroke="${color}" stroke-width="${2/scale}" />`;
  }
  return `
    <g transform="translate(${x}, ${y}) rotate(${rotation}) scale(${scale})">
      <path d="${path}" fill="#0b1221" stroke="${color}" stroke-width="${2/scale}" filter="drop-shadow(0 0 ${3/scale}px ${color})"/>
      ${bubble}
      ${label ? `<text x="0" y="4" fill="${color}" font-size="${10/scale}" text-anchor="middle" font-weight="bold" transform="rotate(${-rotation}, 0, 4)">${label}</text>` : ''}
    </g>
  `;
};

const drawDisplay = (x, y, value, type, borderColor, digitColor) => `
  <g transform="translate(${x}, ${y})">
    <rect width="100" height="90" fill="#0b1221" stroke="${borderColor}" stroke-width="1.5" rx="6" />
    <text x="50" y="65" fill="${digitColor}" font-family="monospace" font-size="50" font-weight="bold" text-anchor="middle" filter="drop-shadow(0 0 8px ${digitColor})">${value}</text>
    <path d="M 50 90 L 50 105 L 42 110 L 58 115 L 42 120 L 58 125 L 50 130 L 50 145" fill="none" stroke="#64748b" stroke-width="2"/>
    <text x="65" y="125" fill="#64748b" font-size="10">1kΩ</text>
    ${drawGround(50, 145)}
  </g>
`;

// --- MOTOR DE NAVEGACIÓN ---
let currentScale = 1; let currentPanX = 0; let currentPanY = 0;

// ==========================================
// RENDERIZADO PRINCIPAL
// ==========================================
function renderApp() {
  const container = document.getElementById('app-container');

  // --- HTML DE LA SIDEBAR EXPANDIDO Y LEGIBLE ---
  let sidebarControls = '';

  if (state.tab === 'punto1') {
    sidebarControls = `
      <div class="flex flex-col gap-8">
        
        <div class="flex flex-col gap-3">
          <span class="text-[#facc15] font-bold text-[9px] tracking-[0.2em] uppercase">Límite (Reset):</span>
          <div class="flex gap-2 justify-between">
            ${state.digits.map((d, i) => `
              <div class="flex flex-col items-center gap-1">
                <span class="text-[7px] text-[#64748b] font-medium tracking-widest uppercase">${state.labels[i]}</span>
                <input type="number" min="0" max="9" value="${d}" oninput="updateData('digits', ${i}, this.value)" class="w-16 h-16 bg-[#0b1221] border border-white/10 text-[#facc15] text-center font-mono text-3xl font-bold rounded-xl shadow-inner focus:outline-none focus:border-[#facc15] transition-all" />
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <span class="text-[#38bdf8] font-bold text-[9px] tracking-[0.2em] uppercase">Chips Lógicos:</span>
          <div class="grid grid-cols-2 gap-3">
            ${state.chips.map((chip, i) => `
              <button onclick="toggleChip(${i})" class="flex flex-col items-start p-3 rounded-xl border border-white/5 transition-all ${chip === '7490' ? 'bg-[#38bdf8]/10 border-[#38bdf8]/50 text-[#38bdf8]' : 'bg-[#8b5cf6]/10 border-[#8b5cf6]/50 text-[#8b5cf6]'}">
                <span class="text-[8px] text-[#64748b] font-bold tracking-widest uppercase mb-1">${state.labels[i]}</span>
                <span class="text-lg font-black tracking-wider">${chip}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-col gap-3 mb-6">
          <span class="text-[#10b981] font-bold text-[9px] tracking-[0.2em] uppercase">Decodificadores:</span>
          <div class="grid grid-cols-2 gap-3">
            ${state.decos.map((deco, i) => `
              <button onclick="toggleDeco('decos', ${i})" class="flex flex-col items-start p-3 rounded-xl border border-white/5 transition-all ${deco === '7448' ? 'bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]' : 'bg-[#ef4444]/10 border-[#ef4444]/50 text-[#ef4444]'}">
                <span class="text-[8px] text-[#64748b] font-bold tracking-widest uppercase mb-1">${state.labels[i]}</span>
                <span class="text-lg font-black tracking-wider">${deco}</span>
              </button>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  } else {
    // Controles para Punto 2 y 3
    const isUp = state.tab === 'punto2';
    const inicioData = isUp ? state.inicio2 : state.inicio3;
    const limitData = isUp ? state.limit2 : state.limit3;
    const decosData = isUp ? state.decos2 : state.decos3;
    const colorTheme = isUp ? '#facc15' : '#10b981';

    sidebarControls = `
      <div class="flex flex-col gap-8">
        
        <div class="flex flex-col gap-3">
          <span class="text-[#3b82f6] font-bold text-[9px] tracking-[0.2em] uppercase">INICIO (Carga):</span>
          <div class="flex gap-2 justify-between">
            ${inicioData.map((d, i) => `
              <div class="flex flex-col items-center gap-1">
                <span class="text-[7px] text-[#64748b] font-medium tracking-widest uppercase">${state.labels[i]}</span>
                <input type="number" min="0" max="9" value="${d}" oninput="updateData('${isUp ? 'inicio2' : 'inicio3'}', ${i}, this.value)" class="w-14 h-14 bg-[#0b1221] border border-white/10 text-[#3b82f6] text-center font-mono text-2xl font-bold rounded-xl shadow-inner focus:outline-none focus:border-[#3b82f6] transition-all" />
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <span class="text-[#ef4444] font-bold text-[9px] tracking-[0.2em] uppercase">LÍMITE (Reset):</span>
          <div class="flex gap-2 justify-between">
            ${limitData.map((d, i) => `
              <div class="flex flex-col items-center gap-1">
                <span class="text-[7px] text-[#64748b] font-medium tracking-widest uppercase">${state.labels[i]}</span>
                <input type="number" min="0" max="9" value="${d}" oninput="updateData('${isUp ? 'limit2' : 'limit3'}', ${i}, this.value)" class="w-14 h-14 bg-[#0b1221] border border-white/10 text-[#ef4444] text-center font-mono text-2xl font-bold rounded-xl shadow-inner focus:outline-none focus:border-[#ef4444] transition-all" />
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-col gap-3 mb-6">
          <span class="text-[${colorTheme}] font-bold text-[9px] tracking-[0.2em] uppercase">Decodificadores:</span>
          <div class="grid grid-cols-2 gap-3">
            ${decosData.map((deco, i) => `
              <button onclick="toggleDeco('${isUp ? 'decos2' : 'decos3'}', ${i})" class="flex flex-col items-start p-3 rounded-xl border border-white/5 transition-all ${deco === '7448' ? (isUp ? 'bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]' : 'bg-[#3b82f6]/10 border-[#3b82f6]/50 text-[#3b82f6]') : 'bg-[#ef4444]/10 border-[#ef4444]/50 text-[#ef4444]'}">
                <span class="text-[8px] text-[#64748b] font-bold tracking-widest uppercase mb-1">${state.labels[i]}</span>
                <span class="text-lg font-black tracking-wider">${deco}</span>
              </button>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }

  const sidebarHTML = `
    <aside class="w-[380px] h-full bg-[#060913]/95 border-r border-white/5 flex flex-col shrink-0 shadow-[10px_0_30px_rgba(0,0,0,0.5)] z-20 overflow-y-auto custom-scrollbar">
      <div class="p-6 border-b border-white/5 bg-[#0b1221]">
        
        <div class="flex items-center gap-3 mb-6">
          <div class="w-6 h-6 rounded-full bg-gradient-to-tr from-[#38bdf8] to-[#8b5cf6] flex items-center justify-center shadow-lg"><div class="w-1.5 h-1.5 bg-[#060913] rounded-sm"></div></div>
          <h1 class="font-bold text-sm tracking-[0.2em]">PROYECTO<span class="text-[#38bdf8]">_NINE</span></h1>
        </div>
        
        <div class="flex bg-[#060913] p-1.5 rounded-xl border border-white/5 mb-6 shadow-inner">
          <button onclick="changeTab('punto1')" class="flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-lg transition-all duration-300 ${state.tab === 'punto1' ? 'bg-[#1e293b] text-[#38bdf8] shadow-md border border-white/5' : 'text-[#64748b] hover:text-white'}">Punto 1</button>
          <button onclick="changeTab('punto2')" class="flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-lg transition-all duration-300 ${state.tab === 'punto2' ? 'bg-[#1e293b] text-[#facc15] shadow-md border border-white/5' : 'text-[#64748b] hover:text-white'}">Punto 2</button>
          <button onclick="changeTab('punto3')" class="flex-1 py-2 text-[9px] font-bold tracking-widest uppercase rounded-lg transition-all duration-300 ${state.tab === 'punto3' ? 'bg-[#1e293b] text-[#10b981] shadow-md border border-white/5' : 'text-[#64748b] hover:text-white'}">Punto 3</button>
        </div>

        <h2 class="text-white font-medium text-xl tracking-widest mb-1 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">${state.tab === 'punto1' ? 'PUNTO 1' : state.tab === 'punto2' ? 'PUNTO 2' : 'PUNTO 3'}</h2>
        <p class="text-[#64748b] text-[9px] uppercase tracking-widest font-medium">${state.tab === 'punto1' ? 'Contador Asíncrono Mixto' : state.tab === 'punto2' ? 'Cascada Síncrona (UP)' : 'Cascada Síncrona (DOWN)'}</p>
      </div>
      <div class="p-6">
        ${sidebarControls}
      </div>
    </aside>
  `;

  // === RENDERIZAR EL LIENZO CORRESPONDIENTE ===
  let canvasHTML = '';
  if (state.tab === 'punto1') {
    canvasHTML = generatePunto1SVG();
  } else if (state.tab === 'punto2') {
    canvasHTML = generatePunto2SVG(); 
  } else {
    canvasHTML = generatePunto3SVG(); 
  }

  container.innerHTML = sidebarHTML + canvasHTML;
  initPanZoom();
}

// =======================================================
// --- PUNTO 1 (7490/7493 ASÍNCRONO) ---
// =======================================================
function generatePunto1SVG() {
  const logic = getLogic1();
  const startX = 250, spacingX = 420, chipW = 160, chipH = 130, busMR_Y = 120, targetBusY = 570, chipY = 270;

  const chipsSVG = state.labels.map((label, i) => {
    const xPos = startX + (i * spacingX);
    const is7493 = state.chips[i] === '7493';
    const chipColor = is7493 ? "#8b5cf6" : "#38bdf8";
    const decoColor = state.decos[i] === '7448' ? "#10b981" : "#ef4444";

    return `
      <g transform="translate(${xPos}, ${chipY})">
        ${i > 0 ? polyWire([[40, 150], [40, 160], [-spacingX + chipW + 40, 160], [-spacingX + chipW + 40, 50], [-spacingX + chipW + 20, 50]], 'clock', true) : ''}
        
        <rect width="${chipW}" height="${chipH}" fill="#0b1221" stroke="${chipColor}" stroke-width="2" rx="6" />
        <text x="${chipW/2}" y="${chipH/2 + 5}" fill="${chipColor}" text-anchor="middle" font-size="26" font-weight="bold">${state.chips[i]}</text>
        <text x="${chipW/2}" y="${chipH/2 + 25}" fill="#64748b" text-anchor="middle" font-size="10" font-weight="bold">${label}</text>
        
        <text x="60" y="15" fill="white" font-size="10" text-anchor="middle">MR1 MR2</text>
        
        ${is7493 ? `
          ${drawGate('OR', 60, -45, 90, 1, '#facc15')}
          ${drawGate('AND', 160, 140, 0, 1, '#facc15', '10')}
          ${polyWire([[40, 145], [155, 145]], 'low', true)}
          ${polyWire([[100, 135], [155, 135]], 'low', true)}
          ${polyWire([[185, 140], [215, 140], [215, -65], [60, -65], [60, -55]], 'high')}
          ${polyWire([[55, busMR_Y - chipY], [55, -55]], 'high', true)}
          ${polyWire([[60, -20], [60, -10], [50, -10], [50, 0]], 'high')}
          ${polyWire([[60, -10], [70, -10], [70, 0]], 'high')}
        ` : `
          ${polyWire([[50, busMR_Y - chipY], [50, 0]], 'high', true)}
          ${polyWire([[70, busMR_Y - chipY], [70, 0]], 'high', true)}
          <text x="120" y="15" fill="white" font-size="10" text-anchor="middle">MS1 MS2</text>
          ${polyWire([[110, 0], [110, -20], [130, -20], [130, -35]], 'low')}
          ${polyWire([[130, 0], [130, -20]], 'low')}
          ${drawGround(130, -35)}
        `}

        <text x="${chipW - 15}" y="54" fill="white" font-size="10" text-anchor="end">CK0</text>
        <line x1="${chipW}" y1="50" x2="${chipW + 20}" y2="50" stroke="#f97316" stroke-width="2" />
        <text x="${chipW - 15}" y="104" fill="white" font-size="10" text-anchor="end">CK1</text>
        <line x1="${chipW}" y1="100" x2="${chipW + 20}" y2="100" stroke="#3b82f6" stroke-width="2" />
        ${polyWire([[130, 135], [145, 135], [145, 185], [190, 185], [190, 100], [180, 100]], 'low', true)}

        ${['Q3', 'Q2', 'Q1', 'Q0'].map((q, pinIndex) => {
          const xPin = 40 + (pinIndex * 30); 
          const isResetBit = logic.outBits[i][pinIndex];
          const wireColor = isResetBit ? 'high' : 'low';
          return `
            <text x="${xPin}" y="${chipH - 5}" fill="white" font-size="10" text-anchor="middle">${q}</text>
            <line x1="${xPin}" y1="${chipH}" x2="${xPin}" y2="${chipH + 20}" stroke="${getColor(wireColor)}" stroke-width="2" />
            ${polyWire([[xPin, chipH + 20], [xPin, 380]], wireColor, true)}
            ${isResetBit ? `
              ${polyWire([[xPin, 205 + (pinIndex*5)], [-30 - (pinIndex*5), 205 + (pinIndex*5)], [-30 - (pinIndex*5), targetBusY - chipY]], 'high', true)}
              <circle cx="${-30 - (pinIndex*5)}" cy="${targetBusY - chipY}" r="4" fill="#ef4444" />
            ` : ''}
          `;
        }).join('')}

        ${logic.outBits[i].includes(true) ? polyWire([[-45, targetBusY - chipY], [250 - xPos, targetBusY - chipY]], 'high', true) : ''}

        <g transform="translate(10, 380)">
          <rect width="130" height="70" fill="#0b1221" stroke="${decoColor}" stroke-width="1.5" rx="4" />
          <text x="65" y="35" fill="white" text-anchor="middle" font-size="12" font-weight="bold">${state.decos[i]}</text>
          
          <text x="30" y="15" fill="white" font-size="10" text-anchor="middle">D</text>
          <text x="60" y="15" fill="white" font-size="10" text-anchor="middle">C</text>
          <text x="90" y="15" fill="white" font-size="10" text-anchor="middle">B</text>
          <text x="120" y="15" fill="white" font-size="10" text-anchor="middle">A</text>
          
          <text x="125" y="25" fill="white" font-size="9" text-anchor="end">LT</text>
          ${polyWire([[130, 22], [145, 22]], 'high', false)}
          <circle cx="148" cy="22" r="3" fill="#0b1221" stroke="#ef4444" stroke-width="1.5" />
          <text x="125" y="55" fill="white" font-size="9" text-anchor="end">RBI</text>
          ${polyWire([[130, 52], [145, 52]], 'high', false)}
          <circle cx="148" cy="52" r="3" fill="#0b1221" stroke="#ef4444" stroke-width="1.5" />
          
          ${polyWire([[151, 22], [165, 22], [165, 52], [151, 52]], 'high')} 
          ${drawVcc(165, 12)}
          
          <text x="65" y="65" fill="#facc15" text-anchor="middle" font-size="8" letter-spacing="1">a b c d e f g</text>
          ${[0, 1, 2, 3, 4, 5, 6].map(cIndex => `
            ${state.decos[i] === '7447' ? `<circle cx="${26 + cIndex*13}" cy="73" r="3" fill="#0b1221" stroke="#ef4444" stroke-width="1.5" />` : ''}
            <line x1="${26 + cIndex*13}" y1="${state.decos[i] === '7447' ? 76 : 70}" x2="${26 + cIndex*13}" y2="120" stroke="#64748b" stroke-width="1.5" />
          `).join('')}

          ${drawDisplay(15, 120, state.digits[i], state.decos[i] === '7448' ? 'DCC' : 'DAC', decoColor, decoColor)}
        </g>
      </g>
    `;
  }).join('');

  return `
    <main id="zoom-wrapper" class="flex-1 relative bg-[#060913] overflow-hidden cursor-grab active:cursor-grabbing">
      <svg width="100%" height="100%" class="absolute top-0 left-0 pointer-events-none">
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0f172a" stroke-width="1"/>
        </pattern>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <div id="circuit-svg" class="absolute transform-gpu" style="transform: translate(${currentPanX}px, ${currentPanY}px) scale(${currentScale}); transform-origin: 0 0;">
        <svg width="2400" height="1100" class="overflow-visible">
          
          <text x="60" y="40" fill="#facc15" font-size="14" font-weight="bold">PUNTO 1: 0 ➔ ${logic.limitStr}</text>
          <text x="60" y="55" fill="#94a3b8" font-size="10" font-style="italic">Corte Asíncrono al detectar el ${logic.targetStr}</text>
          
          ${polyWire([[40, busMR_Y], [2100, busMR_Y]], 'high')}
          <text x="50" y="${busMR_Y - 10}" fill="#ef4444" font-size="12" font-weight="bold">Bus Master Reset Global</text>
          
          ${polyWire([[220, targetBusY], [startX + 3*spacingX + 100, targetBusY]], 'high')}
          
          <g transform="translate(10, 480)">
            <rect x="20" y="0" width="190" height="110" fill="#0b1221" stroke="#facc15" stroke-width="1" stroke-dasharray="3" rx="4" />
            <text x="115" y="15" fill="#facc15" font-size="10" text-anchor="middle" font-weight="bold">LÓGICA DE CORTE</text>
            
            ${drawGate('AND', 100, 55, 180, 1.5)}
            
            ${polyWire([[115, 47.5], [180, 47.5], [180, 90]], 'high', true)}
            ${polyWire([[115, 55], [195, 55], [195, 90]], 'high', true)}
            ${polyWire([[115, 62.5], [210, 62.5], [210, 90]], 'high', true)}
            
            ${polyWire([[77.5, 55], [40, 55], [40, busMR_Y - 480]], 'high', true)}
          </g>

          <text x="${startX + 3 * spacingX + 220}" y="${chipY + 40}" fill="#38bdf8" font-size="14" font-weight="bold">555</text>
          ${polyWire([[startX + 3 * spacingX + 200, chipY + 50], [startX + 3 * spacingX + 180, chipY + 50]], 'clock', true)}
          
          ${chipsSVG}
        </svg>
      </div>
    </main>
  `;
}

// =======================================================
// --- PUNTO 2 (74190 SÍNCRONO UP - CON DE MORGAN) ---
// =======================================================
function generatePunto2SVG() {
  const logic = getLogic2();
  const titleColor = '#facc15';
  const startX = 350, spacingX = 400, chipW = 160, chipH = 130;
  const busPL_Y = 150, chipY = 280, clockY = 220;

  let activeTaps = []; 

  const chipsSVG = state.labels.map((label, i) => {
    const xPos = startX + (i * spacingX);
    const decoColor = state.decos2[i] === '7448' ? "#10b981" : "#ef4444";

    // PINES D3 a D0
    let topPins = '';
    [3, 2, 1, 0].forEach((bitLabel, pinIdx) => {
      const bitValueIndex = 3 - bitLabel; 
      const pinX = 30 + (pinIdx * 30);
      const isHigh = logic.inicioBits[i][bitValueIndex];
      topPins += `
        ${drawMiniPin(pinX, -10, isHigh)} 
        ${polyWire([[pinX, -10], [pinX, 0]], isHigh ? 'high' : 'low')} 
        <text x="${pinX}" y="15" fill="white" font-size="9" text-anchor="middle">D${bitLabel}</text>
      `;
    });

    topPins += `${polyWire([[150, busPL_Y - chipY], [150, 0]], 'low', true)} <text x="145" y="15" fill="white" font-size="9" text-anchor="middle">PL</text>`;

    // PIN RC (IZQUIERDA)
    let leftPins = `<text x="10" y="44" fill="white" font-size="9" text-anchor="start">RC</text>`;
    if (i > 0) {
      leftPins += polyWire([[0, 40], [-spacingX + chipW, 40]], 'clock', true);
    }

    // PINES LATERALES (DERECHA: CP, CE, U/D)
    let sidePins = `
      <text x="${chipW - 10}" y="44" fill="white" font-size="9" text-anchor="end">CP</text>
      <polygon points="${chipW},35 ${chipW+5},40 ${chipW},45" fill="none" stroke="${titleColor}" stroke-width="1.5" />
      
      <text x="${chipW - 10}" y="74" fill="white" font-size="9" text-anchor="end">CE</text>
      ${polyWire([[chipW, 70], [chipW + 20, 70], [chipW + 20, 85]], 'low')}
      ${drawGround(chipW + 20, 85)}
      
      <text x="${chipW - 10}" y="104" fill="white" font-size="9" text-anchor="end">U/D</text>
      ${polyWire([[chipW, 100], [chipW + 20, 100], [chipW + 20, 115]], 'low')}
      ${drawGround(chipW + 20, 115)}
    `;

    // 555
    if (i === 3) {
      sidePins += `
        ${polyWire([[chipW, 40], [chipW + 40, 40]], 'clock', false)}
        <circle cx="${chipW + 40}" cy="40" r="3" fill="#f97316" />
        <text x="${chipW + 50}" y="44" fill="#facc15" font-size="14" font-weight="bold">555</text>
      `;
    }

    // PINES INFERIORES Y TAPS
    let bottomPins = '';
    ['Q3', 'Q2', 'Q1', 'Q0'].forEach((q, pinIndex) => {
      const xPin = 30 + (pinIndex * 30);
      const isTargetBit = logic.targetBits[i][pinIndex];
      // ¡AQUÍ ESTÁ LA EXPANSIÓN VERTICAL PARA EL PUNTO 2! (Baja hasta 380)
      bottomPins += `
        <text x="${xPin}" y="${chipH - 5}" fill="white" font-size="9" text-anchor="middle">${q}</text> 
        ${polyWire([[xPin, chipH], [xPin, 380]], 'low')}
      `;
      if (isTargetBit) {
        // Taps para De Morgan quedan flotando en el medio (relativo Y=150 -> Global 430)
        activeTaps.push({ x: xPos + xPin, y: chipY + 150 + (pinIndex * 5) });
        bottomPins += `<circle cx="${xPin}" cy="${150 + (pinIndex * 5)}" r="3" fill="#3b82f6" />`;
      }
    });

    return `
      <g transform="translate(${xPos}, ${chipY})">
        <rect width="${chipW}" height="${chipH}" fill="#0b1221" stroke="${titleColor}" stroke-width="2" rx="6" />
        <text x="${chipW/2}" y="${chipH/2 + 5}" fill="${titleColor}" text-anchor="middle" font-size="28" font-weight="bold">74190</text>
        <text x="${chipW/2}" y="${chipH/2 + 25}" fill="#ef4444" text-anchor="middle" font-size="10" font-weight="bold">UP MODE</text>
        <text x="${chipW/2}" y="-35" fill="#64748b" text-anchor="middle" font-size="9" font-style="italic">Carga: ${state.inicio2[i]}</text>
        
        ${topPins} ${leftPins} ${sidePins} ${bottomPins}

        <g transform="translate(10, 380)">
          <rect width="130" height="70" fill="#0b1221" stroke="${decoColor}" stroke-width="1.5" rx="4" />
          <text x="65" y="35" fill="white" text-anchor="middle" font-size="12" font-weight="bold">${state.decos2[i]}</text>
          <text x="30" y="15" fill="white" font-size="9" text-anchor="middle">D</text><text x="60" y="15" fill="white" font-size="9" text-anchor="middle">C</text><text x="90" y="15" fill="white" font-size="9" text-anchor="middle">B</text><text x="120" y="15" fill="white" font-size="9" text-anchor="middle">A</text>
          <text x="125" y="25" fill="white" font-size="9" text-anchor="end">LT</text>${polyWire([[130, 22], [145, 22]], 'high')}
          <text x="125" y="55" fill="white" font-size="9" text-anchor="end">RBI</text>${polyWire([[130, 52], [145, 52]], 'high')}
          ${polyWire([[151, 22], [165, 22], [165, 52], [151, 52]], 'high')} ${drawVcc(165, 12)}
          <text x="65" y="65" fill="#facc15" text-anchor="middle" font-size="8" letter-spacing="1">a b c d e f g</text>
          ${[0, 1, 2, 3, 4, 5, 6].map(cIndex => `${state.decos2[i] === '7447' ? `<circle cx="${26 + cIndex*13}" cy="73" r="3" fill="#0b1221" stroke="#ef4444" stroke-width="1.5" />` : ''}<line x1="${26 + cIndex*13}" y1="${state.decos2[i] === '7447' ? 76 : 70}" x2="${26 + cIndex*13}" y2="120" stroke="#64748b" stroke-width="1.5" />`).join('')}
          ${drawDisplay(15, 120, state.limit2[i], state.decos2[i] === '7448' ? 'DCC' : 'DAC', decoColor, decoColor)}
        </g>
      </g>
    `;
  }).join('');

  // ================= CASCADA DE MORGAN CORREGIDA (ESCALA 0.7 Y ESPACIO PERFECTO) =================
  let deMorganLogicHTML = '';
  if (activeTaps.length > 0) {
    activeTaps.sort((a, b) => b.x - a.x);
    let currentY = 480; // Sube al espacio vacío entre los chips y los decodificadores
    
    // Primer Tap
    deMorganLogicHTML += polyWire([[activeTaps[0].x, activeTaps[0].y], [activeTaps[0].x, currentY], [activeTaps[0].x - 8, currentY]], 'low');
    
    let not0X = activeTaps[0].x - 15;
    deMorganLogicHTML += drawGate('NOT', not0X, currentY, 180, 0.7, '#3b82f6');
    let lastOutX = not0X - 12; 
    let lastOutY = currentY;

    // Taps sucesivos sumando en OR
    for (let i = 1; i < activeTaps.length; i++) {
      let tap = activeTaps[i];
      let nextY = lastOutY + 35; // Espaciado vertical suave
      
      let orX = tap.x - 35;
      if (orX > lastOutX - 30) orX = lastOutX - 30; 

      // Cable al input superior de la OR
      deMorganLogicHTML += polyWire([[lastOutX, lastOutY], [orX + 10, lastOutY], [orX + 10, nextY - 7]], 'low');
      
      // Cable desde el TAP hacia la NOT
      deMorganLogicHTML += polyWire([[tap.x, tap.y], [tap.x, nextY + 7], [tap.x - 8, nextY + 7]], 'low');
      
      let notX = tap.x - 15;
      deMorganLogicHTML += drawGate('NOT', notX, nextY + 7, 180, 0.7, '#3b82f6');
      
      // Cable desde la NOT hacia el input inferior de la OR
      deMorganLogicHTML += polyWire([[notX - 12, nextY + 7], [orX + 10, nextY + 7]], 'low');

      deMorganLogicHTML += drawGate('OR', orX, nextY, 180, 0.7, '#facc15'); 
      
      lastOutX = orX - 18; 
      lastOutY = nextY;
    }
    
    // Cable final de De Morgan hacia el bus azul de carga (PL)
    deMorganLogicHTML += polyWire([[lastOutX, lastOutY], [40, lastOutY], [40, busPL_Y], [150, busPL_Y]], 'low', true);
  }

  return `
    <main id="zoom-wrapper" class="flex-1 relative bg-[#060913] overflow-hidden cursor-grab active:cursor-grabbing">
      <svg width="100%" height="100%" class="absolute top-0 left-0 pointer-events-none opacity-40"><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0f172a" stroke-width="1"/></pattern><rect width="100%" height="100%" fill="url(#grid)" /></svg>
      <div id="circuit-svg" class="absolute transform-gpu" style="transform: translate(${currentPanX}px, ${currentPanY}px) scale(${currentScale}); transform-origin: 0 0;">
        <svg width="2500" height="1200" class="overflow-visible">
          
          <text x="60" y="40" fill="${titleColor}" font-size="14" font-weight="bold">PUNTO 2: ${logic.inicioStr} ➔ ${logic.limitStr} (UP)</text>
          <text x="60" y="55" fill="#94a3b8" font-size="10" font-style="italic">Carga paralela activa en bajo al detectar el ${logic.targetStr}</text>

          ${polyWire([[150, busPL_Y], [2100, busPL_Y]], 'low')}
          <text x="160" y="${busPL_Y - 10}" fill="#3b82f6" font-size="12" font-weight="bold">Bus PL Activo en Bajo (Inyecta "0" lógico al detectar el ${logic.targetStr})</text>

          ${deMorganLogicHTML}

          ${chipsSVG}
        </svg>
      </div>
    </main>
  `;
}


// =======================================================
// --- PUNTO 3 (74190 SÍNCRONO DOWN - CON NAND GIGANTE) ---
// =======================================================
function generatePunto3SVG() {
  const logic = getLogic3();
  const titleColor = '#10b981';
  const startX = 350, spacingX = 400, chipW = 160, chipH = 130;
  const busPL_Y = 150, targetBusY = 570, chipY = 280;

  const chipsSVG = state.labels.map((label, i) => {
    const xPos = startX + (i * spacingX);
    const decoColor = "#3b82f6"; // Decodificadores azules
    const digitColor = state.decos3[i] === '7448' ? "#10b981" : "#ef4444"; 

    // PINES D3 a D0
    let topPins = '';
    [3, 2, 1, 0].forEach((bitLabel, pinIdx) => {
      const bitValueIndex = 3 - bitLabel; 
      const pinX = 30 + (pinIdx * 30);
      const isHigh = logic.inicioBits[i][bitValueIndex];
      topPins += `${drawMiniPin(pinX, -10, isHigh)} ${polyWire([[pinX, -10], [pinX, 0]], isHigh ? 'high' : 'low')} <text x="${pinX}" y="15" fill="white" font-size="9" text-anchor="middle">D${bitLabel}</text>`;
    });

    topPins += `${polyWire([[150, busPL_Y - chipY], [150, 0]], 'low', true)} <text x="145" y="15" fill="white" font-size="9" text-anchor="middle">PL</text>`;

    // PIN RC (IZQUIERDA)
    let leftPins = `<text x="10" y="44" fill="white" font-size="9" text-anchor="start">RC</text>`;
    if (i > 0) {
      leftPins += polyWire([[0, 40], [-spacingX + chipW, 40]], 'clock', true);
    }

    // PINES LATERALES (DERECHA) -> U/D A +VCC PARA CONTAR ABAJO
    let sidePins = `
      <text x="${chipW - 10}" y="44" fill="white" font-size="9" text-anchor="end">CP</text>
      <polygon points="${chipW},35 ${chipW+5},40 ${chipW},45" fill="none" stroke="${titleColor}" stroke-width="1.5" />
      
      <text x="${chipW - 10}" y="74" fill="white" font-size="9" text-anchor="end">CE</text>
      ${polyWire([[chipW, 70], [chipW + 20, 70], [chipW + 20, 85]], 'low')}
      ${drawGround(chipW + 20, 85)}
      
      <text x="${chipW - 10}" y="104" fill="white" font-size="9" text-anchor="end">U/D</text>
      ${polyWire([[chipW, 100], [chipW + 20, 100], [chipW + 20, 95]], 'high')}
      ${drawVcc(chipW + 20, 95)}
    `;

    // 555
    if (i === 3) {
      sidePins += `
        ${polyWire([[chipW, 40], [chipW + 40, 40]], 'clock', false)}
        <circle cx="${chipW + 40}" cy="40" r="3" fill="#f97316" />
        <text x="${chipW + 50}" y="44" fill="#facc15" font-size="14" font-weight="bold">555</text>
      `;
    }

    // PINES INFERIORES Y BUS TARGET
    let bottomPins = '';
    ['Q3', 'Q2', 'Q1', 'Q0'].forEach((q, pinIndex) => {
      const xPin = 30 + (pinIndex * 30);
      const isTargetBit = logic.targetBits[i][pinIndex];
      // ¡AQUÍ ESTÁ LA EXPANSIÓN VERTICAL PARA EL PUNTO 3! (Baja hasta 380)
      bottomPins += `<text x="${xPin}" y="${chipH - 5}" fill="white" font-size="9" text-anchor="middle">${q}</text> ${polyWire([[xPin, chipH], [xPin, 380]], 'low')}`;
      if (isTargetBit) {
        bottomPins += `
          ${polyWire([[xPin, 180 + (pinIndex*5)], [-30 - (pinIndex*5), 180 + (pinIndex*5)], [-30 - (pinIndex*5), targetBusY - chipY]], 'high', true)}
          <circle cx="${-30 - (pinIndex*5)}" cy="${targetBusY - chipY}" r="4" fill="#ef4444" />
        `;
      }
    });

    return `
      <g transform="translate(${xPos}, ${chipY})">
        <rect width="${chipW}" height="${chipH}" fill="#0b1221" stroke="${titleColor}" stroke-width="2" rx="6" />
        <text x="${chipW/2}" y="${chipH/2 + 5}" fill="${titleColor}" text-anchor="middle" font-size="28" font-weight="bold">74190</text>
        <text x="${chipW/2}" y="${chipH/2 + 25}" fill="${titleColor}" text-anchor="middle" font-size="10" font-weight="bold">DOWN MODE</text>
        <text x="${chipW/2}" y="-35" fill="#64748b" text-anchor="middle" font-size="9" font-style="italic">Carga: ${state.inicio3[i]}</text>
        
        ${topPins} ${leftPins} ${sidePins} ${bottomPins}
        
        ${logic.targetBits[i].includes(true) ? polyWire([[-45, targetBusY - chipY], [250 - xPos, targetBusY - chipY]], 'high', true) : ''}

        <g transform="translate(10, 380)">
          <rect width="130" height="70" fill="#0b1221" stroke="${decoColor}" stroke-width="1.5" rx="4" />
          <text x="65" y="35" fill="white" text-anchor="middle" font-size="12" font-weight="bold">${state.decos3[i]}</text>
          <text x="30" y="15" fill="white" font-size="9" text-anchor="middle">D</text><text x="60" y="15" fill="white" font-size="9" text-anchor="middle">C</text><text x="90" y="15" fill="white" font-size="9" text-anchor="middle">B</text><text x="120" y="15" fill="white" font-size="9" text-anchor="middle">A</text>
          <text x="125" y="25" fill="white" font-size="9" text-anchor="end">LT</text>${polyWire([[130, 22], [145, 22]], 'high')}
          <text x="125" y="55" fill="white" font-size="9" text-anchor="end">RBI</text>${polyWire([[130, 52], [145, 52]], 'high')}
          ${polyWire([[151, 22], [165, 22], [165, 52], [151, 52]], 'high')} ${drawVcc(165, 12)}
          <text x="65" y="65" fill="#facc15" text-anchor="middle" font-size="8" letter-spacing="1">a b c d e f g</text>
          ${[0, 1, 2, 3, 4, 5, 6].map(cIndex => `
            ${state.decos3[i] === '7447' ? `<circle cx="${26 + cIndex*13}" cy="73" r="3" fill="#0b1221" stroke="#ef4444" stroke-width="1.5" />` : ''}
            <line x1="${26 + cIndex*13}" y1="${state.decos3[i] === '7447' ? 76 : 70}" x2="${26 + cIndex*13}" y2="120" stroke="#64748b" stroke-width="1.5" />
          `).join('')}
          ${drawDisplay(15, 120, state.limit3[i], state.decos3[i] === '7448' ? 'DCC' : 'DAC', decoColor, digitColor)}
        </g>
      </g>
    `;
  }).join('');

  return `
    <main id="zoom-wrapper" class="flex-1 relative bg-[#060913] overflow-hidden cursor-grab active:cursor-grabbing">
      <svg width="100%" height="100%" class="absolute top-0 left-0 pointer-events-none opacity-40"><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0f172a" stroke-width="1"/></pattern><rect width="100%" height="100%" fill="url(#grid)" /></svg>
      <div id="circuit-svg" class="absolute transform-gpu" style="transform: translate(${currentPanX}px, ${currentPanY}px) scale(${currentScale}); transform-origin: 0 0;">
        <svg width="2500" height="1200" class="overflow-visible">
          
          <text x="60" y="40" fill="${titleColor}" font-size="14" font-weight="bold">PUNTO 3: ${logic.inicioStr} ➔ ${logic.limitStr} (DOWN)</text>
          <text x="60" y="55" fill="#94a3b8" font-size="10" font-style="italic">Carga paralela activa en bajo al detectar el ${logic.targetStr}</text>

          ${polyWire([[150, busPL_Y], [2100, busPL_Y]], 'low')}
          <text x="160" y="${busPL_Y - 10}" fill="#3b82f6" font-size="12" font-weight="bold">Bus PL Activo en Bajo</text>

          ${polyWire([[220, targetBusY], [startX + 3*spacingX + 100, targetBusY]], 'high')}

          <g transform="translate(0, 0)">
            <rect x="40" y="490" width="180" height="100" fill="#0b1221" stroke="${titleColor}" stroke-width="1" stroke-dasharray="3" rx="4" />
            <text x="130" y="505" fill="${titleColor}" font-size="10" font-weight="bold" text-anchor="middle">NAND INVERTIDA (TARGET)</text>
            
            ${drawGate('NAND', 170, 550, 180, 1.5, '#3b82f6')}
            
            ${polyWire([[220, targetBusY], [220, 540], [170, 540]], 'high', true)}
            ${polyWire([[220, targetBusY], [220, 560], [170, 560]], 'high', true)}
            
            ${polyWire([[115, 550], [80, 550], [80, busPL_Y], [150, busPL_Y]], 'low', true)}
          </g>

          ${chipsSVG}
        </svg>
      </div>
    </main>
  `;
}

// --- 4. MOTOR DE NAVEGACIÓN (PAN & ZOOM) ---
function initPanZoom() {
  const wrapper = document.getElementById('zoom-wrapper');
  const circuit = document.getElementById('circuit-svg');
  if (!wrapper || !circuit) return;

  let isPanning = false; let startX = 0, startY = 0;
  function setTransform() { circuit.style.transform = `translate(${currentPanX}px, ${currentPanY}px) scale(${currentScale})`; }

  wrapper.addEventListener('mousedown', (e) => { isPanning = true; startX = e.clientX - currentPanX; startY = e.clientY - currentPanY; });
  window.addEventListener('mouseup', () => { isPanning = false; });
  window.addEventListener('mousemove', (e) => { if (!isPanning) return; currentPanX = e.clientX - startX; currentPanY = e.clientY - startY; setTransform(); });

  wrapper.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = Math.exp((e.deltaY < 0 ? 1 : -1) * 0.1);
    const rect = wrapper.getBoundingClientRect();
    const mouseX = e.clientX - rect.left; const mouseY = e.clientY - rect.top;
    currentPanX = mouseX - (mouseX - currentPanX) * zoomFactor;
    currentPanY = mouseY - (mouseY - currentPanY) * zoomFactor;
    currentScale = Math.min(Math.max(0.3, currentScale *= zoomFactor), 3);
    setTransform();
  }, { passive: false });
}

document.addEventListener('DOMContentLoaded', renderApp);