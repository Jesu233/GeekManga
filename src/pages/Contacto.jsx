import { useState } from 'react';
import { Link } from 'react-router';
import { PATHS } from '../routes/paths';
import { validarContacto } from '../services/validaciones';

const FORM_VACIO = { nombre: '', email: '', comentario: '' };

function Contacto() {
    // Estados para los campos, sus errores y el mensaje general
    const [formData, setFormData] = useState(FORM_VACIO);
    const [errores, setErrores] = useState({});
    const [alerta, setAlerta] = useState(null);

    // Actualiza el campo y quita su error mientras el usuario corrige
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errores[name]) setErrores({ ...errores, [name]: null });
    };

    const handleSubmit = (e) => {
        e.preventDefault(); // Evita que la página se recargue

        const nuevosErrores = validarContacto(formData);
        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length) {
            setAlerta({ tipo: 'alert-danger', texto: 'Revisa los campos marcados en rojo.' });
            return;
        }

        // El mensaje queda validado; la tienda no guarda los mensajes en el backend (ver ERS, alcance).
        setAlerta({ tipo: 'alert-success', texto: '¡Mensaje enviado con éxito! Te responderemos a la brevedad.' });
        setFormData(FORM_VACIO);
    };

    const clase = (name) => `form-control bg-dark text-light ${errores[name] ? 'is-invalid' : ''}`;

    return (
        <main className="container my-5">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to={PATHS.HOME}>Home</Link></li>
                    <li className="breadcrumb-item active">Contacto</li>
                </ol>
            </nav>

            <h1 className="text-center mb-4">Contáctanos</h1>
            <p className="text-center text-muted mb-5">
                ¿Tienes dudas, sugerencias o algún problema con tu pedido? Escríbenos y te responderemos a la brevedad.
            </p>

            <form
                id="formContacto"
                onSubmit={handleSubmit}
                noValidate
                className="bg-dark p-4 my-4 rounded shadow-sm mx-auto border border-secondary"
                style={{ maxWidth: '720px' }}
            >
                {alerta && (
                    <div className={`alert ${alerta.tipo}`} role={alerta.tipo === 'alert-danger' ? 'alert' : 'status'}>
                        {alerta.texto}
                    </div>
                )}

                <div className="mb-3">
                    <label htmlFor="nombre" className="form-label text-light">Nombre completo</label>
                    <input
                        type="text"
                        id="nombre"
                        name="nombre"
                        maxLength="100"
                        autoComplete="name"
                        className={clase('nombre')}
                        value={formData.nombre}
                        onChange={handleChange}
                    />
                    {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
                </div>

                <div className="mb-3">
                    <label htmlFor="email" className="form-label text-light">Correo (opcional)</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        maxLength="100"
                        autoComplete="email"
                        placeholder="nombre@gmail.com"
                        aria-describedby="email-ayuda"
                        className={clase('email')}
                        value={formData.email}
                        onChange={handleChange}
                    />
                    <div id="email-ayuda" className="form-text text-secondary">Correo @duoc.cl, @profesor.duoc.cl o @gmail.com.</div>
                    {errores.email && <div className="invalid-feedback">{errores.email}</div>}
                </div>

                <div className="mb-3">
                    <label htmlFor="comentario" className="form-label text-light">Mensaje</label>
                    <textarea
                        id="comentario"
                        name="comentario"
                        maxLength="500"
                        rows="4"
                        aria-describedby="comentario-contador"
                        className={clase('comentario')}
                        value={formData.comentario}
                        onChange={handleChange}
                    ></textarea>
                    <div id="comentario-contador" className="form-text text-secondary text-end">
                        {formData.comentario.length}/500 caracteres
                    </div>
                    {errores.comentario && <div className="invalid-feedback d-block">{errores.comentario}</div>}
                </div>

                <button id="btnEnviarContacto" type="submit" className="btn btn-warning btn-lg w-100">
                    Enviar mensaje
                </button>
            </form>
        </main>
    );
}

export default Contacto;
