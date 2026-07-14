import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

function App() {
  const [personas, setPersonas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [vista, setVista] = useState('lista')
  const [nombre, setNombre] = useState('')
  const [edad, setEdad] = useState('')
  const [personaEditando, setPersonaEditando] = useState(null)
  const [errorFormulario, setErrorFormulario] = useState(null)

  async function cargarPersonas() {
    setCargando(true)
    setError(null)

    const { data, error } = await supabase
      .from('tabla01')
      .select('id, created_at, nombre, edad')
      .order('id', { ascending: true })

    if (error) {
      setError('Ocurrió un error al cargar los datos.')
    } else {
      setPersonas(data)
    }

    setCargando(false)
  }

  useEffect(() => {
    cargarPersonas()
  }, [])

  function validarFormulario() {
    if (nombre.trim() === '') {
      setErrorFormulario('El nombre no puede estar vacío.')
      return false
    }

    if (edad === '' || Number.isNaN(Number(edad)) || Number(edad) <= 0) {
      setErrorFormulario('La edad debe tener un valor válido.')
      return false
    }

    return true
  }

  function mostrarFormularioCrear() {
    setNombre('')
    setEdad('')
    setPersonaEditando(null)
    setErrorFormulario(null)
    setVista('crear')
  }

  function mostrarFormularioEditar(persona) {
    setNombre(persona.nombre || '')
    setEdad(persona.edad || '')
    setPersonaEditando(persona)
    setErrorFormulario(null)
    setVista('editar')
  }

  function cancelarFormulario() {
    setNombre('')
    setEdad('')
    setPersonaEditando(null)
    setErrorFormulario(null)
    setVista('lista')
  }

  async function crearPersona(event) {
    event.preventDefault()
    setErrorFormulario(null)

    if (!validarFormulario()) {
      return
    }

    const { error } = await supabase
      .from('tabla01')
      .insert({ nombre: nombre.trim(), edad: Number(edad) })

    if (error) {
      setErrorFormulario('Ocurrió un error al guardar el registro.')
      return
    }

    await cargarPersonas()
    cancelarFormulario()
  }

  async function guardarCambios(event) {
    event.preventDefault()
    setErrorFormulario(null)

    if (!validarFormulario()) {
      return
    }

    const { error } = await supabase
      .from('tabla01')
      .update({ nombre: nombre.trim(), edad: Number(edad) })
      .eq('id', personaEditando.id)

    if (error) {
      setErrorFormulario('Ocurrió un error al actualizar el registro. Revisa los datos e intenta nuevamente.')
      return
    }

    await cargarPersonas()
    cancelarFormulario()
  }

  if (cargando) {
    return (
      <main className="panel">
        <p className="mensaje">Cargando datos...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="panel">
        <p className="mensaje mensaje-error">{error}</p>
      </main>
    )
  }

  if (vista === 'crear' || vista === 'editar') {
    const esEdicion = vista === 'editar'

    return (
      <main className="panel">
        <section className="encabezado">
          <div>
            <p className="etiqueta">Panel administrativo</p>
            <h1>{esEdicion ? 'Editar registro' : 'Nuevo registro'}</h1>
          </div>
        </section>

        <section className="tarjeta formulario-tarjeta">
          {errorFormulario && <p className="mensaje mensaje-error">{errorFormulario}</p>}

          <form onSubmit={esEdicion ? guardarCambios : crearPersona}>
            <div className="campo">
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                type="text"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="edad">Edad</label>
              <input
                id="edad"
                type="number"
                min="1"
                value={edad}
                onChange={(event) => setEdad(event.target.value)}
                required
              />
            </div>

            <div className="acciones-formulario">
              <button className="boton boton-principal" type="submit">
                {esEdicion ? 'Guardar cambios' : 'Guardar'}
              </button>
              <button className="boton boton-secundario" type="button" onClick={cancelarFormulario}>
                Cancelar
              </button>
            </div>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="panel">
      <section className="encabezado">
        <div>
          <p className="etiqueta">Panel administrativo</p>
          <h1>Datos de Supabase</h1>
          <p className="descripcion">Consulta y administra los registros de tabla01.</p>
        </div>
        <button className="boton boton-principal" type="button" onClick={mostrarFormularioCrear}>
          Nuevo registro
        </button>
      </section>

      <section className="tarjeta">
        {personas.length === 0 ? (
          <p className="mensaje">No hay registros.</p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Edad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {personas.map((persona) => (
                  <tr key={persona.id}>
                    <td>{persona.id}</td>
                    <td>{persona.nombre}</td>
                    <td>{persona.edad}</td>
                    <td>
                      <button
                        className="boton boton-secundario"
                        type="button"
                        onClick={() => mostrarFormularioEditar(persona)}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
