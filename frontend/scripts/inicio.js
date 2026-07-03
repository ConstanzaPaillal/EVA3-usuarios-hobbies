window.onload = function () {
    obtenerUsuarios();
};

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch('http://localhost:3000/usuarios');
        const usuarios = await respuesta.json();

        if (!respuesta.ok) {
            console.log('Aviso: ', usuarios.mensaje);
            return;
        }

        const tabla = $('#tablaUsuarios').DataTable();

        usuarios.forEach((usuario) => {
            const fechaNacimiento = usuario.nacimiento ? new Date(usuario.nacimiento).toLocaleDateString() : '';
            const fechaRegistro = usuario.fechaRegistro ? new Date(usuario.fechaRegistro).toLocaleDateString() : '';

            tabla.row.add([
                usuario.nombre ?? '',
                usuario.email ?? '',
                usuario.rut ?? '',
                usuario.telefono ?? '',
                fechaNacimiento,
                usuario.genero ?? '',
                usuario.nacionalidad ?? '',
                fechaRegistro,
                usuario.activo ? 'Sí' : 'No'
            ]);
        });

        tabla.draw();
    } catch (error) {
        console.log('Error: ', error);
    }
};
