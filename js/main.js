//Constantes y variables
const notaMinima = 3.5
const cantidadMaximaNotas = 10
const aprobado = "Aprobado"
const reprobado = "Reprobado"
const claveListaAlumnos = "lista_alumnos"
const urlDocentesPorCurso = "./data/docentes.json"

//Definición de arreglos
let alumnos = []
let cursosDisponibles = []

//Definiciones de clases
class Alumno {
    static id = 0
    constructor(nombre, apellido, curso, docente, notas) {
        this.id = ++Alumno.id,
            this.nombre = nombre,
            this.apellido = apellido,
            this.curso = curso,
            this.docente = docente,
            this.notas = notas,
            this.promedio = 0.0

    }

    calcularPromedio = () => {

        if (this.notas.length === 0) {
            this.promedio = 0.0
            return this.promedio
        }

        this.promedio = this.notas.reduce((suma, notaActual) => suma + notaActual, 0) / this.notas.length

        return this.promedio
    }

    obtenerEstado = () => {
        return this.calcularPromedio() >= notaMinima ? aprobado : reprobado
    }
}

let formularioRegistro = document.getElementById("form_alumno")
let nombre = document.getElementById("nombre")
let apellido = document.getElementById("apellido")
let curso = document.getElementById("curso")
let docente = document.getElementById("docente")
let cantidadNotas = document.getElementById("cantidad_notas")
let camposNotas = document.getElementById("campos_notas")
let botonAgregarAlumno = document.getElementById("agregar_alumno")
let buscadorAlumno = document.getElementById("buscar_alumno")
let filtroPorCurso = document.getElementById("filtro_por_curso")
let filtroPorEstado = document.getElementById("filtro_por_estado")
let contenedor = document.getElementById("contenedor_alumnos")
let promedios = document.getElementById("promedios_cursos")
let resumen = document.querySelector("#resumen")
let mensaje = document.querySelector("#mensaje")
let avisoRecordatorio = document.querySelector("#avisoRecordatorio")
let contenedorCursos = document.getElementById("cursos_disponibles")

//Storage in localStorage
function historialAlumnos () {
    localStorage.setItem(claveListaAlumnos, JSON.stringify(alumnos))
}

function obtenerAlumnosGuardadosEnElHistorial () {
    const promesa = new Promise ( (resolve, reject) => {
        setTimeout(() => {
                try {
                    resolve (JSON.parse(localStorage.getItem(claveListaAlumnos)) ?? [])
                } catch (error) {
                    reject("Los datos historicos no se pudieron cargar correctamente: " + error)
                }
        }, 3000)

    } )
    return promesa
}

async function cargarHistorial () {
    let listaAlumnosHistorial = await obtenerAlumnosGuardadosEnElHistorial()
    let listaAlumnos = []

    listaAlumnosHistorial.forEach(
        (alumno) => {
            const {nombre, apellido, curso, docente, notas} = alumno
            const alumnoGuardado = new Alumno (nombre, apellido, curso, docente, notas)
            listaAlumnos.push(alumnoGuardado)
        }
    )
    return listaAlumnos

}

// Mostrar/Ocultar mensajes
function mostrarMensajes (textoAEnviar, tipoMensaje) {
    mensaje.innerHTML = 
    `
        <div class = "mensaje ${tipoMensaje}"> ${textoAEnviar }</div>
    `
}

function ocultarMensajes () {
    mensaje.innerHTML = ""
}

function notificarAlUsuario(texto, icono){
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: icono,
        title: texto,
        showConfirmButton: false,
        timer: 3000
    })
}

async function obtenerCursosYDocentes() {
    const rpta = await fetch(urlDocentesPorCurso)

    try {
        if(!rpta.ok) {
            notificarAlUsuario(
                "Error al cargar los cursos y docentes",
                "error"
            )
            return []
        }
        const cursosArchivo = await rpta.json()
        return cursosArchivo
    } catch (error) {
        notificarAlUsuario(
            "Error al cargar los cursos y docentes",
            "error"
        )
        return []
    }
}
function mostrarCursosDisponibles() {
    contenedorCursos.innerHTML = ""
    cursosDisponibles.forEach(
        (cursoDisponible) => {
            contenedorCursos.innerHTML = contenedorCursos.innerHTML +
            `
                <div class = "curso_disponible">
                    <strong> Curso: ${cursoDisponible.curso} </strong>
                    <span> Docente: ${cursoDisponible.docente} </span>
                </div>
            `
        }
    )
}

function cargarListaDesplegableCursos () {
    curso.innerHTML = 
    `
        <option value = ""> Seleccione un curso </option>
    `
    cursosDisponibles.forEach(
        (cursoDisponible) => {
            let opcionCurso = document.createElement("option")
            opcionCurso.value = cursoDisponible.curso
            opcionCurso.innerHTML = cursoDisponible.curso
            curso.appendChild(opcionCurso)
        }
    )
}

function completarDocente() {
    let cursoElegido = cursosDisponibles.find((cursoDisponible) => cursoDisponible.curso === curso.value)
    docente.value = cursoElegido ? cursoElegido.docente : ""
}

//Generar campos para ingresar las notas
function generarCamposNotas () {

    camposNotas.innerHTML = "" //Refresque cada vez que agrego la nota

    if (cantidadNotas.value > cantidadMaximaNotas) {
        mostrarMensajes (
            "La cantidad maxima de notas es: " + cantidadMaximaNotas,
            "error"
        )
        return
    }
    
    for (let i = 1; i <= cantidadNotas.value; i++) {
        let labelNota = document.createElement("label")
        labelNota.innerHTML =  
            `
            Nota ${i} 
            <input type="number" class="input_nota" min="0" max="5" placeholder="0 a 5">
            `

        camposNotas.appendChild(labelNota)
    }

}

//Cargar las notas al arreglo notas de cada  alumno
function cargarNotas () {

    let inputNotas = camposNotas.getElementsByClassName("input_nota")

    let notas = []

    for(const nota of inputNotas) {
        notas.push(parseFloat(nota.value))
    }

    return notas

}

//Filtros

// Por id
function filtrarAlumnoPorId (idAlumno) {
    return alumnos.find((alumno) => alumno.id === idAlumno)
}

// Por nombre o apellido
function filtrarAlumnosPorNombre (listaAlumnos) {

    let nombreAlumno = buscadorAlumno.value.toLowerCase()
    return listaAlumnos.filter((alumno) => (alumno.nombre + " " + alumno.apellido).toLowerCase().includes(nombreAlumno))

}

// Estado
function filtrarAlumnosPorEstado (listaAlumnos) {

    switch(filtroPorEstado.value) {
        case "aprobados" : 
            return listaAlumnos.filter((alumno) => alumno.obtenerEstado() === aprobado)
        case "reprobados" : 
            return listaAlumnos.filter((alumno) => alumno.obtenerEstado() === reprobado)
        default: //Todos
            return listaAlumnos
            
    }

}

//curso
function filtrarAlumnosPorCurso (listaAlumnos) {
    let curso = filtroPorCurso.value
    return curso === "todos" ? listaAlumnos : listaAlumnos.filter((alumno) => alumno.curso === curso)
}

//Obtener alumnos
function obtenerAlumnos () {

    let listaAlumnos = filtrarAlumnosPorNombre(alumnos)
    listaAlumnos = filtrarAlumnosPorCurso(listaAlumnos)
    listaAlumnos = filtrarAlumnosPorEstado(listaAlumnos)

    return listaAlumnos
}

//Cargar cursos a la lista desplegable
function cargarCursos () {

    let cursos = []
    alumnos.forEach(
        (alumno) => {
            let cursoAlumno = alumno.curso
            if (!cursos.includes(cursoAlumno)){ // si no existe curso se agrega
                cursos.push(cursoAlumno)
            }
        }
    )
    return cursos
}

// Resumen de alumnos
function resumenAlumnos () {
    let totalAlumnos = alumnos.length
    let cantidadAlumnosAprobados = alumnos.filter((alumno) => alumno.obtenerEstado() === aprobado).length
    let cantidadAlumnosReprobados = alumnos.filter((alumno) => alumno.obtenerEstado() === reprobado).length

    resumen.innerHTML = 
    `
        <div class = "caja_resumen total_alumnos">      <span> Alumnos    </span>  <strong>${totalAlumnos}              </strong> </div>
        <div class = "caja_resumen alumnos_aprobados">  <span> Aprobados  </span>  <strong>${cantidadAlumnosAprobados}  </strong> </div>
        <div class = "caja_resumen alumnos_reprobados"> <span> Reprobados </span>  <strong>${cantidadAlumnosReprobados} </strong> </div>
    `
}

function promediosPorCurso () {

    promedios.innerHTML = ""
    let cursos = cargarCursos()

    if(cursos.length === 0) {
        promedios.innerHTML = 
        `
        <p class = "lista_vacia">No hay cursos registrados</p>
        `
        return
    }

    cursos.forEach(
        (nombreCurso) => {

            let alumnosDelCurso = alumnos.filter((alumno) => alumno.curso === nombreCurso)
            let sumaPromediosPorAlumno = alumnosDelCurso.reduce( (promedioDelAlumno, alumnoDelCurso) => promedioDelAlumno + alumnoDelCurso.calcularPromedio(), 0)
            
            let promedioCurso = sumaPromediosPorAlumno / alumnosDelCurso.length

            let card = document.createElement("div")    
            card.className = "curso_promedio"     
            card.innerHTML = 
            `
                Curso:             <span> ${nombreCurso} </span>      
                Promedio curso:    <strong> ${promedioCurso} </strong>   
                Cantidad alumnos:  <p> ${alumnosDelCurso.length} </p>        
            `
            promedios.appendChild(card)
        }
    )
}

function cargarFiltroCursos () {

    let cursoSeleccionado = filtroPorCurso.value
    let cursos = cargarCursos()

    filtroPorCurso.innerHTML = 
    `
    <option value = "todos"> Todos los cursos </option>
    `

    cursos.forEach((curso) => {
        let opcionCurso = document.createElement("option")
        opcionCurso.value = curso
        opcionCurso.innerHTML = curso
        filtroPorCurso.appendChild(opcionCurso)
    })

    if (cursos.includes(cursoSeleccionado)) {
        filtroPorCurso.value = cursoSeleccionado
    }

}

function eliminarAlumnoPorId(idAlumno){

    let alumnoAEliminar = filtrarAlumnoPorId(idAlumno)
    alumnos = alumnos.filter((alumno) => alumno.id !== idAlumno)

    historialAlumnos()
    cargarFiltroCursos()
    resumenAlumnos()
    promediosPorCurso()

    notificarAlUsuario(
        "Se elimino a " + alumnoAEliminar.nombre + " " + alumnoAEliminar.apellido,
        "success"
    )

}

async function confirmarEliminacion (alumno) {
    let respuesta = await Swal.fire({
        title: '¿Está seguro de eliminar a ' + alumno.nombre + " " + alumno.apellido + "?",
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#b3261e',
        confirmButtonText: 'Si, Eliminar',
        cancelButtonText: 'Cancelar'
    })

    return respuesta.isConfirmed
}

const listarAlumnos = () => {
    
    contenedor.innerHTML = ""

    let listaAlumnos = obtenerAlumnos()

    if(listaAlumnos.length === 0) {
        contenedor.innerHTML = 
        `
        <li class = "lista_vacia">No hay alumnos agregados al simulador.</li>
        `
        return
    } else {

        listaAlumnos.forEach(
            (alumno) => {

                let estado = alumno.obtenerEstado()
                let claseEstado = estado === reprobado ? "estado_reprobado" : "estado_aprobado"

                let alumnoLi = document.createElement("li")
                alumnoLi.innerHTML =
                `
                <div class = "item_alumno">
                    <p class = "datos_alumno" > <strong>${alumno.nombre} ${alumno.apellido}</strong> - ${alumno.curso} - Docente: ${alumno.docente}</p>
                    <p class = "datos_alumno" > Notas: ${alumno.notas} - Promedio: ${alumno.promedio} - <span class = "${claseEstado}"> ${estado} </span></p>
                    <button type = "button" class = "btn_eliminar"> Eliminar </button>
                </div>
                `

                let botonEliminar = alumnoLi.getElementsByClassName("btn_eliminar")[0]
                botonEliminar.addEventListener("click",
                    async () => {

                        const confirmacion = await confirmarEliminacion(alumno)
                        if (confirmacion) {
                            eliminarAlumnoPorId(alumno.id)
                            listarAlumnos()
                        }
                    }
                )

                contenedor.appendChild(alumnoLi)

            }
        )

    }

}

function refrescarFormulario () {
    cargarFiltroCursos()
    resumenAlumnos()
    promediosPorCurso()
    listarAlumnos()
}

function limpiarFormulario () {
    nombre.value = ""
    apellido.value = ""
    curso.value = ""
    docente.value = ""
    cantidadNotas.value = ""
    camposNotas.innerHTML = ""
}

function cargarAlumnos () {

    let nombreAlumno = nombre.value
    let apellidoAlumno = apellido.value
    let cursoAlumno = curso.value
    let docenteAlumno = docente.value

    if (nombreAlumno === "" || apellidoAlumno === "" || cursoAlumno === "" || docenteAlumno === "") {
        mostrarMensajes ("Complete los campos del formulario por favor", "error")
        return
    }
 
    let notas = cargarNotas()

    if (notas.length === 0) {
        mostrarMensajes("Por favor agreguele notas al alumno", "error")
        return
    }

    let notasValidas = true

    notas.forEach((nota) => {
        if(!(nota >= 0 && nota <= 5)){
            notasValidas = false
        } 
    })

    if(!notasValidas) {
        mostrarMensajes("Recuerde que las notas deben estar entre 0 y 5", "error")
        return
    }

    const alumno = new Alumno(nombreAlumno, apellidoAlumno, cursoAlumno, docenteAlumno, notas)
    alumnos.push(alumno)
    historialAlumnos()

    limpiarFormulario()
    refrescarFormulario(alumno.id)

    notificarAlUsuario(
        "Se agrego a " + alumno.nombre + " " + alumno.apellido,
        "success"
    )

}

function mostrarRecordatorio () {
    let cantidadAlumnosReprobados = alumnos.filter((alumno) => alumno.obtenerEstado() === reprobado).length

    avisoRecordatorio.innerHTML =
    `
        <div class = "mensaje info"> 
            <strong>Recordatorio:</strong> 
            Actualmente hay: ${cantidadAlumnosReprobados} alumnos reprobados.
            <span>Recuerede que la nota minima para aprobar es: ${notaMinima}.</span>
        </div>
    `
}

async function cargarAlumnosGuardados() {
    botonAgregarAlumno.disabled = true
    try{
        mostrarMensajes("Cargando alumnos del historial, por favor espere...", "info")
        
        cursosDisponibles = await obtenerCursosYDocentes()
        alumnos = await cargarHistorial()

        mostrarCursosDisponibles()
        cargarListaDesplegableCursos()

        notificarAlUsuario(
            "Cursos y alumnos cargados con exito",
            "success"
        )
       
    } catch (error) {
        Swal.fire({
            title: 'Error al cargar los datos',
            text: "No se ha podido cargar la información correctamente, vuelva a intentarlo",
            icon : "error"
        })
    } finally {
        ocultarMensajes()
        botonAgregarAlumno.disabled = false
        refrescarFormulario()
    }
}


function iniciarPrograma () {

    //Cargar Alumnos
    botonAgregarAlumno.addEventListener("click", cargarAlumnos)
    nombre.addEventListener("keyup", ocultarMensajes)

    //Cargar Notas
    cantidadNotas.addEventListener("keyup", generarCamposNotas)
    cantidadNotas.addEventListener("change", generarCamposNotas)

    //Filtros
    buscadorAlumno.addEventListener("keyup", () => listarAlumnos())
    filtroPorCurso.addEventListener("change", () => listarAlumnos())
    filtroPorEstado.addEventListener("change", () => listarAlumnos())

    //Completar docente al elegir el curso
    curso.addEventListener("change", completarDocente)


    setTimeout(() => {
        mostrarRecordatorio()
    }, 3000)

    cargarAlumnosGuardados()

}

iniciarPrograma()
