import * as gestion from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor) {
  let elemento = document.getElementById(idElemento);
  elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto) {
  let contenedor = document.getElementById(idElemento);

  let divGasto = document.createElement('div');
  divGasto.className = 'gasto';

  // Descripcion
  let descripcion = document.createElement('div');
  descripcion.className = 'gasto-descripcion';
  descripcion.textContent = gasto.descripcion;
  divGasto.append(descripcion);

  // Fecha
  let fecha = document.createElement('div');
  fecha.className = 'gasto-fecha';
  fecha.textContent = new Date(gasto.fecha).toLocaleString();
  divGasto.append(fecha);

  // Valor
  let valor = document.createElement('div');
  valor.className = 'gasto-valor';
  valor.textContent = gasto.valor;
  divGasto.append(valor);

  // Etiquetas
  let etiquetas = document.createElement('div');
  etiquetas.className = 'gasto-etiquetas';

  for (let etiqueta of gasto.etiquetas) {
    let span = document.createElement('span');
    span.className = 'gasto-etiquetas-etiqueta';
    span.textContent = etiqueta;

    // Manejador borrar etiqueta
    let borrarEtiquetasHandle = new BorrarEtiquetasHandle();
    borrarEtiquetasHandle.gasto = gasto;
    borrarEtiquetasHandle.etiqueta = etiqueta;

    span.addEventListener('click', borrarEtiquetasHandle);

    etiquetas.append(span);
  }

  divGasto.append(etiquetas);

  // Boton Editar
  let botonEditar = document.createElement('button');
  botonEditar.type = 'button';
  botonEditar.className = 'gasto-editar';
  botonEditar.textContent = 'Editar';

  let editarHandle = new EditarHandle();
  editarHandle.gasto = gasto;

  botonEditar.addEventListener('click', editarHandle);

  divGasto.append(botonEditar);

  // Boton Borrar
  let botonBorrar = document.createElement('button');
  botonBorrar.type = 'button';
  botonBorrar.className = 'gasto-borrar';
  botonBorrar.textContent = 'Borrar';

  let borrarHandle = new BorrarHandle();
  borrarHandle.gasto = gasto;

  botonBorrar.addEventListener('click', borrarHandle);

  divGasto.append(botonBorrar);

  let botonEditarFormulario = document.createElement('button');
  botonEditarFormulario.type = 'button';
  botonEditarFormulario.className = 'gasto-editar-formulario';
  botonEditarFormulario.textContent = 'Editar (formulario)';

  let editarHandleFormulario = new EditarHandleFormulario();

  editarHandleFormulario.gasto = gasto;
  botonEditarFormulario.addEventListener('click', editarHandleFormulario);

  divGasto.append(botonEditarFormulario);

  // Añadir el gasto completo al contenedor
  contenedor.append(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
  let contenedor = document.getElementById(idElemento);

  let divAgrupacion = document.createElement('div');
  divAgrupacion.className = 'agrupacion';

  let titulo = document.createElement('h1');

  if (periodo === 'dia') {
    titulo.textContent = 'Gastos agrupados por día';
  } else if (periodo === 'anyo') {
    titulo.textContent = 'Gastos agrupados por año';
  } else {
    titulo.textContent = 'Gastos agrupados por mes';
  }

  divAgrupacion.append(titulo);

  for (let clave of Object.keys(agrup)) {
    let divDato = document.createElement('div');
    divDato.className = 'agrupacion-dato';

    let spanClave = document.createElement('span');
    spanClave.className = 'agrupacion-dato-clave';
    spanClave.textContent = clave;

    let spanValor = document.createElement('span');
    spanValor.className = 'agrupacion-dato-valor';
    spanValor.textContent = agrup[clave];

    divDato.append(spanClave);
    divDato.append(spanValor);

    divAgrupacion.append(divDato);
  }

  contenedor.append(divAgrupacion);
}

function repintar() {
  mostrarDatoEnId('presupuesto', gestion.mostrarPresupuesto());
  mostrarDatoEnId('gastos-totales', gestion.calcularTotalGastos().toFixed(2));
  mostrarDatoEnId('balance-total', gestion.calcularBalance().toFixed(2));

  let contenedor = document.getElementById('listado-gastos-completo');

  contenedor.innerHTML = '';

  let listado = gestion.listarGastos();
  for (let gasto of listado) {
    mostrarGastoWeb('listado-gastos-completo', gasto);
  }
}

function actualizarPresupuestoWeb() {
  let presupuesto = parseFloat(prompt('Introduce el nuevo presupuesto'));

  gestion.actualizarPresupuesto(presupuesto);

  repintar();
}

let botonActualizarPresupuesto = document.getElementById(
  'actualizarpresupuesto',
);

botonActualizarPresupuesto.addEventListener('click', actualizarPresupuestoWeb);

function nuevoGastoWeb() {
  let descripcion = prompt('Introduce la descripcion');
  let valor = parseFloat(prompt('Introduce el valor'));
  let fecha = prompt('Introduce la fecha (yyyy-mm-dd)');
  let etiquetas = prompt('Introduce las etiquetas separadas por comas').split(
    ',',
  );

  let gasto = new gestion.CrearGasto(descripcion, valor, fecha, ...etiquetas);

  gestion.anyadirGasto(gasto);

  repintar();
}

let botonAnyadirGasto = document.getElementById('anyadirgasto');

botonAnyadirGasto.addEventListener('click', nuevoGastoWeb);

function nuevoGastoWebFormulario(event) {
  let plantillaFormulario = document
    .getElementById('formulario-template')
    .content.cloneNode(true);

  let formulario = plantillaFormulario.querySelector('form');

  // Enviar
  formulario.addEventListener('submit', enviarNuevoGastoFormulario);

  // Cancelar
  let botonCancelar = formulario.querySelector('button.cancelar');

  let cancelarHandle = new CancelarHandle();

  cancelarHandle.formulario = formulario;
  cancelarHandle.boton = event.currentTarget;

  botonCancelar.addEventListener('click', cancelarHandle);

  // Desactivar boton
  event.currentTarget.disabled = true;

  // Mostrar formulario
  let contenedor = document.getElementById('controlesprincipales');

  contenedor.append(plantillaFormulario);
}

let botonAnyadirGastoFormulario = document.getElementById(
  'anyadirgasto-formulario',
);

botonAnyadirGastoFormulario.addEventListener('click', nuevoGastoWebFormulario);

function enviarNuevoGastoFormulario(event) {
  event.preventDefault();

  let formulario = event.currentTarget;

  let descripcion = formulario.elements.descripcion.value;
  let valor = parseFloat(formulario.elements.valor.value);
  let fecha = formulario.elements.fecha.value;
  let etiquetas = formulario.elements.etiquetas.value.split(',');

  let gasto = new gestion.CrearGasto(descripcion, valor, fecha, ...etiquetas);

  gestion.anyadirGasto(gasto);

  formulario.remove();

  repintar();

  document.getElementById('anyadirgasto-formulario').disabled = false;
}

// handleEvent ---------------------------------//

function EditarHandle() {
  this.handleEvent = function () {
    let descripcion = prompt(
      'Introduce la descripcion',
      this.gasto.descripcion,
    );

    let valor = parseFloat(prompt('Introduce el valor', this.gasto.valor));

    let fecha = prompt(
      'Introduce la fecha (yyyy-mm-dd)',
      new Date(this.gasto.fecha).toISOString().substring(0, 10),
    );

    let etiquetas = prompt(
      'Introduce las etiquetas separadas por comas',
      this.gasto.etiquetas.join(','),
    ).split(',');

    this.gasto.actualizarDescripcion(descripcion);
    this.gasto.actualizarValor(valor);
    this.gasto.actualizarFecha(fecha);
    this.gasto.anyadirEtiquetas(...etiquetas);

    repintar();
  };
}

function BorrarHandle() {
  this.handleEvent = function () {
    gestion.borrarGasto(this.gasto.id);
    repintar();
  };
}

function BorrarEtiquetasHandle() {
  this.handleEvent = function () {
    this.gasto.borrarEtiquetas(this.etiqueta);
    repintar();
  };
}

function CancelarHandle() {
  this.handleEvent = function () {
    this.formulario.remove();
    this.boton.disabled = false;
  };
}

function EditarHandleFormulario() {
  this.handleEvent = function (event) {
    let plantillaFormulario = document
      .getElementById('formulario-template')
      .content.cloneNode(true);

    let formulario = plantillaFormulario.querySelector('form');

    // Rellenar los campos
    formulario.elements.descripcion.value = this.gasto.descripcion;
    formulario.elements.valor.value = this.gasto.valor;
    formulario.elements.fecha.value = new Date(this.gasto.fecha)
      .toISOString()
      .substring(0, 10);
    formulario.elements.etiquetas.value = this.gasto.etiquetas.join(',');

    // Enviar
    let enviarHandle = new EnviarEditarHandleFormulario();

    enviarHandle.gasto = this.gasto;

    formulario.addEventListener('submit', enviarHandle);

    // Cancelar
    let botonCancelar = formulario.querySelector('button.cancelar');

    let cancelarHandle = new CancelarHandle();

    cancelarHandle.formulario = formulario;
    cancelarHandle.boton = event.currentTarget;

    botonCancelar.addEventListener('click', cancelarHandle);

    // Desactivar boton
    event.currentTarget.disabled = true;

    // Mostrar formulario
    let contenedor = event.currentTarget.parentElement;

    contenedor.append(plantillaFormulario);
  };
}

function EnviarEditarHandleFormulario() {
  this.handleEvent = function (event) {
    event.preventDefault();

    let formulario = event.currentTarget;

    let descripcion = formulario.elements.descripcion.value;
    let valor = parseFloat(formulario.elements.valor.value);
    let fecha = formulario.elements.fecha.value;
    let etiquetas = formulario.elements.etiquetas.value.split(',');

    this.gasto.actualizarDescripcion(descripcion);
    this.gasto.actualizarValor(valor);
    this.gasto.actualizarFecha(fecha);
    this.gasto.anyadirEtiquetas(...etiquetas);

    repintar();
  };
}

export { mostrarDatoEnId, mostrarGastoWeb, mostrarGastosAgrupadosWeb };
