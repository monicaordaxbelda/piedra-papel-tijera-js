// Opciones disponibles e iconos asociados
const OPCIONES = ['piedra', 'papel', 'tijera'];
// Opciones disponibles e iconos asociados
const OPCIONES = ['piedra', 'papel', 'tijera'];
const ICONOS = {
    piedra: '🪨',
    papel: '📄',
    tijera: '✂️'
};
const STORAGE_KEY = 'historial_ppt';
const STORAGE_KEY = 'historial_ppt';
// Variables de estado de la partida
let estado = {
    activa: false,
    modo: 'pvc',           // 'pvc' (Usuario vs Máquina) o 'cvc' (Máquina vs Máquina)
    totalRondas: 3,
    victoriasNecesarias: 2,
    puntosJ1: 0,
    puntosJ2: 0,
    intervaloBot: null
};
// Cargamos el histórico guardado en localStorage (o un array vacío si no existe)
let historialPartidas = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
// Referencias al DOM
const selectModo = document.getElementById('modoJuego');
const selectMejorDe = document.getElementById('mejorDe');
const btnIniciar = document.getElementById('btnIniciar');
const nombreJ1El = document.getElementById('nombreJ1');
const nombreJ2El = document.getElementById('nombreJ2');
const puntosJ1El = document.getElementById('puntosJ1');
const puntosJ2El = document.getElementById('puntosJ2');
const iconoJ1El = document.getElementById('iconoJ1');
const textoJ1El = document.getElementById('textoJ1');
const iconoJ2El = document.getElementById('iconoJ2');
const textoJ2El = document.getElementById('textoJ2');
const mensajeEl = document.getElementById('mensaje');
const controlesUsuario = document.getElementById('controlesUsuario');
const botonesJugada = document.querySelectorAll('.btn-jugada');
const listaHistorialEl = document.getElementById('listaHistorial');
const btnLimpiarHistorial = document.getElementById('btnLimpiarHistorial');
// Devuelve una jugada aleatoria ('piedra', 'papel' o 'tijera')
function obtenerJugadaAleatoria() {
    const indice = Math.floor(Math.random() * OPCIONES.length);
    return OPCIONES[indice];
}
// Evalúa quién gana la ronda: 'empate', 'j1' o 'j2'
function evaluarRonda(j1, j2) {
    if (j1 === j2) return 'empate';
    const ganaJ1 =
        (j1 === 'piedra' && j2 === 'tijera') ||
        (j1 === 'papel' && j2 === 'piedra') ||
        (j1 === 'tijera' && j2 === 'papel');

    return ganaJ1 ? 'j1' : 'j2';
}
// Inicia o reinicia una partida con la configuración elegida
function iniciarPartida() {
    if (estado.intervaloBot) {
        clearInterval(estado.intervaloBot);
        estado.intervaloBot = null;
    }
    const totalRondas = Number(selectMejorDe.value);
    estado.activa = true;
    estado.modo = selectModo.value;
    estado.totalRondas = totalRondas;
    estado.victoriasNecesarias = Math.ceil(totalRondas / 2);
    estado.puntosJ1 = 0;
    estado.puntosJ2 = 0;

    if (estado.modo === 'pvc') {
        nombreJ1El.textContent = 'Usuario';
        nombreJ2El.textContent = 'Máquina';
        controlesUsuario.classList.remove('oculto');
        habilitarBotonesUsuario(true);
        mensajeEl.textContent = `¡Tu turno! Gana el primero en llegar a ${estado.victoriasNecesarias} victorias.`;
    } else {
        nombreJ1El.textContent = 'Máquina 1';
        nombreJ2El.textContent = 'Máquina 2';
        controlesUsuario.classList.add('oculto');
        mensajeEl.textContent = `Simulando partida al mejor de ${totalRondas}...`;
        iniciarSimulacionBots();
    }
    puntosJ1El.textContent = '0';
    puntosJ2El.textContent = '0';
    iconoJ1El.textContent = '❔';
    iconoJ2El.textContent = '❔';
    textoJ1El.textContent = 'Listo';
    textoJ2El.textContent = 'Listo';
    mensajeEl.classList.remove('ganador');
}
// Ejecuta una ronda completa
function jugarRonda(jugadaJ1) {
    if (!estado.activa) return;
    const jugadaJ2 = obtenerJugadaAleatoria();
    iconoJ1El.textContent = ICONOS[jugadaJ1];
    textoJ1El.textContent = jugadaJ1.toUpperCase();
    iconoJ2El.textContent = ICONOS[jugadaJ2];
    textoJ2El.textContent = jugadaJ2.toUpperCase();
    const resultado = evaluarRonda(jugadaJ1, jugadaJ2);
    const nombre1 = nombreJ1El.textContent;
    const nombre2 = nombreJ2El.textContent;
    if (resultado === 'empate') {
        mensajeEl.textContent = `Empate en esta ronda (${jugadaJ1} vs ${jugadaJ2}).`;
    } else if (resultado === 'j1') {
        estado.puntosJ1++;
        puntosJ1El.textContent = estado.puntosJ1;
        mensajeEl.textContent = `Punto para ${nombre1} (${jugadaJ1} vence a ${jugadaJ2}).`;
    } else {
        estado.puntosJ2++;
        puntosJ2El.textContent = estado.puntosJ2;
        mensajeEl.textContent = `Punto para ${nombre2} (${jugadaJ2} vence a ${jugadaJ1}).`;
    }
    comprobarFinPartida();
}
// Verifica si alguno de los dos alcanzó las victorias necesarias
function comprobarFinPartida() {
    if (estado.puntosJ1 >= estado.victoriasNecesarias || estado.puntosJ2 >= estado.victoriasNecesarias) {
        estado.activa = false;
        if (estado.intervaloBot) {
            clearInterval(estado.intervaloBot);
            estado.intervaloBot = null;
        }
        habilitarBotonesUsuario(false);
        const ganador = estado.puntosJ1 > estado.puntosJ2
            ? nombreJ1El.textContent
            : nombreJ2El.textContent;
        mensajeEl.textContent = `🏆 ¡${ganador} gana la partida! (${estado.puntosJ1} - ${estado.puntosJ2})`;
        mensajeEl.classList.add('ganador');
        // Guardamos el resultado en el histórico
        registrarEnHistorial(ganador);
    }
}
// Añade la partida finalizada al histórico y la guarda en localStorage
function registrarEnHistorial(ganador) {
    const ahora = new Date();
    const hora = ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const textoModo = estado.modo === 'pvc' ? 'Usuario vs Máquina' : 'Máquina vs Máquina';
    const nuevaEntrada = {
        id: Date.now(),
        ganador: ganador,
        marcador: `${estado.puntosJ1} - ${estado.puntosJ2}`,
        modo: textoModo,
        formato: `Mejor de ${estado.totalRondas}`,
        hora: hora
    };
    // Insertamos al principio para que la partida más reciente salga arriba
    historialPartidas.unshift(nuevaEntrada);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historialPartidas));

    renderizarHistorial();
}
// Dibuja la lista de partidas en el DOM
function renderizarHistorial() {
    listaHistorialEl.innerHTML = '';

    if (historialPartidas.length === 0) {
        listaHistorialEl.innerHTML = '<li class="historial-vacio">Aún no hay partidas registradas.</li>';
        return;
    }
    historialPartidas.forEach((partida) => {
        const li = document.createElement('li');
        li.className = 'item-historial';
        li.innerHTML = `
            <div>
                <strong>🏆 Ganador: ${partida.ganador}</strong>
                <span class="detalle">${partida.modo} · ${partida.formato} · ${partida.hora}</span>
            </div>
            <span class="resultado-badge">${partida.marcador}</span>
        `;
        listaHistorialEl.appendChild(li);
    });
}
// Borra todo el historial almacenado
function limpiarHistorial() {
    historialPartidas = [];
    localStorage.removeItem(STORAGE_KEY);
    renderizarHistorial();
}
// Controla automáticamente las rondas en modo Máquina vs Máquina
function iniciarSimulacionBots() {
    estado.intervaloBot = setInterval(() => {
        if (!estado.activa) return;
        const jugadaBot1 = obtenerJugadaAleatoria();
        jugarRonda(jugadaBot1);
    }, 1200);
}
// Activa o desactiva los botones de Piedra, Papel y Tijera
function habilitarBotonesUsuario(habilitar) {
    botonesJugada.forEach(btn => {
        btn.disabled = !habilitar;
    });
}
// Eventos
btnIniciar.addEventListener('click', iniciarPartida);
btnLimpiarHistorial.addEventListener('click', limpiarHistorial);
botonesJugada.forEach(boton => {
    boton.addEventListener('click', () => {
        const eleccionUsuario = boton.dataset.jugada;
        jugarRonda(eleccionUsuario);
    });
});
// Pintamos el historial nada más cargar la página
renderizarHistorial();
