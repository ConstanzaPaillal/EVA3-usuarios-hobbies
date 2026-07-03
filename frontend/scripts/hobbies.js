window.onload = function () {
    obtenerHobbies();
};

async function obtenerHobbies() {
    try {
        const respuesta = await fetch('http://localhost:3000/hobbies');
        const hobbies = await respuesta.json();

        if (!respuesta.ok) {
            console.log('Aviso: ', hobbies.mensaje);
            return;
        }

        const tabla = $('#tablaHobbies').DataTable();

        hobbies.forEach((hobby) => {
            tabla.row.add([
                hobby.infoUsuario?.nombre ?? '',
                hobby.infoUsuario?.rut ?? '',
                hobby.nombre ?? '',
                hobby.categoria ?? '',
                hobby.frecuencia ?? '',
                hobby.nivel ?? '',
                hobby.aniosExperiencia ?? '',
                hobby.lugar ?? '',
                hobby.costoMensual ?? '',
                hobby.descripcion ?? '',
                hobby.activo ? 'Sí' : 'No'
            ]);
        });

        tabla.draw();
    } catch (error) {
        console.log('Error: ', error);
    }
};
