import { db } from "./firebase.js";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let motoID = null;
let placaActual = "";

function showMensaje(type, msg) {
  document.getElementById("mensaje").innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
}

function clearMensaje() {
  document.getElementById("mensaje").innerHTML = "";
}

function addMantBtn() {
  if (document.getElementById("btnMantenimientos")) return;
  const btn = document.createElement("button");
  btn.id = "btnMantenimientos";
  btn.className = "btn btn-primary";
  btn.innerHTML = "🔧 Agregar Mantenimiento";
  btn.onclick = () => {
    localStorage.setItem("placaActual", placaActual);
    window.location.href = "mantenimientos.html";
  };
  const btnGroup = document.querySelector("#formMoto .btn-group");
  if (btnGroup) btnGroup.prepend(btn);
}

// BUSCAR PLACA
window.buscarMoto = async function() {
  const placa = document.getElementById("placaBuscar").value.trim().toUpperCase();
  placaActual = placa;
  clearMensaje();

  const form = document.getElementById("formMoto");
  const btnEliminar = document.getElementById("btnEliminar");
  const btnMant = document.getElementById("btnMantenimientos");
  if (btnMant) btnMant.remove();

  form.classList.add("hidden");
  btnEliminar.classList.add("hidden");

  if (!placa) { showMensaje("error", "⚠️ Ingrese una placa"); return; }

  // Buscar cliente
  const qCliente = query(collection(db, "clientes"), where("placa", "==", placa));
  const clienteSnap = await getDocs(qCliente);

  if (clienteSnap.empty) {
    showMensaje("error", "❌ No existe cliente con esa placa");
    return;
  }

  const cliente = clienteSnap.docs[0].data();
  document.getElementById("duenioInfo").innerHTML = `
    <div class="info-block-item"><strong>DNI</strong><span>${cliente.dni}</span></div>
    <div class="info-block-item"><strong>Nombre</strong><span>${cliente.nombres}</span></div>
    <div class="info-block-item"><strong>Celular</strong><span>${cliente.celular || "—"}</span></div>
    <div class="info-block-item"><strong>Placa</strong><span class="placa-badge" style="font-size:14px">${placa}</span></div>
  `;

  // Buscar moto
  const qMoto = query(collection(db, "motos"), where("placa", "==", placa));
  const motoSnap = await getDocs(qMoto);

  if (!motoSnap.empty) {
    const moto = motoSnap.docs[0].data();
    motoID = motoSnap.docs[0].id;

    document.getElementById("marca").value = moto.marca || "";
    document.getElementById("modelo").value = moto.modelo || "";
    document.getElementById("anio").value = moto.anio || "";

    document.getElementById("btnGuardar").classList.add("hidden");
    document.getElementById("btnActualizar").classList.remove("hidden");
    btnEliminar.classList.remove("hidden");

    showMensaje("success", "✅ Moto encontrada");
    addMantBtn();
  } else {
    motoID = null;
    document.getElementById("marca").value = "";
    document.getElementById("modelo").value = "";
    document.getElementById("anio").value = "";

    document.getElementById("btnGuardar").classList.remove("hidden");
    document.getElementById("btnActualizar").classList.add("hidden");

    showMensaje("info", "ℹ️ Moto no registrada — ingrese los datos para registrarla");
  }

  form.classList.remove("hidden");
};

// GUARDAR MOTO NUEVA
window.guardarMoto = async function() {
  if (!placaActual) { alert("Busque placa primero"); return; }

  await addDoc(collection(db, "motos"), {
    placa: placaActual,
    marca: document.getElementById("marca").value.trim(),
    modelo: document.getElementById("modelo").value.trim(),
    anio: document.getElementById("anio").value.trim()
  });

  alert("✅ Moto registrada correctamente");
  showMensaje("success", "✅ Moto registrada");

  document.getElementById("btnGuardar").classList.add("hidden");
  document.getElementById("btnActualizar").classList.remove("hidden");
  document.getElementById("btnEliminar").classList.remove("hidden");
  addMantBtn();
};

// ACTUALIZAR MOTO
window.actualizarMoto = async function() {
  if (!motoID) { alert("Busque moto primero"); return; }

  await updateDoc(doc(db, "motos", motoID), {
    marca: document.getElementById("marca").value.trim(),
    modelo: document.getElementById("modelo").value.trim(),
    anio: document.getElementById("anio").value.trim()
  });

  alert("✅ Moto actualizada");
};

// ELIMINAR MOTO + MANTENIMIENTOS
window.eliminarMoto = async function() {
  if (!motoID) { alert("No hay moto para eliminar"); return; }

  const qCliente = query(collection(db, "clientes"), where("placa", "==", placaActual));
  const clienteSnap = await getDocs(qCliente);
  let nombreCliente = clienteSnap.empty ? "" : clienteSnap.docs[0].data().nombres;

  if (!confirm(`Se eliminará la moto "${placaActual}" de ${nombreCliente} y todos sus mantenimientos. ¿Continuar?`)) return;

  // Borrar mantenimientos
  const qMant = query(collection(db, "mantenimientos"), where("placa", "==", placaActual));
  const mantSnap = await getDocs(qMant);
  for (const m of mantSnap.docs) await deleteDoc(doc(db, "mantenimientos", m.id));

  // Borrar moto
  await deleteDoc(doc(db, "motos", motoID));

  // Si no tiene otras motos, borrar cliente
  const qOtras = query(collection(db, "motos"), where("placa", "==", placaActual));
  const otrasSnap = await getDocs(qOtras);
  if (otrasSnap.empty) {
    for (const c of clienteSnap.docs) await deleteDoc(doc(db, "clientes", c.id));
  }

  alert("✅ Moto y mantenimientos eliminados");
  cancelarMoto();
};

// CANCELAR
window.cancelarMoto = function() {
  document.getElementById("formMoto").classList.add("hidden");
  document.getElementById("placaBuscar").value = "";
  clearMensaje();
  document.getElementById("duenioInfo").innerHTML = "";
  document.getElementById("btnGuardar").classList.remove("hidden");
  document.getElementById("btnActualizar").classList.remove("hidden");
  document.getElementById("btnEliminar").classList.add("hidden");
  const btnMant = document.getElementById("btnMantenimientos");
  if (btnMant) btnMant.remove();
};
