import { REGIONES, comunasDe } from '../data/regiones';

/**
 * Par de listas Región / Comuna. Al cambiar la región se cargan solo sus comunas
 * y se limpia la comuna elegida (regla del cliente del Anexo 1).
 *
 * Props:
 *  - region, comuna: valores actuales
 *  - onChange(cambios): recibe { region, comuna } con los valores nuevos
 *  - errores: { region, comuna } con los mensajes a mostrar
 *  - prefijo: prefijo de los id de los campos (para tener varios formularios en la app)
 *  - claseCampo: clases extra de los <select> (por ejemplo para el tema oscuro)
 */
function SelectorRegionComuna({ region, comuna, onChange, errores = {}, prefijo = 'usuario', claseCampo = '', claseEtiqueta = '' }) {
    const comunas = comunasDe(region);

    return (
        <div className="row">
            <div className="col-md-6 mb-3">
                <label htmlFor={`${prefijo}-region`} className={`form-label ${claseEtiqueta}`}>Región</label>
                <select
                    id={`${prefijo}-region`}
                    name="region"
                    className={`form-select ${claseCampo} ${errores.region ? 'is-invalid' : ''}`}
                    value={region}
                    onChange={(e) => onChange({ region: e.target.value, comuna: '' })}
                >
                    <option value="">Selecciona una región</option>
                    {REGIONES.map((r) => <option key={r.nombre} value={r.nombre}>{r.nombre}</option>)}
                </select>
                {errores.region && <div className="invalid-feedback">{errores.region}</div>}
            </div>
            <div className="col-md-6 mb-3">
                <label htmlFor={`${prefijo}-comuna`} className={`form-label ${claseEtiqueta}`}>Comuna</label>
                <select
                    id={`${prefijo}-comuna`}
                    name="comuna"
                    className={`form-select ${claseCampo} ${errores.comuna ? 'is-invalid' : ''}`}
                    value={comuna}
                    onChange={(e) => onChange({ region, comuna: e.target.value })}
                    disabled={!region}
                >
                    <option value="">{region ? 'Selecciona una comuna' : 'Primero elige una región'}</option>
                    {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errores.comuna && <div className="invalid-feedback">{errores.comuna}</div>}
            </div>
        </div>
    );
}

export default SelectorRegionComuna;
