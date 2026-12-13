// Conversión y validación entre el formulario de producto y el JSON del backend
import { IMAGEN_POR_DEFECTO } from './formato';
import { validarEnteroNoNegativo, validarTexto } from './validaciones';

// Imágenes disponibles en /public/images
export const IMAGENES_DISPONIBLES = [
    '/images/onepiece.jpg',
    '/images/naruto.jpg',
    '/images/spiderman.jpg',
    '/images/berserk.jpg',
    '/images/manga.jpeg',
    '/images/vol1-223.jpeg',
    '/images/gogos.jpg',
];

export const PRODUCTO_VACIO = {
    codigo: '',
    producto: '',
    precio: '',
    marca: '',
    stock: '',
    stockCritico: '',
    categoriaId: '',
    oferta: false,
    precioOferta: '',
    descripcion: '',
    urlFoto: IMAGEN_POR_DEFECTO,
};

/** Producto del backend -> valores del formulario */
export const productoAFormulario = (p) => ({
    codigo: p.codigo ?? '',
    producto: p.producto ?? '',
    precio: p.precio ?? '',
    marca: p.marca ?? '',
    stock: p.stock ?? '',
    stockCritico: p.stockCritico ?? '',
    categoriaId: p.categoria?.categoriaId ?? '',
    oferta: Boolean(p.oferta),
    precioOferta: p.precioOferta ?? '',
    descripcion: p.descripcion ?? '',
    urlFoto: p.urlFoto || IMAGEN_POR_DEFECTO,
});

/** Valores del formulario -> JSON que espera el backend */
export const formularioAProducto = (f) => ({
    codigo: f.codigo.trim(),
    producto: f.producto.trim(),
    precio: Number(f.precio),
    marca: f.marca.trim(),
    stock: Number(f.stock),
    stockCritico: f.stockCritico === '' ? null : Number(f.stockCritico),
    oferta: f.oferta,
    precioOferta: f.oferta && f.precioOferta !== '' ? Number(f.precioOferta) : null,
    descripcion: f.descripcion.trim() || null,
    urlFoto: f.urlFoto.trim() || null,
    categoria: { categoriaId: Number(f.categoriaId) },
});

/**
 * Reglas del cliente (Anexo 1), las mismas que valida el backend, para avisar antes de enviar.
 * El precio es un entero porque los pesos chilenos (CLP) no usan decimales.
 */
export const validarProducto = (f) => {
    const errores = {
        codigo: validarTexto(f.codigo, { campo: 'Código', obligatorio: true, min: 3, max: 50 }),
        producto: validarTexto(f.producto, { campo: 'Nombre', obligatorio: true, max: 100 }),
        marca: validarTexto(f.marca, { campo: 'Marca', obligatorio: true, max: 100 }),
        precio: validarEnteroNoNegativo(f.precio, { campo: 'Precio' }),
        stock: validarEnteroNoNegativo(f.stock, { campo: 'Stock' }),
        stockCritico: validarEnteroNoNegativo(f.stockCritico, { campo: 'Stock crítico', obligatorio: false }),
        categoria: f.categoriaId ? null : 'Selecciona una categoría',
        descripcion: validarTexto(f.descripcion, { campo: 'Descripción', max: 500 }),
        urlFoto: f.urlFoto.length > 255 ? 'La ruta de la imagen es demasiado larga' : null,
    };
    if (f.oferta) {
        if (f.precioOferta === '') errores.precioOferta = 'Ingresa el precio de oferta';
        else if (Number(f.precioOferta) >= Number(f.precio)) errores.precioOferta = 'Debe ser menor al precio normal';
    }
    return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
};
