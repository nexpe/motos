import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let clienteEncontrado = null;

function showAlert(containerId, type, msg) {
  const el = document.getElementById(containerId);
  el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
}

// BUSCAR CLIENTE
window.buscarCliente = async function() {
  document.getElementById("reporteClientes").innerHTML = "";
  document.getElementById("formulario").classList.add("hidden");
  document.getElementById("mensaje").innerHTML = "";

  const dni = document.getElementById("dniBuscar").value.trim();
  if (!dni) { showAlert("mensaje", "error", "⚠️ Ingrese un DNI para buscar"); return; }

  const q = query(collection(db, "clientes"), where("dni", "==", dni));
  const snap = await getDocs(q);

  if (!snap.empty) {
    const data = snap.docs[0].data();
    clienteEncontrado = snap.docs[0].id;

    document.getElementById("dni").value = data.dni;
    document.getElementById("nombres").value = data.nombres;
    document.getElementById("celular").value = data.celular;
    document.getElementById("distrito").value = data.distrito;
    document.getElementById("placa").value = data.placa;

    document.getElementById("formulario").classList.remove("hidden");
    showAlert("mensaje", "success", "✅ Cliente encontrado");
  } else {
    clienteEncontrado = null;
    showAlert("mensaje", "warning",
      `⚠️ Cliente no existe. <button class="btn btn-primary btn-sm" onclick="mostrarFormularioNuevo()" style="margin-left:8px">+ Registrar Cliente</button>`
    );
  }
};

// MOSTRAR FORMULARIO NUEVO
window.mostrarFormularioNuevo = function() {
  clienteEncontrado = null;
  document.getElementById("dni").value = document.getElementById("dniBuscar").value;
  document.getElementById("nombres").value = "";
  document.getElementById("celular").value = "";
  document.getElementById("distrito").value = "";
  document.getElementById("placa").value = "";
  document.getElementById("formulario").classList.remove("hidden");
};

// GUARDAR CLIENTES
window.guardarCliente = async function() {
  const dni = document.getElementById("dni").value.trim();
  const nombres = document.getElementById("nombres").value.trim();
  const celular = document.getElementById("celular").value.trim();
  const distrito = document.getElementById("distrito").value.trim();
  const placa = document.getElementById("placa").value.trim().toUpperCase();

  if (!dni || !nombres || !placa) { alert("Complete los campos obligatorios (DNI, Nombres, Placa)"); return; }

  const q = query(collection(db, "clientes"), where("placa", "==", placa));
  const snap = await getDocs(q);
  if (!snap.empty) { alert("❌ Esta placa ya está registrada"); return; }

  await addDoc(collection(db, "clientes"), { dni, nombres, celular, distrito, placa });
  alert("✅ Cliente registrado correctamente");

  document.getElementById("formulario").classList.add("hidden");
  showAlert("mensaje", "success", "✅ Cliente guardado exitosamente");
};

// ELIMINAR CLIENTE
window.eliminarCliente = async function() {
  if (!clienteEncontrado) { alert("Primero busque un cliente"); return; }
  if (!confirm("¿Eliminar cliente?")) return;

  await deleteDoc(doc(db, "clientes", clienteEncontrado));
  alert("Cliente eliminado");

  document.getElementById("formulario").classList.add("hidden");
  showAlert("mensaje", "info", "🗑️ Cliente eliminado");
};

// ACTUALIZAR CLIENTE
window.actualizarCliente = async function() {
  if (!clienteEncontrado) { alert("Primero busque un cliente"); return; }

  const dni = document.getElementById("dni").value.trim();
  const nombres = document.getElementById("nombres").value.trim();
  const celular = document.getElementById("celular").value.trim();
  const distrito = document.getElementById("distrito").value.trim();
  const placa = document.getElementById("placa").value.trim().toUpperCase();

  await updateDoc(doc(db, "clientes", clienteEncontrado), { dni, nombres, celular, distrito, placa });
  alert("✅ Cliente actualizado");
};

// LISTAR CLIENTES
window.listarClientes = async function() {
  const contenedor = document.getElementById("reporteClientes");
  contenedor.innerHTML = `<div class="card"><p style="color:var(--text-muted)">⏳ Cargando clientes...</p></div>`;

  const snap = await getDocs(collection(db, "clientes"));

  if (snap.empty) {
    contenedor.innerHTML = `<div class="card"><div class="empty-state"><div class="empty-icon">👥</div><p>No hay clientes registrados</p></div></div>`;
    return;
  }

  let rows = "";
  snap.forEach(d => {
    const c = d.data();
    rows += `
      <tr onclick="seleccionarCliente('${c.dni}')">
        <td>${c.dni || ""}</td>
        <td><strong>${c.nombres || ""}</strong></td>
        <td>${c.celular || ""}</td>
        <td>${c.distrito || ""}</td>
        <td><span class="placa-badge" style="font-size:13px;padding:2px 8px">${c.placa || ""}</span></td>
      </tr>
    `;
  });

  contenedor.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-icon">📋</div>
        <h3>Todos los clientes</h3>
        <button class="btn btn-ghost btn-sm" onclick="ocultarReporte()" style="margin-left:auto">✕ Cerrar</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>DNI</th><th>Nombres</th><th>Celular</th><th>Distrito</th><th>Placa</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
};

// SELECCIONAR CLIENTE DESDE LISTADO
window.seleccionarCliente = function(dni) {
  document.getElementById("dniBuscar").value = dni;
  document.getElementById("reporteClientes").innerHTML = "";
  buscarCliente();
};

// CANCELAR
window.cancelarOperacion = function() {
  document.getElementById("formulario").classList.add("hidden");
  ["dni", "nombres", "celular", "distrito", "placa"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("mensaje").innerHTML = "";
  document.getElementById("dniBuscar").value = "";
};

// OCULTAR REPORTE
window.ocultarReporte = function() {
  document.getElementById("reporteClientes").innerHTML = "";
};

// Ir a Moto
document.getElementById("btnIrMoto").onclick = function() {
  const placa = document.getElementById("placa").value.trim();
  if (!placa) { alert("Primero ingrese o seleccione la placa del cliente"); return; }
  localStorage.setItem("placaActual", placa);
  window.location.href = "motos.html";
};
