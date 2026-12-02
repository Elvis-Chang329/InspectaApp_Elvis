import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import User from '../models/user.model';
import TipoInspeccion from '../models/tipoInspeccion.model';

const TIPOS_INSPECCION = [
    ['Mantenimiento Eléctrico', 'Revisión de tableros, cableado y voltajes'],
    ['Seguridad Ocupacional', 'Revisión de extintores, señalización y equipo EPP'],
    ['Infraestructura', 'Revisión de muros, techos y salidas de emergencia'],
    ['Protección contra incendios', 'Revisión de extintores, alarmas y rutas de evacuación'],
];

export const seedInspectaData = async (): Promise<void> => {
    for (const [nombre, descripcion] of TIPOS_INSPECCION) {
        await TipoInspeccion.findOrCreate({
            where: { nombre },
            defaults: { nombre, descripcion },
        });
    }

    if (process.env.NODE_ENV !== 'development') return;

    const correo = 'inspector@dominio.com';
    const existing = await User.findOne({ where: { email: { [Op.iLike]: correo } } });
    if (existing) return;

    await User.create({
        nombre: 'Elvis Joel',
        apellido: 'Chang Salazar',
        email: correo,
        usuario: 'inspector',
        contrasena: await bcrypt.hash('1234', 10),
        edad: 25,
        fechaNacimiento: '2001-01-10',
        telefono: '55554444',
        rol: 'censista',
        cargo: 'Inspector General',
        zonaAsignada: 'Zona Central',
        carneUltimos4: '2180',
    });
};
