import { Fragment, useState } from 'react';
import { Link, useLocation } from 'react-router';
import EncabezadoAdmin from '../components/EncabezadoAdmin';
import EstadoCarga from '../components/EstadoCarga';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { listarProductos, eliminarProducto } from '../services/productoService';
import { mensajeDeError } from '../services/api';
import { formatoPrecio, imagenProducto, nombreCategoria, precioVigente, enStockCritico } from '../services/formato';
import { ROLES } from '../services/roles';
import { PATHS } from '../routes/paths';

// ADMIN y VENDEDOR pueden ver el listado y el detalle de cada producto;
// solo ADMIN ve los botones para editar y eliminar
function AdminListadoProductos() {
    const { tieneRol } = useAuth();
    const esAdmin = tieneRol(ROLES.ADMIN);
    const location = useLocation();

    const { datos: productos, cargando, error, recargar } = useApi(listarProductos);
    const [mensaje, setMensaje] = useState(location.state?.mensaje ? { tipo: 'success', texto: location.state.mensaje } : null);
    const [abierto, setAbierto] = useState(null); // id del producto con el detalle desplegado

    const handleEliminar = async (prod) => {
        if (!window.confirm(`¿Seguro que quieres eliminar "${prod.producto}"?`)) return;
        try {
            await eliminarProducto(prod.id);
            setMensaje({ tipo: 'success', texto: 'Producto eliminado.' });
            recargar();
        } catch (err) {
            setMensaje({ tipo: 'danger', texto: mensajeDeError(err, 'No se pudo eliminar el producto.') });
        }
    };

    return (
        <>
            <EncabezadoAdmin />

            <main className="container-fluid bg-dark text-light py-4">
                <div className="container">
                    <nav aria-label="breadcrumb" className="mb-3">
                        <ol className="breadcrumb mb-0">
                            <li className="breadcrumb-item">
                                <Link to={PATHS.ADMIN} className="text-warning text-decoration-none">Home Admin</Link>
                            </li>
                            <li className="breadcrumb-item active text-light" aria-current="page">Listado</li>
                        </ol>
                    </nav>

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <h1 className="mb-0">Lista de productos</h1>
                        {esAdmin && (
                            <Link to={PATHS.ADMIN_AGREGAR_PRODUCTO} className="btn btn-warning fw-bold">
                                Agregar un producto
                            </Link>
                        )}
                    </div>

                    {mensaje && <div className={`alert alert-${mensaje.tipo}`} role={mensaje.tipo === 'danger' ? 'alert' : 'status'}>{mensaje.texto}</div>}

                    <EstadoCarga cargando={cargando && !productos} error={error} onReintentar={recargar} texto="Cargando productos..." />

                    {productos && (
                        <div className="table-responsive rounded border border-secondary">
                            <table className="table table-dark table-striped align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Imagen</th>
                                        <th>Código</th>
                                        <th>Producto</th>
                                        <th>Categoría</th>
                                        <th>Precio</th>
                                        <th>Stock</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map((prod) => {
                                        const stockBajo = enStockCritico(prod);
                                        const verDetalle = abierto === prod.id;
                                        return (
                                            <Fragment key={prod.id}>
                                            <tr>
                                                <td>
                                                    <img src={imagenProducto(prod)} alt={prod.producto} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '5px' }} />
                                                </td>
                                                <td>{prod.codigo}</td>
                                                <td>
                                                    {prod.producto}
                                                    <div className="small text-secondary">{prod.marca}</div>
                                                </td>
                                                <td>{nombreCategoria(prod)}</td>
                                                <td>
                                                    {formatoPrecio(precioVigente(prod))}
                                                    {prod.oferta && <span className="badge bg-danger ms-1">Oferta</span>}
                                                </td>
                                                <td>
                                                    <span className={stockBajo ? 'badge bg-warning text-dark' : ''} title={stockBajo ? `Stock crítico: ${prod.stockCritico}` : undefined}>
                                                        {prod.stock}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            onClick={() => setAbierto(verDetalle ? null : prod.id)}
                                                            className="btn btn-outline-light btn-sm"
                                                            aria-expanded={verDetalle}
                                                        >
                                                            {verDetalle ? 'Ocultar' : 'Ver detalle'}
                                                        </button>
                                                        {esAdmin && (
                                                            <>
                                                                <Link to={PATHS.ADMIN_EDITAR_PRODUCTO(prod.id)} className="btn btn-warning btn-sm">Editar</Link>
                                                                <button onClick={() => handleEliminar(prod)} className="btn btn-danger btn-sm">Eliminar</button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                            {verDetalle && (
                                                <tr>
                                                    <td colSpan={7}>
                                                        <div className="row g-3 p-2" aria-label={`Detalle de ${prod.producto}`}>
                                                            <div className="col-md-2 text-center">
                                                                <img src={imagenProducto(prod)} alt={prod.producto} className="img-fluid rounded" style={{ maxHeight: '140px' }} />
                                                            </div>
                                                            <div className="col-md-10">
                                                                <h5 className="text-warning mb-2">{prod.producto}</h5>
                                                                <p className="mb-2">{prod.descripcion || 'Sin descripción.'}</p>
                                                                <dl className="row small mb-0">
                                                                    <dt className="col-sm-3">Código</dt><dd className="col-sm-9">{prod.codigo}</dd>
                                                                    <dt className="col-sm-3">Marca</dt><dd className="col-sm-9">{prod.marca}</dd>
                                                                    <dt className="col-sm-3">Categoría</dt><dd className="col-sm-9">{nombreCategoria(prod)}</dd>
                                                                    <dt className="col-sm-3">Precio normal</dt><dd className="col-sm-9">{formatoPrecio(prod.precio)}</dd>
                                                                    <dt className="col-sm-3">Precio de oferta</dt><dd className="col-sm-9">{prod.oferta ? formatoPrecio(prod.precioOferta) : 'Sin oferta'}</dd>
                                                                    <dt className="col-sm-3">Stock / stock crítico</dt>
                                                                    <dd className="col-sm-9">{prod.stock} / {prod.stockCritico ?? 'no definido'}</dd>
                                                                </dl>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                            </Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {productos && (
                        <p className="small text-secondary mt-2">
                            <span className="badge bg-warning text-dark">n</span> = stock igual o bajo el stock crítico.
                        </p>
                    )}
                </div>
            </main>
        </>
    );
}

export default AdminListadoProductos;
