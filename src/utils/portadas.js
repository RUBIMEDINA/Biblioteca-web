import portadaCleanCode from '../images/cleancode.jpg';
import portadaPragmatic from '../images/thepramatic.jpg';
import portadaCien from '../images/cien.jpg';
import portadaDesign from '../images/thedesign.jpg';
import portadaDont from '../images/dont.jpg';
import portadaJavaScript from '../images/java.jpg';
import portadaLean from '../images/thelean.png';
import portadaAlquimista from '../images/algo.jpg';
import portadaPredeterminada from '../images/portada-prueba.jpg'; 
import portada1984 from '../images/1984.jpg';
import portadaMicroservicios from '../images/microservicios.jpg';
import portadaRedesKurose from '../images/redes-kurose.jpg';
import portadaRedesTanenbaum from '../images/redes-tanenbaum.jpg';
import portadaBasesDatos from '../images/bases-datos.jpg';
import portadaPatrones from '../images/patrones-diseno.jpg';
import portadaJavaEficaz from '../images/java-eficaz.jpg';
import portadaLearningReact from '../images/learning-react.jpg';
import portadaMatematicas from '../images/matematicas-discretas.jpg';
import portadaMongo from '../images/mongodb.jpg';
import portadaPedroParamo from '../images/pedro-paramo.jpg';
import portadaPoesia from '../images/poesia-completa.jpg';
import portadaArbolDiana from '../images/arbol-de-diana.jpg';
import portadaYaNoSera from '../images/ya-no-sera.jpg';
import portadaLunaPluton from '../images/luna-de-pluton-2.jpg';
import portadaPrincipito from '../images/el-principito.jpg';

const normalizar = (texto = '') =>
  texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const portadas = {
  'clean code': portadaCleanCode,
  'codigo limpio': portadaCleanCode,
  'codigo limpio (edicion revisada)': portadaCleanCode,
  'the pragmatic programmer': portadaPragmatic,
  'el programador pragmatico': portadaPragmatic,
  'cien anos de soledad': portadaCien,
  'the design of everyday things': portadaDesign,
  "don't make me think": portadaDont,
  'eloquent javascript': portadaJavaScript,
  'javascript elocuente': portadaJavaScript,
  'the lean startup': portadaLean,
  'el alquimista': portadaAlquimista,
  'introduction to algorithms': portadaAlquimista,
  'introduccion a los algoritmos': portadaAlquimista,
  '1984': portada1984,
  'creacion de microservicios': portadaMicroservicios,
  'construyendo microservicios': portadaMicroservicios,
  'redes informaticas: un enfoque de arriba hacia abajo': portadaRedesKurose,
  'redes informaticas': portadaRedesTanenbaum,
  'conceptos de sistemas de bases de datos': portadaBasesDatos,
  'patrones de diseno': portadaPatrones,
  'java eficaz': portadaJavaEficaz,
  'aprendiendo react': portadaLearningReact,
  'learning react': portadaLearningReact,
  'matematicas discretas y sus aplicaciones': portadaMatematicas,
  'mongodb: la guia definitiva': portadaMongo,
  'pedro paramo': portadaPedroParamo,
  'poesia completa': portadaPoesia,
  'arbol de diana': portadaArbolDiana,
  'ya no sera': portadaYaNoSera,
  'luna de pluton 2': portadaLunaPluton,
  'el principito': portadaPrincipito,
};

export const obtenerPortada = (titulo) =>
  portadas[normalizar(titulo)] || portadaPredeterminada; 