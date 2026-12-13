import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { erroresDeCampos, mensajeDeError } from '../services/api';
import { validarUsuario } from '../services/validaciones';
import SelectorRegionComuna from '../components/SelectorRegionComuna';

const FORM_VACIO = {
    nombre: '',
    apellidos: '',
    run: '',
    correo: '',
    fechaNacimiento: '',
    region: '',
    comuna: '',
    direccion: '',
    password: '',
    confirmarPassword: '',
};

function Registro() {
    const navigate = useNavigate();
    const { registrar } = useAuth();

    // Estado para los campos
    const [formData, setFormData] = useState(FORM_VACIO);
    const [errores, setErrores] = useState({});
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [enviando, setEnviando] = useState(false);

    const actualizar = (cambios) => {
        setFormData((actual) => ({ ...actual, ...cambios }));
        // al corregir un campo se quita su mensaje de error
        const limpios = Object.fromEntries(Object.keys(cambios).map((k) => [k, null]));
        setErrores((actuales) => ({ ...actuales, ...limpios }));
    };

    const handleChange = (e) => actualizar({ [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setExito('');

        // 1. Validaciones del cliente (las mismas reglas que valida el backend)
        const nuevosErrores = validarUsuario(formData);
        if (formData.password !== formData.confirmarPassword) {
            nuevosErrores.confirmarPassword = 'Las contraseñas no coinciden';
        }
        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length) {
            setError('Revisa los campos marcados en rojo.');
            return;
        }

        // 2. Registro en el backend: POST /api/v1/auth/registro
        //    El backend crea el usuario con rol USER y devuelve sus tokens (queda logueado).
        setEnviando(true);
        try {
            await registrar({
                nombre: formData.nombre.trim(),
                apellidos: formData.apellidos.trim(),
                run: formData.run.trim().toUpperCase(),
                correo: formData.correo.trim().toLowerCase(),
                password: formData.password,
                fechaNacimiento: formData.fechaNacimiento || null,
                region: formData.region,
                comuna: formData.comuna,
                direccion: formData.direccion.trim(),
            });

            setExito('¡Cuenta creada con éxito! Redirigiendo a la tienda...');
            setTimeout(() => navigate('/'), 1500);
        } catch (err) {
            const campos = erroresDeCampos(err);
            setErrores(campos);
            setError(Object.keys(campos).length
                ? 'Revisa los campos marcados en rojo.'
                : mensajeDeError(err, 'No se pudo crear la cuenta.'));
        } finally {
            setEnviando(false);
        }
    };

    // Campo de texto con su etiqueta, ayuda y mensaje de error bajo el campo
    const campo = (name, label, props = {}) => (
        <div className={props.col ?? 'mb-3'}>
            <label htmlFor={name} className="form-label text-light">{label}</label>
            <input
                id={name}
                name={name}
                type={props.type ?? 'text'}
                maxLength={props.maxLength}
                placeholder={props.placeholder}
                autoComplete={props.autoComplete}
                aria-describedby={props.ayuda ? `${name}-ayuda` : undefined}
                className={`form-control bg-dark text-light ${errores[name] ? 'is-invalid' : ''}`}
                value={formData[name]}
                onChange={handleChange}
            />
            {props.ayuda && <div id={`${name}-ayuda`} className="form-text text-secondary">{props.ayuda}</div>}
            {errores[name] && <div className="invalid-feedback">{errores[name]}</div>}
        </div>
    );

    return (
        <main className="container my-4">
            <nav aria-label="breadcrumb" className="mb-3">
                <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">Registrarse</li>
                </ol>
            </nav>

            <div className="container-registrarse">
                <h2 className="text-center mb-4">Crear una cuenta</h2>

                <form onSubmit={handleSubmit} noValidate className="bg-dark p-4 rounded shadow-sm mx-auto border border-secondary" style={{ maxWidth: '700px' }}>
                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                    {exito && <div className="alert alert-success" role="status">{exito}</div>}

                    <div className="row">
                        {campo('nombre', 'Nombre', { col: 'col-md-6 mb-3', maxLength: 50, autoComplete: 'given-name' })}
                        {campo('apellidos', 'Apellidos', { col: 'col-md-6 mb-3', maxLength: 100, autoComplete: 'family-name' })}
                    </div>

                    <div className="row">
                        {campo('run', 'RUN', {
                            col: 'col-md-6 mb-3', maxLength: 9, placeholder: '123456785',
                            ayuda: 'Sin puntos ni guion, con dígito verificador.',
                        })}
                        {campo('fechaNacimiento', 'Fecha de nacimiento (opcional)', { col: 'col-md-6 mb-3', type: 'date', autoComplete: 'bday' })}
                    </div>

                    {campo('correo', 'Correo Electrónico', {
                        type: 'email', maxLength: 100, autoComplete: 'email', placeholder: 'nombre@gmail.com',
                        ayuda: 'Se aceptan correos @duoc.cl, @profesor.duoc.cl y @gmail.com.',
                    })}

                    <SelectorRegionComuna
                        region={formData.region}
                        comuna={formData.comuna}
                        onChange={actualizar}
                        errores={errores}
                        prefijo="registro"
                        claseCampo="bg-dark text-light"
                        claseEtiqueta="text-light"
                    />

                    {campo('direccion', 'Dirección', { maxLength: 300, autoComplete: 'street-address', placeholder: 'Calle y número' })}

                    <div className="row">
                        {campo('password', 'Contraseña', {
                            col: 'col-md-6 mb-3', type: 'password', maxLength: 10, autoComplete: 'new-password',
                            ayuda: 'Entre 4 y 10 caracteres.',
                        })}
                        {campo('confirmarPassword', 'Confirmar Contraseña', { col: 'col-md-6 mb-3', type: 'password', maxLength: 10, autoComplete: 'new-password' })}
                    </div>

                    <button type="submit" className="btn btn-warning btn-lg w-100 mt-3" disabled={enviando}>
                        {enviando ? 'Creando cuenta...' : 'Registrarse'}
                    </button>

                    <p className="text-light mt-3 mb-0 text-center">
                        ¿Ya tienes cuenta? <Link to="/login" className="text-warning">Inicia sesión aquí</Link>
                    </p>
                </form>
            </div>
        </main>
    );
}

export default Registro;
