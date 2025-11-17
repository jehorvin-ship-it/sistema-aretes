// --- IMPORTANTE ---
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwzbCS-jOVFfX2kCZykBk9y9wQ__Sa0rxUYG0PLqtyt-vjcDHFKJHfWoDJzXF0MC20qiQ/exec";
// ------------------

/* --- SELECTORES DE NAVEGACIÓN --- */
const navRegistrar = document.getElementById('nav-registrar');
const navBuscar = document.getElementById('nav-buscar');
const navStats = document.getElementById('nav-stats');
const panelRegistrar = document.getElementById('panel-registrar');
const panelBuscar = document.getElementById('panel-buscar');
const panelStats = document.getElementById('panel-stats');

// --- Selectores de elementos del DOM (Formulario) ---
const form = document.getElementById('areteForm');
const habilitadoInput = document.getElementById('habilitado');
const cueInput = document.getElementById('cue');
const cantidadInput = document.getElementById('cantidad');
const rangoIInput = document.getElementById('rango_i');
const rangoFInput = document.getElementById('rango_f');
const pagarInput = document.getElementById('pagar');
const rangoInfo = document.getElementById('rango-i-info');
const submitButton = document.getElementById('submitButton');
const loadingMsg = document.getElementById('loadingMessage');
const errorMsg = document.getElementById('errorMessage');
const successMsg = document.getElementById('successMessage');

/* --- Selectores de Búsqueda --- */
const searchNameInput = document.getElementById('searchName');
const searchDateInput = document.getElementById('searchDate');
const searchHabilitadoFilter = document.getElementById('searchHabilitadoFilter');
const searchButton = document.getElementById('searchButton');
const resetSearchButton = document.getElementById('resetSearchButton');
const resultsContainer = document.getElementById('resultsContainer');

/* --- (NUEVO) Selectores de Resumen de Búsqueda --- */
const searchSummaryBox = document.getElementById('search-summary-box');
const summaryAretes = document.getElementById('summaryAretes');
const summaryDinero = document.getElementById('summaryDinero');
const summaryRangoI = document.getElementById('summaryRangoI');
const summaryRangoF = document.getElementById('summaryRangoF');

/* --- Selectores del Modal --- */
const modal = document.getElementById('searchModal');
const modalDataContainer = document.getElementById('modalDataContainer');
const closeModalButton = document.querySelector('.close-button');

/* --- Selectores de Estadísticas --- */
const statsDateFilter = document.getElementById('statsDateFilter');
const statsProducerFilter = document.getElementById('statsProducerFilter');
const statsHabilitadoFilter = document.getElementById('statsHabilitadoFilter');
const statsTotalAretes = document.getElementById('statsTotalAretes');
const statsTotalDinero = document.getElementById('statsTotalDinero');
const statsTopProducer = document.getElementById('statsTopProducer');
const statsTopHabilitado = document.getElementById('statsTopHabilitado');

/* --- Almacén de datos --- */
let allProducersData = []; // Aquí guardaremos todos los datos


// --- Función principal de cálculo ---
function calcularValores() {
    const cantidad = parseInt(cantidadInput.value) || 0;
    const rangoI = parseInt(rangoIInput.value) || 0;
    const cantidadAPagar = cantidad * 60;
    pagarInput.value = `C$ ${cantidadAPagar.toFixed(2)}`;
    if (cantidad > 0 && rangoI > 0) {
        const rangoF = (rangoI + cantidad) - 1;
        rangoFInput.value = rangoF;
    } else {
        rangoFInput.value = "";
    }
}

// --- Función de validación ---
function validarCampos() {
    errorMsg.classList.add('hidden');
    errorMsg.textContent = "";
    let esValido = true;
    let errores = [];
    if (document.getElementById('nombre').value.trim() === "") {
        errores.push("El Nombre de la Persona es obligatorio.");
        esValido = false;
    }
    if (habilitadoInput.value.length !== 4 || !/^\d+$/.test(habilitadoInput.value)) {
        errores.push("El N° de Habilitado debe tener exactamente 4 números.");
        esValido = false;
    }
    if (cueInput.value.length !== 10 || !/^\d+$/.test(cueInput.value)) {
        errores.push("El N° de CUE debe tener exactamente 10 números.");
        esValido = false;
    }
    const cantidad = parseInt(cantidadInput.value);
    if (cantidad < 1 || cantidad > 999) {
         errores.push("La cantidad de aretes debe ser un número entre 1 y 999.");
         esValido = false;
    }
    if (rangoIInput.value.length !== 8 || !/^\d+$/.test(rangoIInput.value)) {
         errores.push("El Rango Inicial debe ser un número de 8 dígitos.");
         esValido = false;
    }
    if (!esValido) {
        errorMsg.textContent = errores.join("\n");
        errorMsg.classList.remove('hidden');
    }
    return esValido;
}


// --- Cargar datos iniciales (el próximo Rango I) ---
async function cargarRangoInicial() {
    try {
        const response = await fetch(WEB_APP_URL); 
        if (!response.ok) throw new Error("Error al contactar el servidor.");
        const data = await response.json();

        if (data.status === "SUCCESS") {
            if (data.nextRange === "FIRST") {
                rangoIInput.readOnly = false;
                rangoIInput.value = "";
                rangoInfo.textContent = "Es el primer registro. Ingresa el Rango Inicial manually (8 dígitos).";
            } else {
                rangoIInput.readOnly = true;
                rangoIInput.value = data.nextRange;
                rangoInfo.textContent = "Rango inicial cargado automatically.";
                calcularValores();
            }
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        errorMsg.textContent = `Error crítico al cargar datos: ${error.message}`;
        errorMsg.classList.remove('hidden');
        rangoInfo.textContent = "Error al cargar.";
    }
}

// --- Manejador del envío del formulario ---
async function manejarEnvio(e) {
    e.preventDefault(); 
    if (!validarCampos()) return;

    loadingMsg.classList.remove('hidden');
    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";

    try {
        const formData = new FormData(form);
        formData.set('cue', `558${formData.get('cue')}`);
        formData.set('pagar', (parseInt(cantidadInput.value) * 60).toFixed(2));
        
        const response = await fetch(WEB_APP_URL, { method: "POST", body: formData });
        const result = await response.json();

        if (result.status === "SUCCESS") {
            successMsg.textContent = "¡Registro guardado con éxito!";
            successMsg.classList.remove('hidden');
            form.reset(); 
            await cargarRangoInicial(); 
            await loadAllProducers(); // Recargar todos los datos
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        errorMsg.textContent = `Error al guardar: ${error.message}`;
        errorMsg.classList.remove('hidden');
    } finally {
        loadingMsg.classList.add('hidden');
        submitButton.disabled = false;
        submitButton.textContent = "Guardar Registro";
    }
}

/*
=====================================================
--- CÓDIGO DE BÚSQUEDA Y ESTADÍSTICAS ---
=====================================================
*/

/**
 * Carga TODOS los datos de los productores desde Google Sheet.
 */
async function loadAllProducers() {
    const searchUrl = WEB_APP_URL + "?action=search";
    try {
        const response = await fetch(searchUrl);
        if (!response.ok) throw new Error("Respuesta de red no fue OK");
        const result = await response.json();
        
        if (result.status === "SUCCESS") {
            allProducersData = result.data;
            resultsContainer.innerHTML = `<p>Se cargaron ${allProducersData.length} registros. Listo para buscar.</p>`;
            
            // --- (NUEVO) Llenar filtros y calcular stats ---
            populateFilters(); 
            updateStatistics();
            // ---------------------------------------------

        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        resultsContainer.innerHTML = `<p class="error">Error al cargar datos de búsqueda: ${error.message}</p>`;
    }
}

/**
 * (NUEVO) Llena el <select> de productores con datos únicos
 */
function populateFilters() {
    // Nombres de Productores (índice 4)
    const producerNames = allProducersData.map(row => row[4]);
    const uniqueProducers = [...new Set(producerNames)].sort(); // Ordena alfabéticamente
    
    statsProducerFilter.innerHTML = '<option value="">Todos</option>'; // Reset
    uniqueProducers.forEach(name => {
        if (name) { // Evita nombres vacíos
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            statsProducerFilter.appendChild(option);
        }
    });
}

/**
 * (NUEVO) La función principal de Estadísticas
 * (VERSIÓN CORREGIDA CON String() )
 */
function updateStatistics() {
    const dateFilter = statsDateFilter.value;
    const producerFilter = statsProducerFilter.value;
    const habilitadoFilter = statsHabilitadoFilter.value;

    let filteredData = allProducersData;

    // 1. Filtrar por Fecha
    if (dateFilter !== 'all') {
        const today = new Date();
        let startDate = new Date();

        if (dateFilter === 'month') {
            startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        } else if (dateFilter === 'quarter') {
            const currentQuarter = Math.floor(today.getMonth() / 3); // 0, 1, 2, o 3
            startDate = new Date(today.getFullYear(), currentQuarter * 3, 1);
        } else if (dateFilter === 'semester') {
            const currentSemester = Math.floor(today.getMonth() / 6); // 0 o 1
            startDate = new Date(today.getFullYear(), currentSemester * 6, 1);
        }
        
        filteredData = filteredData.filter(row => {
            const rowDate = new Date(row[2]); // Fecha está en índice 2
            return rowDate >= startDate;
        });
    }

    // 2. Filtrar por Productor (Cliente)
    if (producerFilter) {
        filteredData = filteredData.filter(row => row[4] === producerFilter); // Nombre en índice 4
    }

    // 3. Filtrar por Habilitado (Operador)
    if (habilitadoFilter) {
        filteredData = filteredData.filter(row => String(row[5]) === habilitadoFilter); // Habilitado en índice 5
    }

    // --- Calcular Totales ---
    let totalAretes = 0;
    let totalDinero = 0;
    const producerTotals = {}; // { "Nombre": total }
    const habilitadoTotals = {}; // { "1537": total }

    filteredData.forEach(row => {
        const aretes = parseInt(row[7]) || 0; // Cantidad en índice 7
        const dinero = parseFloat(row[8]) || 0; // Pagar en índice 8
        const producerName = row[4];
        const habilitadoCode = row[5];

        totalAretes += aretes;
        totalDinero += dinero;

        if (producerName) {
            producerTotals[producerName] = (producerTotals[producerName] || 0) + aretes;
        }
        if (habilitadoCode) {
            habilitadoTotals[String(habilitadoCode)] = (habilitadoTotals[String(habilitadoCode)] || 0) + aretes;
        }
    });

    // --- Encontrar los Top ---
    const topProducer = findTopPerformer(producerTotals);
    const topHabilitado = findTopPerformer(habilitadoTotals);

    // --- Mostrar en las tarjetas ---
    statsTotalAretes.textContent = totalAretes;
    statsTotalDinero.textContent = `C$ ${totalDinero.toFixed(2)}`;
    
    statsTopProducer.textContent = topProducer 
        ? `${topProducer.name} (${topProducer.total} aretes)` 
        : 'N/A';
        
    let topHabilitadoNombre = 'N/A';
    if(topHabilitado) {
        const option = statsHabilitadoFilter.querySelector(`option[value="${topHabilitado.name}"]`);
        const nombreMostrado = option ? option.text : `N° ${topHabilitado.name}`; 
        topHabilitadoNombre = `${nombreMostrado} (${topHabilitado.total} aretes)`;
    }
    statsTopHabilitado.textContent = topHabilitadoNombre;
}


/**
 * (NUEVO) Helper para encontrar el #1 en un objeto de totales
 */
function findTopPerformer(totalsObject) {
    let topName = null;
    let maxTotal = -1;

    for (const [name, total] of Object.entries(totalsObject)) {
        if (total > maxTotal) {
            maxTotal = total;
            topName = name;
        }
    }

    if (topName) {
        return { name: topName, total: maxTotal };
    }
    return null; // Si no hay datos
}


/**
 * Filtra los datos y muestra los resultados en la lista.
 * (VERSIÓN MODIFICADA PARA INCLUIR RESUMEN)
 */
function performSearch() {
    const nameQuery = searchNameInput.value.toLowerCase();
    const dateQuery = searchDateInput.value; 
    const habilitadoQuery = searchHabilitadoFilter.value; // <-- NUEVO VALOR

    // --- 1. Lógica de Filtrado (existente) ---
    const filteredData = allProducersData.filter(row => {
        const fechaValue = row[2];
        const nombre = row[4];
        const habilitadoCode = String(row[5]); // <-- Convertimos a String
        
        if (!nombre || typeof nombre !== 'string') return false; 

        let formattedFecha = ""; 
        if (fechaValue) {
            try {
                const fechaFromSheet = new Date(fechaValue);
                const yyyy = fechaFromSheet.getUTCFullYear();
                const mm = String(fechaFromSheet.getUTCMonth() + 1).padStart(2, '0');
                const dd = String(fechaFromSheet.getUTCDate()).padStart(2, '0');
                formattedFecha = `${yyyy}-${mm}-${dd}`;
            } catch (e) {
                console.error("Error al formatear fecha:", fechaValue, e);
            }
        }
        
        const nameMatch = nombre.toLowerCase().includes(nameQuery);
        const dateMatch = !dateQuery || formattedFecha === dateQuery; 
        const habilitadoMatch = !habilitadoQuery || habilitadoCode === habilitadoQuery; // <-- NUEVA LÓGICA

        return nameMatch && dateMatch && habilitadoMatch; // <-- RETORNA LOS 3
    });

    // --- 2. (NUEVO) Lógica de Resumen ---
    if (habilitadoQuery && filteredData.length > 0) {
        let totalAretes = 0;
        let totalDinero = 0;
        let rangosI = [];
        let rangosF = [];

        filteredData.forEach(row => {
            totalAretes += parseInt(row[7]) || 0;
            totalDinero += parseFloat(row[8]) || 0;
            rangosI.push(parseInt(row[9])); // Rango Inicial
            rangosF.push(parseInt(row[10])); // Rango Final
        });

        // Filtramos valores no numéricos antes de Math.min/max
        const validRangosI = rangosI.filter(r => !isNaN(r));
        const validRangosF = rangosF.filter(r => !isNaN(r));
        
        const minRangoI = validRangosI.length ? Math.min(...validRangosI) : 'N/A';
        const maxRangoF = validRangosF.length ? Math.max(...validRangosF) : 'N/A';

        // Llenar los campos
        summaryAretes.textContent = totalAretes;
        summaryDinero.textContent = `C$ ${totalDinero.toFixed(2)}`;
        summaryRangoI.textContent = minRangoI;
        summaryRangoF.textContent = maxRangoF;

        // Mostrar la caja
        searchSummaryBox.classList.remove('hidden');

    } else {
        // Ocultar si no hay filtro de habilitado o no hay resultados
        searchSummaryBox.classList.add('hidden');
    }

    // --- 3. Mostrar resultados (existente) ---
    displayResults(filteredData);
}

/**
 * Muestra los resultados filtrados en la lista.
 */
function displayResults(data) {
    resultsContainer.innerHTML = ""; 
    if (data.length === 0) {
        resultsContainer.innerHTML = "<p>No se encontraron resultados.</p>";
        return;
    }

    data.forEach(row => {
        const nombre = row[4];
        const cedula = row[3];
        const cantidad = row[7];
        const pagar = row[8];
        const item = document.createElement('div');
        item.className = 'results-item';
        item.textContent = `${nombre} (Cédula: ${cedula || 'N/A'}) - Cant. Aretes: ${cantidad} - Total a Pagar: C$ ${pagar}`;
        item.onclick = () => {
            openModal(row);
        };
        resultsContainer.appendChild(item);
    });
}

/**
 * Abre la ventana modal y la rellena con los datos.
 */
function openModal(rowData) {
    const recibo = rowData[1];    
    const cedula = rowData[3];    
    const nombre = rowData[4];    
    const habilitado = rowData[5]; 
    const cue = rowData[6];       
    const rangoI = rowData[9];    
    const rangoF = rowData[10];   

    modalDataContainer.innerHTML = `
        <h4>N° de Recibo</h4>
        <p><strong></strong> ${recibo}</p>
        <h4>N° Cédula:</h4>
        <p><strong></strong> ${cedula}</p>
        <h4>Nombre del Productor:</h4>
        <p><strong></strong> ${nombre}</p>
        <h4>N° de Habilitado:</h4>
        <p><strong></strong> ${habilitado}</p>
        <h4>N° de CUE:</h4>
        <p><strong></strong> ${cue}</p>
        <h4>Rango Inicial:</h4>
        <p><strong></strong> ${rangoI}</p>
        <h4>Rango Final:</h4>
        <p><strong></strong> ${rangoF}</p>
    `;
    modal.style.display = "block";
}

/**
 * Cierra la ventana modal.
 */
function closeModal() {
    modal.style.display = "none";
}


// --- Event Listeners (Escuchadores de eventos) ---

// 1. Cargar datos iniciales
document.addEventListener('DOMContentLoaded', () => {
    cargarRangoInicial();
    loadAllProducers();
});

// 2. Cálculos del formulario
cantidadInput.addEventListener('input', calcularValores);
rangoIInput.addEventListener('input', calcularValores);

// 3. Envío del formulario
form.addEventListener('submit', manejarEnvio);

/* --- Event Listeners para Búsqueda --- */
searchButton.addEventListener('click', performSearch);
resetSearchButton.addEventListener('click', () => {
    searchNameInput.value = "";
    searchDateInput.value = "";
    searchHabilitadoFilter.value = ""; 
    searchSummaryBox.classList.add('hidden'); // <-- (NUEVO) Ocultar el resumen
    displayResults(allProducersData);
});

/* --- Event Listeners para Modal --- */
closeModalButton.addEventListener('click', closeModal);
window.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});


/* --- LÓGICA DE NAVEGACIÓN DE PESTAÑAS --- */
navRegistrar.addEventListener('click', () => {
    navRegistrar.classList.add('active');
    navBuscar.classList.remove('active');
    navStats.classList.remove('active');
    
    panelRegistrar.classList.remove('panel-hidden');
    panelBuscar.classList.add('panel-hidden');
    panelStats.classList.add('panel-hidden');
});

navBuscar.addEventListener('click', () => {
    navBuscar.classList.add('active');
    navRegistrar.classList.remove('active');
    navStats.classList.remove('active');
    
    panelBuscar.classList.remove('panel-hidden');
    panelRegistrar.classList.add('panel-hidden');
    panelStats.classList.add('panel-hidden');
});

navStats.addEventListener('click', () => {
    navStats.classList.add('active');
    navRegistrar.classList.remove('active');
    navBuscar.classList.remove('active');
    
    panelStats.classList.remove('panel-hidden');
    panelRegistrar.classList.add('panel-hidden');
    panelBuscar.classList.add('panel-hidden');
    
    updateStatistics();
});

/* --- Event Listens para Filtros de Estadísticas --- */
statsDateFilter.addEventListener('change', updateStatistics);
statsProducerFilter.addEventListener('change', updateStatistics);
statsHabilitadoFilter.addEventListener('change', updateStatistics);