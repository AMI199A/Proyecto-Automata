async function evaluarCadena() {
  const cadena = document.getElementById("cadena").value.trim();
  const resultado = document.getElementById("resultado");
  const di = document.getElementById("di");
  const pilaDiv = document.getElementById("pilaAnimada");

  const estados = ["q0","q1","q2","q3","q4"];
  const transiciones = ["t0","t1","t2","t3","b0","b1","b2","b3"]; // solo para limpiar estilos
  estados.forEach(function(e){ var el=document.getElementById(e); if(el){ el.classList.remove("activo"); }});
  transiciones.forEach(function(t){ var tr=document.getElementById(t); if(tr){ tr.classList.remove("activa"); }});

  resultado.textContent = "";
  di.textContent = "";
  if (pilaDiv) pilaDiv.innerHTML = "";

  if (cadena === "") {
    resultado.textContent = "⚠️ Ingrese una cadena.";
    resultado.style.color = "orange";
    return;
  }

  // Validar alfabeto
  if (/[^xyz]/.test(cadena)) {
    resultado.textContent = "❌ Símbolos inválidos. Use solo {x, y, z}.";
    resultado.style.color = "red";
    return;
  }

  let estado = "q0";
  let i = 0;
  let pasos = `Descripción instantánea\n-------------------------\nInicio: (q0, ${cadena}, Z)\n`;
  let pila = ["Z"];
  let yParTemp = 0;   // para agrupar pares en y^{2n}
  let zCount = 0;     // contar z en q2
  let yTripleTemp = 0;// para agrupar triples en y^{3n}

  async function activar(e,t){
    estados.forEach(function(id){ var el=document.getElementById(id); if(el){ el.classList.remove("activo"); }});
    transiciones.forEach(function(id){ var tr=document.getElementById(id); if(tr){ tr.classList.remove("activa"); }});
    var nodo = document.getElementById(e); if(nodo){ nodo.classList.add("activo"); }
    if (t){ var tr2 = document.getElementById(t); if(tr2){ tr2.classList.add("activa"); }}
    actualizarPila();
    await new Promise(r=>setTimeout(r, 450));
  }

  function actualizarPila(){
    if (!pilaDiv) return;
    pilaDiv.innerHTML = "";
    pila.slice().reverse().forEach(s => {
      const el = document.createElement("div");
      el.className = "pila-elemento";
      el.textContent = s;
      pilaDiv.appendChild(el);
    });
  }

  await activar("q0","b0");

  // Fase q0: consumir x*
  while (i < cadena.length && cadena[i] === "x") {
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")}) ⊢ `;
    i++;
    await activar("q0","b0");
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")})\n`;
  }

  // Transición a q1 cuando aparece el primer 'y'
  if (i < cadena.length && cadena[i] === "y") {
    // intentaremos leer pares de 'y' en q1
    estado = "q1"; await activar("q1","t0");
  } else {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ Cadena no aceptada";
    resultado.style.color = "red";
    return;
  }

  // Fase q1: y^{2n}, n>=1 (al menos 2 y's y par)
  // q1: consumir y en pares; por cada par hacer Push(A). Exige al menos 1 par
  let paresY = 0;
  while (i < cadena.length && cadena[i] === "y") {
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")}) ⊢ `;
    yParTemp++; i++;
    if (yParTemp === 2) {
      pila.push("A");
      paresY++;
      yParTemp = 0;
      await activar("q1","b1");
    } else {
      await activar("q1","b1");
    }
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")})\n`;
  }
  if (paresY < 1 || yParTemp !== 0) {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ y^{2n} inválido (se requieren pares completos y ≥ 2)";
    resultado.style.color = "red";
    return;
  }

  // Deben venir z's ahora
  if (i < cadena.length && cadena[i] === "z") {
    estado = "q2"; await activar("q2","t1");
  } else {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ Falta bloque de z";
    resultado.style.color = "red";
    return;
  }

  // Fase q2: z^{2m+2}, m>=2 → total par y ≥ 6
  while (i < cadena.length && cadena[i] === "z") {
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")}) ⊢ `;
    zCount++; i++;
    await activar("q2","b2");
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")})\n`;
  }
  if (!(zCount >= 6 && zCount % 2 === 0)) {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ z^{2m+2} inválido (par y ≥ 6)";
    resultado.style.color = "red";
    return;
  }

  // Deben venir y's finales ahora
  if (i < cadena.length && cadena[i] === "y") {
    estado = "q3"; await activar("q3","t2");
  } else {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ Falta bloque final de y";
    resultado.style.color = "red";
    return;
  }

  // Fase q3: y^{3n}, n>=1 → múltiplo de 3 y ≥ 3
  let triplesY = 0;
  while (i < cadena.length && cadena[i] === "y") {
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")}) ⊢ `;
    yTripleTemp++; i++;
    if (yTripleTemp === 3) {
      if (pila[pila.length-1] !== "A") {
        di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
        resultado.textContent = "❌ Desbalance entre y^{2n} y y^{3n}";
        resultado.style.color = "red";
        return;
      }
      pila.pop();
      triplesY++;
      yTripleTemp = 0;
      await activar("q3","b3");
    } else {
      await activar("q3","b3");
    }
    pasos += `(${estado}, ${cadena.slice(i)}, ${pila.join("")})\n`;
  }
  if (triplesY < 1 || yTripleTemp !== 0) {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ y^{3n} inválido (múltiplo de 3 y ≥ 3)";
    resultado.style.color = "red";
    return;
  }

  // No deben quedar símbolos
  if (i !== cadena.length) {
    di.textContent = pasos + `Fin: (${estado}, ${cadena.slice(i)}, ${pila.join("")})`;
    resultado.textContent = "❌ Orden/estructura inválida";
    resultado.style.color = "red";
    return;
  }

  // aceptar solo si la pila queda con Z (todas las A se desapilaron)
  if (pila.length === 1 && pila[0] === "Z") {
    estado = "q4"; await activar("q4","t3");
    di.textContent = pasos + `Fin: (${estado}, λ, Z)`;
    resultado.textContent = "✅ Cadena aceptada";
    resultado.style.color = "green";
  } else {
    di.textContent = pasos + `Fin: (${estado}, λ, ${pila.join("")})`;
    resultado.textContent = "❌ Cadena no aceptada";
    resultado.style.color = "red";
  }
}

// === Crear conexiones entre nodos del circuito ===
function crearConexionesCircuito() {
  const container = document.querySelector('.circuit-container');
  if (!container) return;

  // Limpiar conexiones existentes
  const conexionesExistentes = container.querySelectorAll('.circuit-connection');
  conexionesExistentes.forEach(conn => conn.remove());

  // Obtener posiciones de los nodos
  function obtenerPosicionNodo(selector) {
    const nodo = container.querySelector(selector);
    if (!nodo) return null;
    const rect = nodo.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top + rect.height / 2 - containerRect.top
    };
  }

  // Definir conexiones entre nodos (crear un patrón de circuito)
  const conexiones = [
    ['.node1', '.node2'], ['.node2', '.node3'], ['.node3', '.node4'],
    ['.node5', '.node6'], ['.node6', '.node7'], ['.node7', '.node8'],
    ['.node9', '.node10'], ['.node10', '.node11'], ['.node11', '.node12'],
    ['.node1', '.node5'], ['.node5', '.node9'],
    ['.node2', '.node6'], ['.node6', '.node10'],
    ['.node3', '.node7'], ['.node7', '.node11'],
    ['.node4', '.node8'], ['.node8', '.node12']
  ];

  // Crear líneas de conexión
  conexiones.forEach(([nodo1, nodo2], index) => {
    const pos1 = obtenerPosicionNodo(nodo1);
    const pos2 = obtenerPosicionNodo(nodo2);
    
    if (pos1 && pos2) {
      const dx = pos2.x - pos1.x;
      const dy = pos2.y - pos1.y;
      const distancia = Math.sqrt(dx * dx + dy * dy);
      const angulo = Math.atan2(dy, dx) * 180 / Math.PI;

      const linea = document.createElement('div');
      linea.className = 'circuit-connection';
      linea.style.width = distancia + 'px';
      linea.style.left = pos1.x + 'px';
      linea.style.top = pos1.y + 'px';
      linea.style.transform = `rotate(${angulo}deg)`;
      linea.style.animationDelay = (index * 0.2) + 's';
      
      container.appendChild(linea);
    }
  });
}

// Crear conexiones cuando la página carga
document.addEventListener('DOMContentLoaded', () => {
  // Esperar un poco para que los nodos se posicionen
  setTimeout(() => {
    crearConexionesCircuito();
  }, 100);
  
  // Recrear conexiones cuando la ventana cambia de tamaño
  window.addEventListener('resize', () => {
    setTimeout(() => {
      crearConexionesCircuito();
    }, 100);
  });
});
