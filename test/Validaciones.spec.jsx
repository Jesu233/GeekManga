// Pruebas unitarias de las reglas del Anexo 1 (src/services/validaciones.js)
import {
    validarTexto, validarCorreo, validarPassword, calcularDv, validarRun,
    validarFechaNacimiento, validarEnteroNoNegativo, validarUsuario, validarContacto,
} from '../src/services/validaciones';
import { REGIONES, comunasDe } from '../src/data/regiones';

describe('validarRun', () => {
    it.each(['123456785', '111111111', '444444444', '190110222'])('acepta %s', (run) => {
        expect(validarRun(run)).toBeNull();
    });

    it('acepta la K minúscula como dígito verificador', () => {
        // 10.000.013-K
        expect(calcularDv('10000013')).toBe('K');
        expect(validarRun('10000013k')).toBeNull();
    });

    it('calcula el dígito 0 cuando el resto es 11', () => {
        expect(calcularDv('10000004')).toBe('0');
        expect(validarRun('100000040')).toBeNull();
    });

    it.each([
        ['', 'El RUN es obligatorio'],
        ['12.345.678-5', 'Escribe el RUN sin puntos ni guion (ej. 123456785)'],
        ['12345', 'El RUN debe tener entre 7 y 9 caracteres'],
        ['1234567890', 'El RUN debe tener entre 7 y 9 caracteres'],
        ['12A456785', 'El RUN solo puede tener números y una K al final'],
        ['123456789', 'El RUN no es válido: revisa el dígito verificador'],
    ])('rechaza "%s"', (run, mensaje) => {
        expect(validarRun(run)).toBe(mensaje);
    });
});

describe('validarCorreo y validarPassword', () => {
    it.each(['ana@duoc.cl', 'profe@profesor.duoc.cl', 'Ana@Gmail.com'])('acepta %s', (correo) => {
        expect(validarCorreo(correo)).toBeNull();
    });

    it('rechaza dominios no permitidos, formato inválido y más de 100 caracteres', () => {
        expect(validarCorreo('ana@hotmail.com')).toMatch(/solo se aceptan/i);
        expect(validarCorreo('ana@')).toBe('El formato del correo no es válido');
        expect(validarCorreo(`${'a'.repeat(95)}@gmail.com`)).toBe('El correo no puede superar 100 caracteres');
        expect(validarCorreo('')).toBe('El correo es obligatorio');
        expect(validarCorreo('', { obligatorio: false })).toBeNull();
    });

    it('la contraseña debe tener entre 4 y 10 caracteres', () => {
        expect(validarPassword('abcd')).toBeNull();
        expect(validarPassword('abcdefghij')).toBeNull();
        expect(validarPassword('abc')).toMatch(/entre 4 y 10/);
        expect(validarPassword('abcdefghijk')).toMatch(/entre 4 y 10/);
        expect(validarPassword('')).toBe('La contraseña es obligatoria');
        expect(validarPassword('', { obligatoria: false })).toBeNull();
    });
});

describe('otros campos', () => {
    it('validarTexto controla obligatorio, mínimo y máximo', () => {
        expect(validarTexto('  ', { campo: 'Nombre', obligatorio: true })).toBe('Nombre: campo obligatorio');
        expect(validarTexto('', { campo: 'Descripción' })).toBeNull();
        expect(validarTexto('AB', { campo: 'Código', min: 3 })).toBe('Código: mínimo 3 caracteres');
        expect(validarTexto('x'.repeat(51), { campo: 'Nombre', max: 50 })).toBe('Nombre: máximo 50 caracteres');
    });

    it('la fecha de nacimiento es opcional pero debe ser pasada', () => {
        expect(validarFechaNacimiento('')).toBeNull();
        expect(validarFechaNacimiento('2000-05-10')).toBeNull();
        expect(validarFechaNacimiento('2999-01-01')).toMatch(/anterior a hoy/);
    });

    it('validarEnteroNoNegativo', () => {
        expect(validarEnteroNoNegativo('5', { campo: 'Stock' })).toBeNull();
        expect(validarEnteroNoNegativo('', { campo: 'Stock crítico', obligatorio: false })).toBeNull();
        expect(validarEnteroNoNegativo('', { campo: 'Stock' })).toBe('Stock: campo obligatorio');
        expect(validarEnteroNoNegativo('2.5', { campo: 'Stock' })).toBe('Stock: debe ser un número entero');
        expect(validarEnteroNoNegativo('-1', { campo: 'Stock' })).toBe('Stock: no puede ser negativo');
    });
});

describe('formularios completos', () => {
    const usuario = {
        nombre: 'Ana', apellidos: 'Pérez', run: '123456785', correo: 'ana@duoc.cl', fechaNacimiento: '',
        region: 'Región de Valparaíso', comuna: 'Viña del Mar', direccion: 'Libertad 10', password: 'clave1',
    };

    it('validarUsuario devuelve solo los campos con error', () => {
        expect(validarUsuario(usuario)).toEqual({});
        expect(Object.keys(validarUsuario({ ...usuario, region: '', comuna: '' }))).toEqual(['region', 'comuna']);
        expect(validarUsuario({ ...usuario, password: '' }, { passwordObligatoria: false })).toEqual({});
    });

    it('validarContacto exige nombre y mensaje; el correo es opcional', () => {
        expect(validarContacto({ nombre: 'Ana', email: '', comentario: 'Hola' })).toEqual({});
        expect(Object.keys(validarContacto({ nombre: '', email: 'x@yahoo.com', comentario: '' })))
            .toEqual(['nombre', 'email', 'comentario']);
    });

    it('cada región tiene sus comunas', () => {
        expect(REGIONES).toHaveLength(16);
        expect(REGIONES.reduce((total, r) => total + r.comunas.length, 0)).toBe(346);
        expect(comunasDe('Región del Biobío')).toContain('Concepción');
        expect(comunasDe('')).toEqual([]);
    });
});
