
import { Link } from 'react-router'; 

function Nosotros() {
    return (
        <main className="container my-5">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    
                    <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                    <li className="breadcrumb-item active">Nosotros</li>
                </ol>
            </nav>

            <section className="text-center mb-5">
                <h1>¿Quiénes somos?</h1>
                
                <p className="lead mx-auto" style={{ maxWidth: '720px' }}>
                    Geek&Manga nace de la pasión por el manga, los cómics y la cultura geek.
                    Somos una tienda online pensada para coleccionistas y fanáticos que buscan
                    ediciones de calidad, figuras coleccionables y artículos originales, con
                    despacho a todo Chile y una comunidad que comparte el mismo amor por estas historias.
                </p>
            </section>

            <section className="mb-5">
                <h2 className="text-center mb-4">Lo que nos inspira</h2>
                <div className="mx-auto" style={{ maxWidth: '800px' }}>
                    {/* Video embebido de YouTube; ratio de Bootstrap lo mantiene en 16:9 en cualquier pantalla */}
                    <div className="ratio ratio-16x9 shadow rounded overflow-hidden">
                        <iframe
                            src="https://www.youtube.com/embed/zVgKnfN9i34"
                            title="Naruto Shippuden Opening 16 | Silhouette by KANA-BOON"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                        ></iframe>
                    </div>
                </div>
            </section>

            <section>
                <h2 className="text-center mb-4">El equipo de desarrollo</h2>
                <p className="text-center text-muted mb-4">
                    Geek&Manga es un proyecto desarrollado por estudiantes de Duoc UC.
                </p>
                <div className="row row-cols-1 row-cols-md-3 g-4">
                    <div className="col">
                        <div className="card-equipo">
                            <h5 className="mb-0">Yuler Campos</h5>
                            <p className="text-muted">Desarrollador Full Stack</p>
                        </div>
                    </div>
                    <div className="col">
                        <div className="card-equipo">
                            <h5 className="mb-0">Matias Caro</h5>
                            <p className="text-muted">Desarrollador Full Stack</p>
                        </div>
                    </div>
                    <div className="col">
                        <div className="card-equipo">
                            <h5 className="mb-0">Maria Jesus Silva</h5>
                            <p className="text-muted">Desarrolladora Full Stack</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Nosotros;
