// Importamos las librerías instaladas
const express = require('express'); // Express permite generar la aplicación backend
const cors = require('cors'); // Cors permite que el servidor reciba solicitudes externas
const mongoose = require('mongoose'); // ORM que permite trabajar con objetos y DBs
const bcrypt = require('bcrypt');

// Iniciar la aplicación express
const aplicacion = express();
const puerto = 3000;

// Instanciar las clases necesarias en nuestra aplicación
aplicacion.use(cors());
aplicacion.use(express.json());

// Crear la conexión a DB
mongoose.connect('mongodb://localhost:27017/AP_N3_C1')
    .then(() => console.log('Conexión Exitosa!'))
    .catch((excepcion) => console.log('No ha sido posible conectarse por el siguiente error: ', excepcion));

const port = process.env.port || 3000;
aplicacion.listen(puerto, () => console.log(`Corriendo en el puerto ${port}`))

const comuna = new mongoose.Schema({
    codigo: String,
    nombre: String,
    region: String
});
// Crear un OBJETO en base al MODELO comuna
const Comuna = mongoose.model('Comuna', comuna, 'comunas');

const direccion = new mongoose.Schema({
    comuna: String,
    calle: String,
    numero: String,
    departamento: String
});

// Crear el MODELO de datos
const usuario = new mongoose.Schema({
    nombre: String,
    email: String,
    rut: String,
    telefono: String,
    contrasena: String,
    nacimiento: Date,
    genero: String,
    nacionalidad: String,
    direccion: [direccion],
    fechaRegistro: { type: Date, default: Date.now },
    activo: { type: Boolean, default: true }
});
// Crear un OBJETO en base al MODELO usuario
const Usuario = mongoose.model('Usuario', usuario, 'usuarios');

const pais = new mongoose.Schema({
    nombre: String,
    iso2: String,
    iso3: String,
    codigoPais: String,
    nacionalidad: String
});
// Crear un OBJETO en base al MODELO usuario
const Pais = mongoose.model('Pais', pais, 'paises');

// 1. y 2. Crear el mongoose.Schema del nuevo objeto Hobby (relación 1:N con Usuario)
const hobby = new mongoose.Schema({
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    nombre: String,
    categoria: String,
    frecuencia: String,
    nivel: String,
    aniosExperiencia: Number,
    lugar: String,
    costoMensual: Number,
    descripcion: String,
    activo: { type: Boolean, default: true }
});
// 3. Crear el nuevo modelo mongoose.Model asociando la colección "hobbies"
const Hobby = mongoose.model('Hobby', hobby, 'hobbies');

// Crear el método para CREAR esos objetos en DB
aplicacion.post('/guardarUsuario', async (request, response) => {
    try {
        const { nombre, email, rut, telefono, contrasena, nacimiento, genero, nacionalidad, direccion } = request.body;

        const saltRounds = 10;
        const contrasenaEncriptada = await bcrypt.hash(contrasena, saltRounds);

        const jsonDireccion = JSON.parse(direccion);

        const nuevoUsuario = new Usuario({ nombre, email, rut, telefono, contrasena: contrasenaEncriptada, nacimiento, genero, nacionalidad, direccion: jsonDireccion });

        await nuevoUsuario.save();
        response.status(200).json({ mensaje: 'Datos almacenados correctamente.' });
    } catch (excepcion) {
        response.status(500).json({ mensaje: 'No se han podido almacenar los datos: ', excepcion });
    }
});

// Crear método para obtener objetos desde la DB
aplicacion.get('/usuarios', async (request, response) => {
    try {
        const usuarios = await Usuario.find().exec();
        if (!usuarios || usuarios.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron usuarios registrados.' });
        }

        response.status(200).json(usuarios);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
}

);

aplicacion.get('/paises', async (request, response) => {
    try {
        const paises = await Pais.find().exec();
        if (!paises || paises.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron países registrados.' });
        }

        response.status(200).json(paises);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});

aplicacion.get('/comunas', async (request, response) => {
    try {
        const comunas = await Comuna.find().exec();
        if (!comunas || comunas.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron comunas registradas.' });
        }

        response.status(200).json(comunas);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});

// 4. Crear método POST para persistir el objeto Hobby en su colección
aplicacion.post('/guardarHobby', async (request, response) => {
    try {
        const { usuario, nombre, categoria, frecuencia, nivel, aniosExperiencia, lugar, costoMensual, descripcion, activo } = request.body;

        const nuevoHobby = new Hobby({
            usuario,
            nombre,
            categoria,
            frecuencia,
            nivel,
            aniosExperiencia,
            lugar,
            costoMensual,
            descripcion,
            activo: activo === undefined ? true : activo
        });

        await nuevoHobby.save();
        response.status(200).json({ mensaje: 'Hobby almacenado correctamente.' });
    } catch (excepcion) {
        response.status(500).json({ mensaje: 'No se ha podido almacenar el hobby: ', excepcion });
    }
});

// 5. y 6. Crear método GET para consultar los Hobbies, agregando ($lookup) los datos del usuario
aplicacion.get('/hobbies', async (request, response) => {
    try {
        const hobbies = await Hobby.aggregate([
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'infoUsuario'
                }
            },
            { $unwind: '$infoUsuario' },
            {
                $project: {
                    nombre: 1,
                    categoria: 1,
                    frecuencia: 1,
                    nivel: 1,
                    aniosExperiencia: 1,
                    lugar: 1,
                    costoMensual: 1,
                    descripcion: 1,
                    activo: 1,
                    'infoUsuario.nombre': 1,
                    'infoUsuario.rut': 1
                }
            }
        ]);

        if (!hobbies || hobbies.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron hobbies registrados.' });
        }

        response.status(200).json(hobbies);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});