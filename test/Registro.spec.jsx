import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import Registro from '../src/pages/Registro';
import { useAuth } from '../src/context/AuthContext';

vi.mock('../src/context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

const registrarMock = vi.fn();

const renderRegistro = () =>
    render(
        <MemoryRouter>
            <Registro />
        </MemoryRouter>
    );

// Completa el formulario con los datos indicados y pulsa "Registrarse"
const completar = async (user, datos) => {
    const textos = {
        Nombre: datos.nombre,
        Apellidos: datos.apellidos,
        RUN: datos.run,
        'Correo Electrónico': datos.correo,
        Dirección: datos.direccion,
        Contraseña: datos.password,
        'Confirmar Contraseña': datos.confirmar,
    };
    for (const [label, valor] of Object.entries(textos)) {
        if (valor) await user.type(screen.getByLabelText(label), valor);
    }
    if (datos.region) await user.selectOptions(screen.getByLabelText('Región'), datos.region);
    if (datos.comuna) await user.selectOptions(screen.getByLabelText('Comuna'), datos.comuna);
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));
};

const validos = {
    nombre: 'Ana',
    apellidos: 'Pérez',
    run: '123456785',
    correo: 'Ana@Gmail.com',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Providencia',
    direccion: 'Av. Providencia 1234',
    password: 'clave123',
    confirmar: 'clave123',
};

beforeEach(() => {
    registrarMock.mockReset();
    useAuth.mockReturnValue({ registrar: registrarMock });
});

describe('Registro - validaciones', () => {
    it('marca cada campo obligatorio que falta', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { nombre: 'Ana' });

        expect(screen.getByRole('alert')).toHaveTextContent('Revisa los campos marcados en rojo.');
        expect(screen.getByText('Apellidos: campo obligatorio')).toBeInTheDocument();
        expect(screen.getByText('El RUN es obligatorio')).toBeInTheDocument();
        expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument();
        expect(screen.getByText('Selecciona una región', { selector: '.invalid-feedback' })).toBeInTheDocument();
        expect(screen.getByText('Dirección: campo obligatorio')).toBeInTheDocument();
        expect(screen.getByLabelText('Nombre')).not.toHaveClass('is-invalid');
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('rechaza un RUN con puntos o guion', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { ...validos, run: '12.345.67' });

        expect(screen.getByText('Escribe el RUN sin puntos ni guion (ej. 123456785)')).toBeInTheDocument();
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('rechaza un RUN con dígito verificador incorrecto', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { ...validos, run: '123456789' });

        expect(screen.getByText('El RUN no es válido: revisa el dígito verificador')).toBeInTheDocument();
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('solo acepta correos de los dominios permitidos', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { ...validos, correo: 'ana@hotmail.com' });

        expect(screen.getByText(/solo se aceptan correos @duoc\.cl/i)).toBeInTheDocument();
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('exige una contraseña de 4 a 10 caracteres', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { ...validos, password: 'abc', confirmar: 'abc' });

        expect(screen.getByText('La contraseña debe tener entre 4 y 10 caracteres')).toBeInTheDocument();
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('valida que las contraseñas coincidan', async () => {
        const user = userEvent.setup();
        renderRegistro();

        await completar(user, { ...validos, confirmar: 'otra123' });

        expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
        expect(registrarMock).not.toHaveBeenCalled();
    });

    it('la comuna depende de la región elegida', async () => {
        const user = userEvent.setup();
        renderRegistro();

        expect(screen.getByLabelText('Comuna')).toBeDisabled();
        await user.selectOptions(screen.getByLabelText('Región'), 'Región de Valparaíso');

        expect(screen.getByLabelText('Comuna')).toBeEnabled();
        expect(screen.getByRole('option', { name: 'Viña del Mar' })).toBeInTheDocument();
        expect(screen.queryByRole('option', { name: 'Providencia' })).not.toBeInTheDocument();
    });
});

describe('Registro - conexión con el backend', () => {
    it('envía los datos al backend con el correo normalizado', async () => {
        const user = userEvent.setup();
        registrarMock.mockResolvedValue({ nombre: 'Ana', rol: 'USER' });
        renderRegistro();

        await completar(user, validos);

        expect(registrarMock).toHaveBeenCalledWith({
            nombre: 'Ana',
            apellidos: 'Pérez',
            run: '123456785',
            correo: 'ana@gmail.com',
            password: 'clave123',
            fechaNacimiento: null,
            region: 'Región Metropolitana de Santiago',
            comuna: 'Providencia',
            direccion: 'Av. Providencia 1234',
        });
        expect(await screen.findByRole('status')).toHaveTextContent('¡Cuenta creada con éxito!');
    });

    it('muestra el mensaje del backend cuando el correo ya existe (409)', async () => {
        const user = userEvent.setup();
        registrarMock.mockRejectedValue({
            response: { status: 409, data: { mensaje: 'El correo ana@gmail.com ya está registrado' } },
        });
        renderRegistro();

        await completar(user, validos);

        expect(await screen.findByRole('alert')).toHaveTextContent('El correo ana@gmail.com ya está registrado');
    });

    it('muestra bajo cada campo los errores que devuelve el backend (400)', async () => {
        const user = userEvent.setup();
        registrarMock.mockRejectedValue({
            response: { status: 400, data: { mensaje: 'Revisa los campos', campos: { nombre: 'Nombre demasiado largo' } } },
        });
        renderRegistro();

        await completar(user, validos);

        expect(await screen.findByText('Nombre demasiado largo')).toBeInTheDocument();
        expect(screen.getByLabelText('Nombre')).toHaveClass('is-invalid');
    });
});
