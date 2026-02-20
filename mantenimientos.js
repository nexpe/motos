import { db } from "./firebase.js";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  orderBy,
  onSnapshot,
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let placaActual = "";
let mantenimientoEditando = null;
let unsubscribeHistorial = null;

function showMensaje(type, msg) {
  document.getElementById("mensaje").innerHTML = `<div class="alert alert-${type}" style="margin-top:8px">${msg}</div>`;
}

// BUSCAR MOTO
window.buscarMotoMant = async function() {
  const placa = document.getElementById("placaBuscar").value.trim().toUpperCase();
  placaActual = placa;

  document.getElementById("mensaje").innerHTML = "";
  document.getElementById("duenioInfo").classList.add("hidden");
  document.getElementById("formMant").classList.add("hidden");
  document.getElementById("historialSection").classList.add("hidden");

  if (!placa) { showMensaje("error", "⚠️ Ingrese una placa"); return; }

  const qCliente = query(collection(db, "clientes"), where("placa", "==", placa));
  const clienteSnap = await getDocs(qCliente);

  if (clienteSnap.empty) {
    showMensaje("error", "❌ Debe registrar cliente y moto primero");
    limpiarDatosMoto();
    return;
  }

  const cliente = clienteSnap.docs[0].data();
  const duenioEl = document.getElementById("duenioInfo");
  duenioEl.innerHTML = `
    <div class="info-block-item"><strong>Propietario</strong><span>${cliente.nombres}</span></div>
    <div class="info-block-item"><strong>DNI</strong><span>${cliente.dni}</span></div>
    <div class="info-block-item"><strong>Celular</strong><span>${cliente.celular || "—"}</span></div>
    <div class="info-block-item"><strong>Placa</strong><span class="placa-badge" style="font-size:14px">${placa}</span></div>
  `;
  duenioEl.classList.remove("hidden");

  document.getElementById("placa").value = placa;
  document.getElementById("formMant").classList.remove("hidden");
  document.getElementById("historialSection").classList.remove("hidden");

  ponerFechaActual();
  verHistorial();
};

// GUARDAR
window.guardarMant = async function() {
  if (!placaActual) { alert("Busque placa primero"); return; }

  const datos = {
    placa: placaActual,
    fecha: document.getElementById("fecha").value,
    km: document.getElementById("km").value,
    mecanico: document.getElementById("mecanico").value,
    trabajo: document.getElementById("trabajo").value,
    observaciones: document.getElementById("observaciones").value
  };

  if (mantenimientoEditando) {
    await updateDoc(doc(db, "mantenimientos", mantenimientoEditando), datos);
    alert("✅ Mantenimiento actualizado");
    mantenimientoEditando = null;
    document.getElementById("btnGuardar").innerHTML = "💾 Guardar";
  } else {
    await addDoc(collection(db, "mantenimientos"), datos);
    alert("✅ Mantenimiento guardado");
  }

  // Limpiar campos (no placa ni fecha)
  ["km", "mecanico", "trabajo", "observaciones"].forEach(id => document.getElementById(id).value = "");
};

// HISTORIAL TIEMPO REAL
function verHistorial() {
  if (unsubscribeHistorial) unsubscribeHistorial();

  const cont = document.getElementById("historial");
  cont.innerHTML = `<p style="color:var(--text-muted);font-size:14px">⏳ Cargando historial...</p>`;

  const q = query(
    collection(db, "mantenimientos"),
    where("placa", "==", placaActual),
    orderBy("fecha", "desc")
  );

  unsubscribeHistorial = onSnapshot(q, (snap) => {
    if (snap.empty) {
      cont.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔧</div>
          <p>Sin mantenimientos registrados para esta moto</p>
        </div>
      `;
      return;
    }

    let html = "";
    snap.forEach(d => {
      const m = d.data();
      html += `
        <div class="hist-card">
          <div class="hist-card-top">
            <span class="hist-card-date">📅 ${m.fecha || "—"}</span>
            <span class="hist-card-km">🛣️ ${m.km || "—"} km</span>
          </div>
          <div class="hist-card-rows">
            <div class="hist-card-field">
              <strong>Mecánico</strong>
              <span>${m.mecanico || "—"}</span>
            </div>
            <div class="hist-card-field">
              <strong>Trabajo realizado</strong>
              <span>${m.trabajo || "—"}</span>
            </div>
            <div class="hist-card-field">
              <strong>Observaciones</strong>
              <span>${m.observaciones || "—"}</span>
            </div>
          </div>
          <div style="margin-top:12px">
            <button class="btn btn-info btn-sm" onclick="editarMant('${d.id}')">✏️ Editar</button>
          </div>
        </div>
      `;
    });

    cont.innerHTML = html;
  });
}

// EDITAR
window.editarMant = async function(id) {
  const ref = doc(db, "mantenimientos", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const d = snap.data();
  document.getElementById("fecha").value = d.fecha;
  document.getElementById("km").value = d.km;
  document.getElementById("mecanico").value = d.mecanico;
  document.getElementById("trabajo").value = d.trabajo;
  document.getElementById("observaciones").value = d.observaciones;
  document.getElementById("formMant").classList.remove("hidden");

  mantenimientoEditando = id;
  document.getElementById("btnGuardar").innerHTML = "✏️ Actualizar";

  document.getElementById("formMant").scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// CANCELAR
window.cancelarMant = function() {
  ponerFechaActual();
  limpiarDatosMoto();
  document.getElementById("placaBuscar").value = "";
  document.getElementById("mensaje").innerHTML = "";
};

// LIMPIAR
function limpiarDatosMoto() {
  ["placa", "fecha", "km", "mecanico", "trabajo", "observaciones"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("duenioInfo").classList.add("hidden");
  document.getElementById("historialSection").classList.add("hidden");
  document.getElementById("historial").innerHTML = "";
  document.getElementById("formMant").classList.add("hidden");
  mantenimientoEditando = null;
  document.getElementById("btnGuardar").innerHTML = "💾 Guardar";
}

function ponerFechaActual() {
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  document.getElementById("fecha").value = `${yyyy}-${mm}-${dd}`;
}
