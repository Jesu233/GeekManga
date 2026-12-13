// Reglas de validación del cliente (Anexo 1 del encargo), compartidas por los formularios.
// Cada función devuelve el mensaje de error, o null si el dato es válido.
// El backend aplica las mismas reglas, así que un dato inválido nunca llega a la base de datos.

export const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];
export const MENSAJE_DOMINIO = 'Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com';

/** Texto obligatorio u opcional con un largo máximo (y mínimo opcional). Ej.: "Nombre: máximo 50 caracteres". */
export const validarTexto = (valor, { campo, obligatorio = false, max, min }) => {
    const texto = (valor ?? '').trim();
    if (!texto) return obligatorio ? `${campo}: campo obligatorio` : null;
    if (min && texto.length < min) return `${campo}: mínimo ${min} caracteres`;
    if (max && texto.length > max) return `${campo}: máximo ${max} caracteres`;
    return null;
};

/** Correo de máximo 100 caracteres y solo de los dominios permitidos. */
export const validarCorreo = (correo, { obligatorio = true } = {}) => {
    const valor = (correo ?? '').trim().toLowerCase();
    if (!valor) return obligatorio ? 'El correo es obligatorio' : null;
    if (valor.length > 100) return 'El correo no puede superar 100 caracteres';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return 'El formato del correo no es válido';
    if (!DOMINIOS_PERMITIDOS.some((d) => valor.endsWith(d))) return MENSAJE_DOMINIO;
    return null;
};

/** Contraseña de 4 a 10 caracteres. */
export const validarPassword = (password, { obligatoria = true } = {}) => {
    if (!password) return obligatoria ? 'La contraseña es obligatoria' : null;
    if (password.length < 4 || password.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres';
    return null;
};

/** Dígito verificador del RUN chileno (algoritmo módulo 11): "12345678" -> "5". */
export const calcularDv = (cuerpo) => {
    let suma = 0;
    let multiplicador = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    const resto = 11 - (suma % 11);
    if (resto === 11) return '0';
    if (resto === 10) return 'K';
    return String(resto);
};

/** RUN sin puntos ni guion (ej. 123456785), de 7 a 9 caracteres y con dígito verificador correcto. */
export const validarRun = (run) => {
    const valor = (run ?? '').trim().toUpperCase();
    if (!valor) return 'El RUN es obligatorio';
    if (/[.-]/.test(valor)) return 'Escribe el RUN sin puntos ni guion (ej. 123456785)';
    if (valor.length < 7 || valor.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres';
    if (!/^\d+[\dK]$/.test(valor)) return 'El RUN solo puede tener números y una K al final';
    if (calcularDv(valor.slice(0, -1)) !== valor.slice(-1)) return 'El RUN no es válido: revisa el dígito verificador';
    return null;
};

/** Fecha de nacimiento opcional; si viene, debe ser anterior a hoy. */
export const validarFechaNacimiento = (fecha) => {
    if (!fecha) return null;
    const hoy = new Date().toISOString().slice(0, 10);
    return fecha < hoy ? null : 'La fecha de nacimiento debe ser anterior a hoy';
};

/** Número entero mayor o igual a 0 (stock y stock crítico). */
export const validarEnteroNoNegativo = (valor, { campo, obligatorio = true }) => {
    if (valor === '' || valor === null || valor === undefined) return obligatorio ? `${campo}: campo obligatorio` : null;
    const numero = Number(valor);
    if (!Number.isInteger(numero)) return `${campo}: debe ser un número entero`;
    if (numero < 0) return `${campo}: no puede ser negativo`;
    return null;
};

/**
 * Valida los datos de un usuario (registro y panel de administración).
 * Devuelve un objeto { campo: mensaje } solo con los campos que tienen error.
 */
export const validarUsuario = (datos, { passwordObligatoria = true } = {}) => {
    const errores = {
        nombre: validarTexto(datos.nombre, { campo: 'Nombre', obligatorio: true, max: 50 }),
        apellidos: validarTexto(datos.apellidos, { campo: 'Apellidos', obligatorio: true, max: 100 }),
        run: validarRun(datos.run),
        correo: validarCorreo(datos.correo),
        fechaNacimiento: validarFechaNacimiento(datos.fechaNacimiento),
        region: datos.region ? null : 'Selecciona una región',
        comuna: datos.comuna ? null : 'Selecciona una comuna',
        direccion: validarTexto(datos.direccion, { campo: 'Dirección', obligatorio: true, max: 300 }),
        password: validarPassword(datos.password, { obligatoria: passwordObligatoria }),
    };
    return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
};

/**
 * Reglas del cliente (Anexo 1) para el formulario de contacto:
 *  - Nombre: obligatorio, máximo 100 caracteres.
 *  - Correo: opcional, máximo 100 caracteres y solo @duoc.cl, @profesor.duoc.cl o @gmail.com.
 *  - Comentario: obligatorio, máximo 500 caracteres.
 */
export const validarContacto = (datos) => {
    const errores = {
        nombre: validarTexto(datos.nombre, { campo: 'Nombre', obligatorio: true, max: 100 }),
        email: validarCorreo(datos.email, { obligatorio: false }),
        comentario: validarTexto(datos.comentario, { campo: 'Mensaje', obligatorio: true, max: 500 }),
    };
    return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
};
