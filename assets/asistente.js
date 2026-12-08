(() => {
  const chat = document.querySelector('.desk-chat');
  const log = chat.querySelector('.desk-log');
  const form = chat.querySelector('form');
  const input = form.elements.consulta;
  const send = form.querySelector('button');
  const options = chat.querySelector('.desk-options');
  const handoff = chat.querySelector('.desk-handoff');
  const projectBrief = document.querySelector('#brief textarea');
  const visitorNotes = [];
  let transferredNotes = '';
  const start = ['Automatizar una tarea', 'Crear un sitio web', 'Diseñar una plataforma', 'Consultar datos con IA'];
  const topics = {
    crm: {
      match: /\bcrm\b|seguimiento comercial|oportunidad(?:es)? de venta/,
      text: 'Un CRM reúne el historial de cada cliente, el responsable y el siguiente paso. En el que estamos desarrollando trabajamos con una bandeja compartida y oportunidades de venta. ¿Cómo llegan las consultas a tu equipo?',
      follow: ['Recibimos mensajes', 'Conectar dos sistemas', '¿Cómo empezamos?'],
      scope: 'por dónde llegan los prospectos, cómo los asignan y qué seguimiento necesita el equipo'
    },
    knowledge: {
      match: /\brags?\b|consultar datos con ia|base[s]? de datos inteligente|buscar en documentos|consultar documentos/,
      text: 'Podemos crear un asistente que busque en tus documentos y cite la fuente al responder. Esta técnica se llama RAG. Para conocer las existencias actuales consultaríamos también el sistema donde se registran los movimientos.',
      follow: ['Conectores MCP', 'Ver entradas y salidas', '¿Cómo empezamos?'],
      scope: 'qué preguntas hace tu equipo, qué fuentes contienen las respuestas y quién tiene permiso para consultarlas'
    },
    tools: {
      match: /\bmcps?\b/,
      text: 'Con MCP podemos dar a un asistente acceso a herramientas concretas. Por ejemplo, consultar el estado de un pedido o preparar una tarea en el CRM. Definimos qué puede leer, qué puede cambiar y qué requiere autorización.',
      follow: ['Consultar datos con IA', '¿Qué se puede dejar en automático?', '¿Cómo empezamos?'],
      scope: 'qué herramientas debe usar el asistente, qué permisos necesita y qué acciones requieren aprobación'
    },
    managed: {
      match: /\bmsps?\b|administrad[oa]s|infraestructura|respaldo|monitoreo|soporte|mantenimiento|nube/,
      text: 'Podemos operar y mantener los sistemas de tu empresa como proveedor de servicios administrados (MSP). Acordamos qué aplicaciones cubrir, qué respaldar y cómo atender las incidencias.',
      follow: ['¿Cuánto cuesta?', '¿Cómo empezamos?'],
      scope: 'qué sistemas están en uso, qué cobertura requieren y cómo atienden hoy las incidencias'
    },
    operations: {
      match: /entradas? y salidas?|que entra|que sale|existencias|stock|tiempo real|inventario|tablero/,
      text: 'Podemos conectar compras, ventas y almacén. Al registrar una entrega, un tablero muestra qué salió, qué queda disponible y qué pedido sigue pendiente. La actualización depende de cuándo llega el movimiento desde el sistema de origen.',
      follow: ['¿Qué se puede dejar en automático?', 'Conectar dos sistemas', '¿Cómo empezamos?'],
      scope: 'dónde se registran los movimientos, con qué frecuencia llegan y qué excepciones debe ver el equipo'
    },
    approvals: {
      match: /dejar en automatico|autonom|aprobaci|autoriza/,
      text: 'Podemos dejar que el sistema ejecute tareas bajo tus reglas, como asignar solicitudes o avisar cuando falte mercancía. Si una operación requiere criterio, el flujo pide aprobación y registra la decisión.',
      follow: ['Ver entradas y salidas', 'Conectores MCP', '¿Cómo empezamos?'],
      scope: 'qué tareas siguen reglas claras, quién aprueba las excepciones y qué decisiones deben quedar registradas'
    },
    automation: {
      match: /automat|repetitiv|proceso|flujo|copiamos|capturamos|capturar|reporte|recordatorio/,
      text: 'Podemos conectar los pasos de una tarea repetitiva. Por ejemplo, cuando entra una solicitud, el sistema puede registrarla, asignarla a una persona y avisarle. ¿En qué herramienta empieza hoy tu proceso?',
      follow: ['Usamos Excel', 'Recibimos mensajes', '¿Cómo empezamos?'],
      scope: 'qué dispara el proceso, qué herramientas intervienen y qué paso requiere aprobación'
    },
    website: {
      match: /sitio|web|pagina|landing|catalogo|presencia digital/,
      text: 'Podemos crear un sitio para presentar tus servicios y facilitar que un visitante dé el siguiente paso. ¿Quieres recibir consultas, mostrar un catálogo o vender en línea?',
      follow: ['Recibir consultas', 'Vender en línea', '¿Cuánto cuesta?'],
      scope: 'qué acción hará el visitante, cuántas secciones tendrá el sitio y quién actualizará su contenido'
    },
    platform: {
      match: /plataforma|sistema|portal|software|usuarios|membresi|aplicaci|\bapps?\b|gestion|escritorio|movil/,
      text: 'Desarrollamos plataformas web, apps móviles y sistemas de escritorio. Elegimos el formato según dónde se hace el trabajo y diseñamos los permisos de cada usuario. ¿Lo usarían primero tu equipo o tus clientes?',
      follow: ['Mi equipo', 'Mis clientes', 'Ver un ejemplo'],
      scope: 'quiénes usarán la plataforma, qué permisos tendrán y qué operación debe funcionar primero'
    }
  };
  let topic = null;
  const contact = ['Hablar con el estudio', '#contacto'];
  const cases = ['Explorar proyectos', '#casos'];

  function answer(raw) {
    const q = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const named = Object.keys(topics).filter(key => topics[key].match.test(q));
    if (named.length) topic = named[0];
    const active = topics[topic];
    const scope = active?.scope || 'qué quieres resolver, quién lo usará y qué sistemas tienes hoy';
    if (/precio|cuanto.*(cuesta|vale|cobra|sale)|presupuesto|cotiza|costo/.test(q))
      return {text:'Para cotizar necesitamos definir '+scope+'. Con ese alcance el estudio puede preparar una propuesta para tu empresa.', link:contact};
    if (/cuanto tiempo|en que tiempo|plazo|tarda|demora|fecha de entrega/.test(q) && !/quit[a-z]* tiempo|ahorr[a-z]* tiempo/.test(q))
      return {text:'El plazo depende del alcance y las integraciones. Para estimarlo revisaríamos '+scope+'. Podemos acordar una primera entrega que tu equipo pueda probar.',link:contact};
    if (/^ver un ejemplo$|portafolio|referencias?$|proyecto real/.test(q))
      return {text:'AgroClub MX combina formación y registro de parcelas. Praxia organiza citas y expedientes de un consultorio. Puedes abrir sus fichas para ver cómo se traduce un proceso real en software.',link:cases};
    if (named.includes('knowledge') && named.includes('tools'))
      return {text:'Podemos combinar RAG para consultar documentos y citar la fuente con MCP para usar herramientas autorizadas. Por ejemplo, un asesor consulta la política de devoluciones y luego prepara una solicitud en el CRM para aprobación.',follow:active.follow};
    if (named.some(key => ['tools','knowledge','managed','operations','approvals','crm'].includes(key)))
      return {text:active.text,follow:active.follow};
    if (/empez|empezamos|comenz|contact|whatsapp del estudio|hablar con|contrata/.test(q))
      return {text:'Cuéntanos '+scope+'. En el formulario de contacto puedes preparar el mensaje y revisarlo antes de enviarlo al equipo.',link:contact};
    if (/excel|hojas? de calculo|sheets/.test(q)) {
      topic='automation';
      return {text:'Podemos empezar con una hoja que ya uses. Por ejemplo, al entrar un pedido, validar sus campos y preparar un reporte para revisión. ¿Qué datos copias hoy y adónde deben llegar?',follow:['Enviar un reporte', 'Conectar dos sistemas', '¿Cómo empezamos?']};
    }
    if (/whatsapp|mensaj|correo|consultas|prospecto/.test(q))
      return {text:topic==='website'?'Podemos llevar al visitante desde la página de un servicio hasta un formulario breve o WhatsApp. ¿Necesitas que la consulta también quede registrada para darle seguimiento?':'Podemos diseñar un flujo para clasificar las solicitudes entrantes y pasarlas a la persona correcta. Para conectar correo o mensajería revisaríamos el canal, sus permisos y cuándo debe intervenir tu equipo.',follow:['Conectar dos sistemas','¿Cómo empezamos?']};
    if (/vender|tienda|comercio|ecommerce|pagos|comprar/.test(q)){
      topic='website';
      return {text:'Para una tienda definiríamos el recorrido desde el catálogo hasta el pedido. El diseño depende de si vendes productos, servicios o reservas y de cómo cobras y entregas hoy.',follow:['Conectar dos sistemas','¿Cuánto cuesta?']};
    }
    if (/conect|integr|\bapi\b/.test(q))
      return {text:'Primero revisamos qué información debe pasar de una herramienta a otra y si ofrecen una API o exportación. Luego definimos qué ocurre si falta un dato, se repite un registro o hace falta aprobación.',follow:['Usamos Excel','¿Cómo empezamos?']};
    if (/enviar un reporte|generar.*informe/.test(q))
      return {text:'Para automatizar un reporte definiríamos su fuente de datos, la frecuencia y el destinatario. El primer entregable podría ser un borrador para que tu equipo lo revise antes de enviarlo.',follow:['Conectar dos sistemas','¿Cómo empezamos?']};
    if (/cita|agendar|reservas|turnos/.test(q))
      return {text:'Podemos diseñar el recorrido de una cita: consultar disponibilidad, reservar y avisar al equipo. Si ya tienes agenda, revisaríamos cómo conectarla para evitar capturar la cita dos veces.',follow:['Conectar dos sistemas','Ver un ejemplo']};
    if (topic==='platform' && /mi equipo|personal|empleados|mis clientes|pacientes|alumnos/.test(q))
      return {text:/equipo|personal|empleados/.test(q)?'Para un equipo interno empezaríamos por una operación completa, como recibir un pedido, asignarlo y actualizar su estado. Así podemos definir qué ve y qué modifica cada rol.':'Para clientes podemos diseñar un portal donde entren a consultar sus pedidos, documentos o cursos. Primero elegiríamos la consulta más frecuente para resolverla de principio a fin.',follow:['Ver un ejemplo','¿Cuánto cuesta?','¿Cómo empezamos?']};
    if (named.length>1) return {text:'Podemos combinar esas piezas. Por ejemplo, un sitio recibe solicitudes, una automatización las asigna y un panel muestra su estado. ¿Qué parte resolvería primero una necesidad de tu empresa?',follow:start};
    if (named.length) return {text:active.text,follow:active.follow};
    if (/\bia\b|inteligencia artificial|asistente|chatbot/.test(q)) {
      topic='automation';
      return {text:'Podemos diseñar asistentes para resolver preguntas frecuentes o ayudar al equipo a clasificar información. Empezaríamos por las preguntas reales, las fuentes de respuesta y los casos que debe atender una persona.',follow:['Ver un ejemplo','¿Cómo empezamos?']};
    }
    if (/servicios|que hacen|hola|buen[oa]s|que ofrecen/.test(q))
      return {text:'Desarrollamos software para web, móvil y escritorio. También conectamos sistemas, automatizamos la operación, creamos asistentes sobre tus datos y administramos infraestructura. ¿Qué necesita tu empresa?',follow:start};
    return {text:active?'Para orientarte mejor sobre ese punto necesito un poco más de contexto. Podemos revisar '+scope+'. También puedes pasarle tu caso directamente al equipo.':'¿Tu duda tiene que ver con atraer clientes, reducir trabajo manual o gestionar una operación? Elige una opción o cuéntale el caso al estudio.',follow:active?.follow || start,link:contact};
  }

  function suggestions(items) {
    options.replaceChildren();
    for (const label of items) {
      const button = document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.addEventListener('click',()=>submit(label, false));
      options.append(button);
    }
  }
  function message(text, visitor, link) {
    const bubble=document.createElement('p');
    bubble.className=visitor?'desk-message from-visitor':'desk-message';
    bubble.textContent=text;
    if(link) {
      const a=document.createElement('a');
      a.textContent=link[0];
      a.href=link[1];
      bubble.append(a);
    }
    log.append(bubble);
  }
  function submit(value, writtenByVisitor = true) {
    const question=value.trim();
    if (!question) return;
    if (writtenByVisitor) {
      visitorNotes.push(question);
      handoff.hidden = false;
    }
    const reply=answer(question);
    message(question,true);
    message(reply.text,false,reply.link);
    suggestions(reply.follow || start);
    input.value='';
    send.disabled=true;
    log.scrollTop=log.scrollHeight;
    if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
  }
  input.addEventListener('input',()=>{send.disabled=!input.value.trim();});
  form.addEventListener('submit',event=>{event.preventDefault();submit(input.value);});
  handoff.addEventListener('click', () => {
    if (!projectBrief.value.trim() || projectBrief.value === transferredNotes) {
      transferredNotes = visitorNotes.join('\n').slice(0, projectBrief.maxLength);
      projectBrief.value = transferredNotes;
    }
    requestAnimationFrame(() => projectBrief.focus());
  });
  suggestions(start);
  chat.querySelector('.desk-tools').hidden=false;
})();
