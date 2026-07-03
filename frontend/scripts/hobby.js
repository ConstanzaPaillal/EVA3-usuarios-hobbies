window.onload = function () {
    obtenerUsuariosParaSelect();
};

function validarCampo(campo) {
    if (campo.value == '') {
        campo.classList.add('is-invalid', 'alerta');
        return false
    } else {
        campo.classList.remove('is-invalid', 'alerta');
        campo.classList.add('is-valid');
        return true
    }
}

function validarFormularioHobby() {
    let usuario = document.getElementById('selectUsuario');
    let nombre = document.getElementById('inputNombre');
    let categoria = document.getElementById('inputCategoria');
    let frecuencia = document.getElementById('selectFrecuencia');
    let nivel = document.getElementById('selectNivel');
    let aniosExperiencia = document.getElementById('inputAniosExperiencia');
    let lugar = document.getElementById('inputLugar');
    let costoMensual = document.getElementById('inputCostoMensual');
    let descripcion = document.getElementById('inputDescripcion');
    let formularioValido = true;

    if (!validarCampo(usuario)) { formularioValido = false; }
    if (!validarCampo(nombre)) { formularioValido = false; }
    if (!validarCampo(categoria)) { formularioValido = false; }
    if (!validarCampo(frecuencia)) { formularioValido = false; }
    if (!validarCampo(nivel)) { formularioValido = false; }
    if (!validarCampo(aniosExperiencia)) { formularioValido = false; }
    if (!validarCampo(lugar)) { formularioValido = false; }
    if (!validarCampo(costoMensual)) { formularioValido = false; }
    if (!validarCampo(descripcion)) { formularioValido = false; }

    if (formularioValido) {
        alert('Datos ingresados correctamente, enviado al servidor...');

        const formulario = document.getElementById('registroHobby');
        const datosFormulario = new FormData(formulario);
        const data = Object.fromEntries(datosFormulario.entries());

        data.aniosExperiencia = Number(data.aniosExperiencia);
        data.costoMensual = Number(data.costoMensual);
        data.activo = data.activo === 'true';

        const enviarDatos = async () => {
            try {
                const respuesta = await fetch('http://localhost:3000/guardarHobby', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const info = await respuesta.json();
                console.log('Datos correctamente almacenados: ', info);
                if (respuesta.ok) {
                    formulario.reset();
                    window.location.href = './hobbies.html';
                }
            }
            catch (error) {
                console.log('Error al guardar los datos: ', error);
            }
        }
        enviarDatos();
    } else {
        alert('Complete todos los datos antes de enviar el formulario.')
    }
}

async function obtenerUsuariosParaSelect() {
    try {
        const respuesta = await fetch('http://localhost:3000/usuarios');
        const usuarios = await respuesta.json();

        const selectUsuario = document.getElementById('selectUsuario');
        Object.entries(usuarios).forEach(([key, usuario]) => {
            const opcion = document.createElement('option');
            opcion.value = usuario._id;
            opcion.textContent = `${usuario.nombre} (${usuario.rut})`;
            selectUsuario.appendChild(opcion);
        });
    } catch (error) {
        console.log('Error: ', error);
    }
};
