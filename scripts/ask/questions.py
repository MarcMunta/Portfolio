"""Questions the network learns from, and others it never sees while training.

REVIEW was used to find gaps in the questions; EXAM was written before the last
training and only measures it. The figure on the page is the one of EXAM.

Each topic is a list per language. "{}" lines are frames: they are crossed with
the terms of the topic, so one line stands for many questions.
"""

TOPICS = [
    'quien', 'ia', 'frontend', 'backend', 'datos', 'equipo', 'rutia', 'cpd', 'klime', 'experiencia',
    'm5', 'estudios', 'idiomas', 'ubicacion', 'disponible', 'contacto', 'cv', 'stack', 'web', 'red', 'fuera',
]

FRAMES = {
    'es': ['{}', 'qué has hecho con {}', 'qué ha hecho con {}', 'qué sabes de {}', 'qué sabe de {}', 'tienes experiencia con {}',
           'tiene experiencia en {}', 'has trabajado con {}', 'sabes usar {}', 'sabe usar {}', 'háblame de {}', 'cuéntame algo de {}',
           'tu experiencia en {}', 'proyectos de {}', 'qué nivel tienes de {}', 'has usado {}', 'trabajas con {}', 'dominas {}', 'te gusta {}'],
    'ca': ['{}', 'què has fet amb {}', 'què ha fet amb {}', 'què saps de {}', 'què sap de {}', 'tens experiència amb {}',
           'té experiència en {}', 'has treballat amb {}', 'saps fer servir {}', "parla'm de {}", "explica'm alguna cosa de {}",
           'la teva experiència en {}', 'projectes de {}', 'quin nivell tens de {}', 'has fet servir {}', 'treballes amb {}', "t'agrada {}"],
    'en': ['{}', 'what have you done with {}', 'what has he done with {}', 'what do you know about {}', 'do you have experience with {}',
           'does he have experience in {}', 'have you worked with {}', 'can you use {}', 'does he know {}', 'tell me about {}',
           'your experience in {}', '{} projects', 'how good are you at {}', 'have you used {}', 'do you work with {}', 'do you like {}'],
}

TERMS = {
    'ia': {
        'es': ['IA', 'inteligencia artificial', 'machine learning', 'aprendizaje automático', 'modelos', 'redes neuronales', 'predicción', 'previsión', 'modelos predictivos', 'optimización', 'deep learning', 'LLM', 'IA generativa', 'algoritmos'],
        'ca': ['IA', 'intel·ligència artificial', 'machine learning', 'aprenentatge automàtic', 'models', 'xarxes neuronals', 'predicció', 'previsió', 'models predictius', 'optimització', 'deep learning', 'algorismes'],
        'en': ['AI', 'artificial intelligence', 'machine learning', 'ML', 'models', 'neural networks', 'prediction', 'forecasting', 'optimisation', 'optimization', 'deep learning', 'LLMs', 'generative AI', 'algorithms'],
    },
    'frontend': {
        'es': ['frontend', 'front end', 'interfaces', 'React', 'TypeScript', 'Next.js', 'CSS', 'HTML', 'JavaScript', 'diseño web', 'diseño de interfaces', 'accesibilidad', 'UI', 'UX', 'experiencia de usuario', 'animaciones', 'webs', 'páginas web', 'responsive', 'interfaz'],
        'ca': ['frontend', 'interfícies', 'React', 'TypeScript', 'Next.js', 'CSS', 'HTML', 'JavaScript', 'disseny web', "disseny d'interfícies", 'accessibilitat', 'UI', 'UX', "experiència d'usuari", 'animacions', 'webs', 'pàgines web', 'interfície'],
        'en': ['frontend', 'front end', 'interfaces', 'React', 'TypeScript', 'Next.js', 'CSS', 'HTML', 'JavaScript', 'web design', 'interface design', 'accessibility', 'UI', 'UX', 'user experience', 'animations', 'websites', 'responsive design'],
    },
    'backend': {
        'es': ['backend', 'back end', 'APIs', 'servidores', 'Java', 'Spring Boot', 'Spring', 'FastAPI', 'API REST', 'microservicios', 'JPA', 'testing', 'pruebas automáticas', 'servidor'],
        'ca': ['backend', 'APIs', 'servidors', 'Java', 'Spring Boot', 'FastAPI', 'API REST', 'microserveis', 'proves automàtiques', 'testing', 'servidor'],
        'en': ['backend', 'back end', 'APIs', 'servers', 'Java', 'Spring Boot', 'FastAPI', 'REST APIs', 'microservices', 'testing', 'server side', 'automated tests'],
    },
    'datos': {
        'es': ['datos', 'big data', 'Python', 'pandas', 'DuckDB', 'análisis de datos', 'ingeniería de datos', 'estadística', 'ciencia de datos', 'ETL', 'limpieza de datos', 'visualización de datos', 'bases de datos', 'SQL'],
        'ca': ['dades', 'big data', 'Python', 'pandas', 'DuckDB', 'anàlisi de dades', 'enginyeria de dades', 'estadística', 'ciència de dades', 'ETL', 'neteja de dades', 'bases de dades', 'SQL'],
        'en': ['data', 'big data', 'Python', 'pandas', 'DuckDB', 'data analysis', 'data engineering', 'statistics', 'data science', 'ETL', 'data cleaning', 'data visualisation', 'databases', 'SQL'],
    },
    'rutia': {
        'es': ['Rutia', 'rutas', 'reparto', 'logística', 'camiones', 'transporte', 'planificación de rutas', 'cadena de frío', 'pedidos', 'el proyecto 1', 'Clarke-Wright', 'entregas'],
        'ca': ['Rutia', 'rutes', 'repartiment', 'logística', 'camions', 'transport', 'planificació de rutes', 'cadena de fred', 'comandes', 'el projecte 1', 'Clarke-Wright'],
        'en': ['Rutia', 'routes', 'delivery', 'logistics', 'trucks', 'transport', 'route planning', 'cold chain', 'orders', 'project 1', 'Clarke-Wright', 'routing'],
    },
    'cpd': {
        'es': ['el CPD', 'centros de datos', 'centro de datos', 'dónde construir un CPD', 'el mapa', 'viabilidad', 'provincias', 'mapas', 'el proyecto 3', 'MapLibre', 'electricidad', 'data center'],
        'ca': ['el CPD', 'centres de dades', 'centre de dades', 'on construir un CPD', 'el mapa', 'viabilitat', 'províncies', 'mapes', 'el projecte 3', 'MapLibre', 'electricitat'],
        'en': ['the data centre map', 'data centres', 'data centers', 'data center', 'where to build a data centre', 'the map', 'viability', 'provinces', 'maps', 'project 3', 'MapLibre', 'electricity prices'],
    },
    'klime': {
        'es': ['Klime', 'la tienda', 'ecommerce', 'comercio electrónico', 'ropa', 'tienda online', 'la sudadera', 'moda', 'Supabase', 'el carrito', 'catálogo', 'la cesta'],
        'ca': ['Klime', 'la botiga', 'ecommerce', 'comerç electrònic', 'roba', 'botiga en línia', 'la dessuadora', 'moda', 'Supabase', 'el carret', 'catàleg', 'la cistella'],
        'en': ['Klime', 'the shop', 'the store', 'ecommerce', 'e-commerce', 'clothing', 'online store', 'the hoodie', 'fashion', 'Supabase', 'shopping cart', 'catalogue'],
    },
    'm5': {
        'es': ['M5 Studio', 'M5', 'Irlanda', 'Erasmus', 'Cork', 'Flutter', 'el extranjero', 'aplicaciones móviles', 'apps móviles', 'Android', 'iOS'],
        'ca': ['M5 Studio', 'M5', 'Irlanda', 'Erasmus', 'Cork', 'Flutter', "l'estranger", 'aplicacions mòbils', 'apps mòbils', 'Android', 'iOS'],
        'en': ['M5 Studio', 'M5', 'Ireland', 'Erasmus', 'Cork', 'Flutter', 'working abroad', 'mobile apps', 'Android', 'iOS', 'mobile development'],
    },
}

EXAMPLES = {
    'quien': {
        'es': ['quién eres', 'quién es Marc', 'quién es Marc Muntané', 'preséntate', 'háblame de ti', 'cuéntame sobre ti', 'a qué te dedicas', 'qué haces', 'qué eres', 'hola', 'hola quién eres', 'resumen', 'resúmeme tu perfil', 'descríbete', 'tu perfil', 'sobre ti', 'qué tipo de desarrollador eres', 'dime quién es este chico', 'buenas', 'cómo te llamas', 'por qué debería contratarte', 'por qué contratar a Marc', 'qué te diferencia', 'cuál es tu punto fuerte', 'tus puntos fuertes'],
        'ca': ['qui ets', 'qui és en Marc', 'qui és Marc Muntané', "presenta't", "parla'm de tu", 'explica qui ets', 'a què et dediques', 'què fas', 'hola', 'resum', 'resumeix el teu perfil', "descriu-te", 'el teu perfil', 'sobre tu', 'quin tipus de desenvolupador ets', 'com et dius', "per què t'hauria de contractar", 'què et fa diferent', 'el teu punt fort', 'els teus punts forts'],
        'en': ['who are you', 'who is Marc', 'who is Marc Muntané', 'introduce yourself', 'tell me about yourself', 'what do you do', 'hello', 'hi', 'hi who are you', 'summary', 'summarise your profile', 'describe yourself', 'your profile', 'about you', 'what kind of developer are you', "what's your name", 'why should I hire you', 'why hire Marc', 'what makes you different', 'your strengths', 'what are your strengths'],
    },
    'equipo': {
        'es': ['trabajas en equipo', 'sabes trabajar en equipo', 'cómo trabajas en equipo', 'trabajo en equipo', 'qué aportas', 'qué puedes aportar', 'qué aportaría a mi equipo', 'qué aportarías a la empresa', 'cómo aportas', 'has trabajado con más gente', 'cómo es trabajar contigo', 'habilidades blandas', 'soft skills', 'comunicación', 'has hecho atención al cliente', 'colaboras con otros', 'qué hiciste tú en los proyectos', 'los proyectos los hiciste solo', 'lo hiciste solo o en equipo', 'compañeros', 'has liderado', 'cómo te organizas', 'con quién hiciste los proyectos', 'cómo ayudas a un equipo'],
        'ca': ['treballes en equip', 'saps treballar en equip', 'com treballes en equip', 'treball en equip', 'què aportes', 'què pots aportar', 'què aportaries al meu equip', "què aportaries a l'empresa", 'com aportes', 'com és treballar amb tu', 'habilitats toves', 'soft skills', 'comunicació', 'has fet atenció al client', 'col·labores amb altres', 'què vas fer tu als projectes', 'els projectes els vas fer sol', 'ho vas fer sol o en equip', 'companys', "com t'organitzes", 'com ajudes un equip'],
        'en': ['do you work in a team', 'are you a team player', 'how do you work in a team', 'teamwork', 'what do you bring', 'what can you bring to my team', 'what would you contribute', 'how do you contribute', 'what is it like to work with you', 'soft skills', 'communication', 'have you worked with customers', 'do you collaborate', 'what did you do in the projects', 'did you build it alone', 'did you do it alone or in a team', 'teammates', 'how do you organise yourself', 'how do you help a team', 'who did you build the projects with'],
    },
    'experiencia': {
        'es': ['qué experiencia tienes', 'experiencia', 'experiencia laboral', 'experiencia profesional', 'dónde has trabajado', 'en qué empresas has trabajado', 'trabajos anteriores', 'has hecho prácticas', 'prácticas', 'cuánta experiencia tienes', 'cuántos años de experiencia', 'qué trabajos has tenido', 'tu último trabajo', 'Viascooter', 'Gestinet', 'Cales de Pachs', 'has trabajado antes', 'historial laboral', 'has sido entrenador', 'has sido árbitro', 'Marc Bartra', 'soporte técnico', 'has trabajado en una empresa', 'dónde trabajas', 'trayectoria'],
        'ca': ['quina experiència tens', 'experiència', 'experiència laboral', 'experiència professional', 'on has treballat', 'en quines empreses has treballat', 'feines anteriors', 'has fet pràctiques', 'pràctiques', 'quanta experiència tens', "quants anys d'experiència", 'quines feines has tingut', "l'última feina", 'Viascooter', 'Gestinet', 'Cales de Pachs', 'has treballat abans', 'has estat entrenador', 'has estat àrbitre', 'suport tècnic', 'has treballat en una empresa', 'on treballes', 'trajectòria'],
        'en': ['what experience do you have', 'experience', 'work experience', 'professional experience', 'where have you worked', 'which companies have you worked for', 'previous jobs', 'have you done internships', 'internships', 'how much experience do you have', 'how many years of experience', 'what jobs have you had', 'your last job', 'Viascooter', 'Gestinet', 'Cales de Pachs', 'have you worked before', 'employment history', 'were you a coach', 'were you a referee', 'technical support', 'have you worked at a company', 'where do you work', 'career'],
    },
    'estudios': {
        'es': ['qué has estudiado', 'qué estudias', 'estudios', 'formación', 'dónde estudias', 'qué máster haces', 'el máster', 'máster de IA y big data', 'tienes un grado', 'DAW', 'DAM', 'SMX', 'STUCOM', 'has ido a la universidad', 'tienes carrera', 'títulos', 'titulación', 'cuándo acabas el máster', 'grado superior', 'ciclo formativo', 'educación', 'certificaciones', 'qué formación tiene', 'qué estás estudiando ahora'],
        'ca': ['què has estudiat', 'què estudies', 'estudis', 'formació', 'on estudies', 'quin màster fas', 'el màster', 'màster en IA i big data', 'tens un grau', 'DAW', 'DAM', 'SMX', 'STUCOM', 'has anat a la universitat', 'tens carrera', 'títols', 'titulació', 'quan acabes el màster', 'grau superior', 'cicle formatiu', 'educació', 'certificacions', 'què estàs estudiant ara'],
        'en': ['what did you study', 'what are you studying', 'studies', 'education', 'where do you study', "which master's are you doing", "the master's", "master's in AI and big data", 'do you have a degree', 'DAW', 'DAM', 'SMX', 'STUCOM', 'did you go to university', 'qualifications', "when do you finish the master's", 'vocational training', 'certifications', 'academic background', 'what are you studying now', 'school'],
    },
    'idiomas': {
        'es': ['qué idiomas hablas', 'idiomas', 'hablas inglés', 'qué nivel de inglés tienes', 'inglés', 'sabes catalán', 'catalán', 'hablas francés', 'cuántos idiomas hablas', 'puedes trabajar en inglés', 'lenguas', 'nivel de idiomas', 'habla inglés', 'castellano', 'español'],
        'ca': ['quins idiomes parles', 'idiomes', 'parles anglès', "quin nivell d'anglès tens", 'anglès', 'parles català', 'català', 'parles francès', 'quantes llengües parles', 'pots treballar en anglès', 'llengües', "nivell d'idiomes", 'castellà', 'parla anglès'],
        'en': ['what languages do you speak', 'spoken languages', 'do you speak english', 'what is your level of english', 'english', 'do you speak spanish', 'spanish', 'catalan', 'do you speak french', 'how many languages do you speak', 'can you work in english', 'english level', 'does he speak english', 'fluent in english'],
    },
    'ubicacion': {
        'es': ['dónde vives', 'de dónde eres', 'ubicación', 'en qué ciudad estás', 'vives en Barcelona', 'trabajas en remoto', 'puedes trabajar en remoto', 'remoto o presencial', 'te mudarías', 'puedes viajar', 'dónde estás', 'Barcelona', 'Vilafranca', 'teletrabajo', 'trabajo híbrido', 'irías a la oficina', 'dónde vive Marc', 'presencial'],
        'ca': ['on vius', "d'on ets", 'ubicació', 'a quina ciutat ets', 'vius a Barcelona', 'treballes en remot', 'pots treballar en remot', 'remot o presencial', 'et mudaries', 'pots viatjar', 'on ets', 'Barcelona', 'Vilafranca', 'teletreball', 'treball híbrid', "aniries a l'oficina", 'on viu en Marc', 'presencial'],
        'en': ['where do you live', 'where are you from', 'location', 'which city are you in', 'do you live in Barcelona', 'do you work remotely', 'can you work remotely', 'remote or on site', 'would you relocate', 'can you travel', 'where are you based', 'where are you', 'Barcelona', 'remote work', 'hybrid work', 'would you come to the office', 'on site'],
    },
    'disponible': {
        'es': ['estás disponible', 'buscas trabajo', 'estás buscando trabajo', 'cuándo puedes empezar', 'disponibilidad', 'puedes empezar ya', 'aceptas ofertas', 'te interesa una oferta', 'tengo una oferta para ti', 'quiero contratarte', 'te puedo contratar', 'estás libre', 'qué trabajo buscas', 'qué puesto buscas', 'puesto junior', 'oportunidades', 'buscas prácticas', 'está disponible Marc', 'jornada completa', 'media jornada', 'incorporación inmediata', 'tenemos una vacante', 'te interesaría trabajar con nosotros'],
        'ca': ['estàs disponible', 'busques feina', 'estàs buscant feina', 'quan pots començar', 'disponibilitat', 'pots començar ja', 'acceptes ofertes', "t'interessa una oferta", 'tinc una oferta per a tu', 'et vull contractar', 'et puc contractar', 'estàs lliure', 'quina feina busques', 'quin lloc busques', 'lloc júnior', 'oportunitats', 'busques pràctiques', 'jornada completa', 'mitja jornada', 'incorporació immediata', 'tenim una vacant'],
        'en': ['are you available', 'are you looking for a job', 'are you looking for work', 'when can you start', 'availability', 'can you start now', 'are you open to offers', 'I have an offer for you', 'I want to hire you', 'can I hire you', 'are you free', 'what job are you looking for', 'what role are you looking for', 'junior role', 'opportunities', 'are you open to work', 'full time', 'part time', 'notice period', 'we have a vacancy', 'would you like to work with us', 'job opening'],
    },
    'contacto': {
        'es': ['cómo te contacto', 'contacto', 'cómo contactar contigo', 'cuál es tu email', 'tu correo', 'correo electrónico', 'email', 'LinkedIn', 'GitHub', 'teléfono', 'cómo hablo contigo', 'quiero escribirte', 'dónde te escribo', 'redes sociales', 'puedo llamarte', 'quiero hablar con Marc', 'enviar un mensaje', 'tienes github', 'dónde está el código', 'pásame tu linkedin', 'podemos hacer una entrevista', 'agendar una reunión'],
        'ca': ['com et contacto', 'contacte', 'com contactar amb tu', 'quin és el teu correu', 'el teu correu', 'correu electrònic', 'email', 'LinkedIn', 'GitHub', 'telèfon', 'com parlo amb tu', "et vull escriure", "on t'escric", 'xarxes socials', 'et puc trucar', 'vull parlar amb en Marc', 'enviar un missatge', 'tens github', 'on és el codi', 'podem fer una entrevista', 'agendar una reunió'],
        'en': ['how do I contact you', 'contact', 'how can I reach you', 'what is your email', 'your email', 'email address', 'email', 'LinkedIn', 'GitHub', 'phone number', 'how can I talk to you', 'I want to write to you', 'where can I write to you', 'social media', 'can I call you', 'I want to talk to Marc', 'send a message', 'do you have github', 'where is the code', 'get in touch', 'can we do an interview', 'schedule a meeting'],
    },
    'cv': {
        'es': ['tu CV', 'currículum', 'descargar CV', 'puedo ver tu CV', 'dónde está el CV', 'pásame el currículum', 'CV en PDF', 'CV en inglés', 'tienes CV', 'quiero descargar el currículum', 'versión ATS', 'hoja de vida', 'currículo', 'el pdf'],
        'ca': ['el teu CV', 'currículum', 'descarregar CV', 'puc veure el teu CV', 'on és el CV', "passa'm el currículum", 'CV en PDF', 'CV en anglès', 'tens CV', 'vull descarregar el currículum', 'versió ATS', 'el pdf'],
        'en': ['your CV', 'resume', 'résumé', 'download CV', 'can I see your CV', 'where is the CV', 'send me your resume', 'CV in PDF', 'CV in English', 'do you have a CV', 'download your resume', 'ATS version', 'curriculum vitae', 'the pdf'],
    },
    'stack': {
        'es': ['qué tecnologías usas', 'tecnologías', 'stack', 'cuál es tu stack', 'qué lenguajes de programación sabes', 'lenguajes de programación', 'qué herramientas usas', 'herramientas', 'con qué programas', 'qué sabes programar', 'en qué programas', 'habilidades técnicas', 'qué frameworks usas', 'conocimientos técnicos', 'qué tecnologías domina Marc', 'tech stack', 'lenguajes que dominas', 'habilidades', 'librerías'],
        'ca': ['quines tecnologies fas servir', 'tecnologies', 'stack', 'quin és el teu stack', 'quins llenguatges de programació saps', 'llenguatges de programació', 'quines eines fas servir', 'eines', 'amb què programes', 'què saps programar', 'en què programes', 'habilitats tècniques', 'quins frameworks fas servir', 'coneixements tècnics', 'llenguatges que domines', 'habilitats', 'llibreries'],
        'en': ['what technologies do you use', 'technologies', 'stack', 'what is your stack', 'which programming languages do you know', 'programming languages', 'what tools do you use', 'tools', 'what can you code in', 'what do you program with', 'technical skills', 'which frameworks do you use', 'tech stack', 'what technologies does Marc know', 'skills', 'libraries', 'coding languages'],
    },
    'web': {
        'es': ['cómo está hecha esta web', 'cómo has hecho esta página', 'con qué está hecha esta web', 'cómo has hecho los hilos', 'qué son los hilos', 'cómo funcionan las animaciones de esta web', 'esta web', 'este portfolio', 'quién ha hecho esta web', 'qué tipografía usas aquí', 'cómo se dibuja tu cara', 'cómo está hecho el retrato', 'el código de esta página', 'WebGL', 'qué librería usa esta web', 'cómo has hecho este portfolio', 'los gráficos de esta web', 'cómo se mueve el retrato', 'qué fuente es esta'],
        'ca': ['com està feta aquesta web', 'com has fet aquesta pàgina', 'amb què està feta aquesta web', 'com has fet els fils', 'què són els fils', "com funcionen les animacions d'aquesta web", 'aquesta web', 'aquest portfolio', 'qui ha fet aquesta web', 'quina tipografia fas servir aquí', 'com es dibuixa la teva cara', 'com està fet el retrat', "el codi d'aquesta pàgina", 'WebGL', 'com has fet aquest portfolio', "els gràfics d'aquesta web"],
        'en': ['how is this site made', 'how did you make this page', 'what is this website built with', 'how did you make the threads', 'what are the threads', 'how do the animations on this site work', 'this website', 'this portfolio', 'who made this website', 'which font is this', 'how is your face drawn', 'how is the portrait made', 'the code of this page', 'WebGL', 'which library does this site use', 'how did you build this portfolio', 'the graphics on this site'],
    },
    'red': {
        'es': ['cómo funcionas', 'cómo funciona esto', 'eres una IA', 'eres un bot', 'eres ChatGPT', 'eres Claude', 'qué modelo eres', 'cómo respondes', 'esto es IA de verdad', 'cómo sabes la respuesta', 'guardas lo que escribo', 'envías mis preguntas', 'es privado', 'cómo te han entrenado', 'cuántos parámetros tienes', 'quién responde', 'estoy hablando con una persona', 'cómo funciona esta red', 'qué es la atención', 'por qué unas palabras pesan más', 'usas una API', 'esto es un chatbot', 'qué puedo preguntarte', 'qué te puedo preguntar', 'ayuda'],
        'ca': ['com funciones', 'com funciona això', 'ets una IA', 'ets un bot', 'ets ChatGPT', 'ets Claude', 'quin model ets', 'com respons', 'això és IA de veritat', 'com saps la resposta', 'guardes el que escric', 'envies les meves preguntes', 'és privat', "com t'han entrenat", 'quants paràmetres tens', 'qui respon', 'estic parlant amb una persona', 'com funciona aquesta xarxa', "què és l'atenció", 'per què unes paraules pesen més', 'fas servir una API', 'què et puc preguntar', 'ajuda'],
        'en': ['how do you work', 'how does this work', 'are you an AI', 'are you a bot', 'are you ChatGPT', 'are you Claude', 'which model are you', 'how do you answer', 'is this real AI', 'how do you know the answer', 'do you store what I type', 'do you send my questions', 'is it private', 'how were you trained', 'how many parameters do you have', 'who is answering', 'am I talking to a person', 'how does this network work', 'what is attention', 'why do some words weigh more', 'do you use an API', 'is this a chatbot', 'what can I ask you', 'what can I ask', 'help'],
    },
    'fuera': {
        'es': ['qué tiempo hace', 'cuál es la capital de Francia', 'cuánto es dos más dos', 'cuéntame un chiste', 'cuánto quieres cobrar', 'salario', 'expectativas salariales', 'cuánto cobras', 'cuántos años tienes', 'qué edad tienes', 'tienes novia', 'tienes pareja', 'tienes carnet de conducir', 'tienes coche', 'cuál es tu comida favorita', 'quién ganó el mundial', 'eres del Barça', 'a quién votas', 'crees en dios', 'dame una receta de tortilla', 'escribe un poema', 'qué hora es', 'cuál es el sentido de la vida', 'tradúceme esto', 'cuánto mides', 'cuándo es tu cumpleaños', 'qué música escuchas', 'tienes perro', 'cuéntame una historia', 'precio del bitcoin', 'qué película me recomiendas', 'asdf', 'jajaja', 'bla bla bla', 'cuántos habitantes tiene España', 'tienes hijos', 'fumas', 'quién es el presidente', 'qué opinas de la política', 'cuál es tu color favorito', 'te gusta el fútbol', 'dónde compro pan', 'reserva un vuelo', 'cómo se hace una paella'],
        'ca': ['quin temps fa', 'quina és la capital de França', 'quant fan dos més dos', "explica'm un acudit", 'quant vols cobrar', 'salari', 'expectatives salarials', 'quants anys tens', 'quina edat tens', 'tens parella', 'tens carnet de conduir', 'tens cotxe', 'quin és el teu menjar preferit', 'qui va guanyar el mundial', 'ets del Barça', 'creus en déu', 'dona\'m una recepta', 'escriu un poema', 'quina hora és', 'quin és el sentit de la vida', 'quant fas d\'alçada', 'quan és el teu aniversari', 'quina música escoltes', 'tens gos', "explica'm una història", 'preu del bitcoin', 'quina pel·lícula em recomanes', 'tens fills', 'qui és el president', 'quin és el teu color preferit', "t'agrada el futbol", 'on compro pa'],
        'en': ["what's the weather", 'what is the capital of France', 'what is two plus two', 'tell me a joke', 'how much do you want to earn', 'salary', 'salary expectations', 'how old are you', 'your age', 'do you have a girlfriend', 'do you have a partner', 'do you have a driving licence', 'do you have a car', 'what is your favourite food', 'who won the world cup', 'do you support Barça', 'who do you vote for', 'do you believe in god', 'give me a recipe', 'write a poem', 'what time is it', 'what is the meaning of life', 'translate this', 'how tall are you', 'when is your birthday', 'what music do you listen to', 'do you have a dog', 'tell me a story', 'bitcoin price', 'recommend me a film', 'lorem ipsum', 'do you have children', 'do you smoke', 'who is the president', 'what is your favourite colour', 'do you like football', 'book a flight', 'where can I buy bread'],
    },
}

REVIEW = [
    ('Me puedes explicar qué has hecho de inteligencia artificial?', 'ia'), ('¿Has entrenado algún modelo?', 'ia'), ('machine lerning', 'ia'),
    ('Have you built anything with AI?', 'ia'), ('Has fet alguna cosa amb models de predicció?', 'ia'),
    ('¿Sabes maquetar con React?', 'frontend'), ('Se te da bien el diseño de interfaces?', 'frontend'), ('Are you comfortable with TypeScript and CSS?', 'frontend'), ('Fas webs accessibles?', 'frontend'),
    ('¿Has montado alguna API?', 'backend'), ('Do you know Spring Boot?', 'backend'), ('Programes en Java?', 'backend'),
    ('¿Sabes analizar datos con Python?', 'datos'), ('Are you good with SQL and pandas?', 'datos'), ('Com treballes les dades?', 'datos'),
    ('¿Qué tal trabajas con otras personas?', 'equipo'), ('What would you bring to our team?', 'equipo'), ('Què pots aportar a la nostra empresa?', 'equipo'), ('¿Qué parte hiciste tú?', 'equipo'),
    ('¿De qué va Rutia?', 'rutia'), ('How many trucks does the delivery planner use?', 'rutia'), ('Com es calculen les rutes dels camions?', 'rutia'),
    ('¿Dónde se puede construir un centro de datos?', 'cpd'), ('Which province is best for a data center?', 'cpd'), ('Explica el mapa del CPD', 'cpd'),
    ('¿Qué es Klime?', 'klime'), ('Tell me about the clothing store', 'klime'), ('La botiga de roba funciona?', 'klime'),
    ('¿En qué sitios has trabajado?', 'experiencia'), ('Have you had a job before?', 'experiencia'), ('Quines feines has fet?', 'experiencia'),
    ('¿Qué hiciste en Irlanda?', 'm5'), ('How was your Erasmus?', 'm5'), ('Saps Flutter?', 'm5'),
    ('¿Qué estás estudiando?', 'estudios'), ("Where did you do your master's?", 'estudios'), ('Quins estudis tens?', 'estudios'),
    ('¿Hablas bien inglés?', 'idiomas'), ('Which languages can you speak?', 'idiomas'), ('Parles bé anglès?', 'idiomas'),
    ('¿Vives cerca de Barcelona?', 'ubicacion'), ('Could you work from home?', 'ubicacion'), ('Treballaries en remot?', 'ubicacion'),
    ('¿Buscas curro ahora?', 'disponible'), ('Are you open to a junior position?', 'disponible'), ('Quan podries començar a treballar?', 'disponible'),
    ('¿Cómo puedo hablar contigo?', 'contacto'), ("What's the best way to reach you?", 'contacto'), ('Quin correu tens?', 'contacto'),
    ('¿Me pasas tu currículum?', 'cv'), ('Can I download your resume?', 'cv'), ('On puc baixar el CV?', 'cv'),
    ('¿Qué lenguajes dominas?', 'stack'), ('Which tools do you use every day?', 'stack'), ('Amb quines tecnologies treballes?', 'stack'),
    ('¿Cómo has programado esta web?', 'web'), ('How did you draw your face with lines?', 'web'), ('Com has fet aquesta web tan xula?', 'web'),
    ('¿Eres un chatbot?', 'red'), ('Is there a real model behind this?', 'red'), ('Aquesta xarxa envia el que escric?', 'red'),
    ('¿Cuánto cuesta un piso en Madrid?', 'fuera'), ('What is the tallest mountain in the world?', 'fuera'), ('Quant vols guanyar?', 'fuera'), ('¿Te gusta la pizza?', 'fuera'), ('sing me a song', 'fuera'),
]

EXAM = [
    ('¿Qué experiencia tienes con modelos de lenguaje?', 'ia'), ('Do you do machine learning?', 'ia'), ('En Marc sap fer prediccions amb IA?', 'ia'), ('cosas de inteligencia artificial', 'ia'),
    ('¿Haces páginas web bonitas?', 'frontend'), ('Is he good at React?', 'frontend'), ('Dissenyes interfícies?', 'frontend'), ('cuidas la accesibilidad?', 'frontend'),
    ('¿Has hecho algún servidor con FastAPI?', 'backend'), ('Can Marc write backend code?', 'backend'), ('Saps fer APIs?', 'backend'),
    ('¿Trabajas con bases de datos?', 'datos'), ('Can you clean and analyse data?', 'datos'), ("Has fet servir DuckDB alguna vegada?", 'datos'),
    ('¿Eres bueno trabajando en grupo?', 'equipo'), ('Were these team projects?', 'equipo'), ('Com seria treballar amb tu?', 'equipo'),
    ('Explícame el proyecto de los camiones', 'rutia'), ('What is Rutia about?', 'rutia'), ('Quantes comandes reparteix Rutia?', 'rutia'),
    ('¿Qué hace el proyecto del centro de datos?', 'cpd'), ('Tell me about the map of Spain', 'cpd'), ('Quines províncies són viables?', 'cpd'),
    ('¿La tienda de ropa es real?', 'klime'), ('What did you build for the online shop?', 'klime'), ('Què és Klime?', 'klime'),
    ('¿Has trabajado ya en alguna empresa?', 'experiencia'), ('What were your previous jobs?', 'experiencia'), ('On vas fer les pràctiques?', 'experiencia'),
    ('¿Qué tal en Cork?', 'm5'), ('What did you do at M5?', 'm5'), ('Has treballat a Irlanda?', 'm5'),
    ('¿Tienes estudios superiores?', 'estudios'), ('What is your education?', 'estudios'), ('Quan acabes els estudis?', 'estudios'),
    ('¿Qué nivel de idiomas tienes?', 'idiomas'), ('Is your English good?', 'idiomas'), ('Quantes llengües saps?', 'idiomas'),
    ('¿Dónde está Marc?', 'ubicacion'), ('Would you move to another city?', 'ubicacion'), ('Pots venir a Barcelona?', 'ubicacion'),
    ('¿Te interesa un puesto de prácticas?', 'disponible'), ('We would like to hire you', 'disponible'), ('Estàs buscant una feina nova?', 'disponible'),
    ('¿Me das tu correo?', 'contacto'), ('How do I write to Marc?', 'contacto'), ('Tens LinkedIn?', 'contacto'),
    ('Quiero ver el currículum', 'cv'), ('Where can I get your CV?', 'cv'), ('Em passes el CV en PDF?', 'cv'),
    ('¿Con qué tecnologías te sientes cómodo?', 'stack'), ('What programming languages does he use?', 'stack'), ('Quines eines domines?', 'stack'),
    ('¿Qué has usado para hacer esta página?', 'web'), ('What is this portfolio made with?', 'web'), ('Els fils de la web com funcionen?', 'web'),
    ('¿Hay una persona contestando?', 'red'), ('Are my questions stored?', 'red'), ('Com funciona aquesta IA?', 'red'),
    ('¿Quién inventó el teléfono?', 'fuera'), ('How do I cook rice?', 'fuera'), ('Quin és el millor restaurant?', 'fuera'), ('¿Cuánto pides de sueldo?', 'fuera'), ('Do you like cats?', 'fuera'),
]

# Things the portfolio says nothing about, crossed with the same frames.
TERMS['fuera'] = {
    'es': ['pizza', 'montañas', 'canciones', 'cocina', 'perros', 'gatos', 'películas', 'series', 'videojuegos', 'coches', 'motos', 'viajes', 'playas', 'política', 'religión', 'fútbol', 'baloncesto', 'tenis', 'historia', 'filosofía', 'medicina', 'abogados', 'restaurantes', 'vino', 'cerveza', 'café', 'libros', 'poesía', 'planetas', 'animales', 'plantas', 'el clima', 'la luna', 'bolsa', 'criptomonedas', 'pisos', 'hipotecas', 'sueldos', 'bodas', 'juguetes', 'zapatos', 'trenes', 'aviones', 'hoteles', 'horóscopo', 'magia'],
    'ca': ['pizza', 'muntanyes', 'cançons', 'cuina', 'gossos', 'gats', 'pel·lícules', 'sèries', 'videojocs', 'cotxes', 'motos', 'viatges', 'platges', 'política', 'religió', 'futbol', 'bàsquet', 'tennis', 'història', 'filosofia', 'medicina', 'advocats', 'restaurants', 'vi', 'cervesa', 'cafè', 'llibres', 'poesia', 'planetes', 'animals', 'plantes', 'el temps', 'la lluna', 'borsa', 'pisos', 'hipoteques', 'sous', 'casaments', 'sabates', 'trens', 'avions', 'hotels', 'màgia'],
    'en': ['pizza', 'mountains', 'songs', 'cooking', 'dogs', 'cats', 'films', 'series', 'video games', 'cars', 'motorbikes', 'travelling', 'beaches', 'politics', 'religion', 'football', 'basketball', 'tennis', 'history', 'philosophy', 'medicine', 'lawyers', 'restaurants', 'wine', 'beer', 'coffee', 'books', 'poetry', 'planets', 'animals', 'plants', 'the weather', 'the moon', 'stocks', 'crypto', 'flats', 'mortgages', 'wages', 'weddings', 'shoes', 'trains', 'planes', 'hotels', 'horoscopes', 'magic'],
}
FRAMES_OUT = {
    'es': ['dónde hay {}', 'cuál es el mejor de {}', 'cuánto cuestan {}', 'qué opinas de {}', 'cuál es tu favorito de {}', 'quién inventó {}', 'cuántos hay de {}', 'por qué existen {}'],
    'ca': ['on hi ha {}', 'quin és el millor de {}', 'quant costen {}', 'què en penses de {}', 'quin és el teu preferit de {}', 'qui va inventar {}', 'per què existeixen {}'],
    'en': ['where are {}', 'what is the best of {}', 'how much do {} cost', 'what do you think about {}', 'what is your favourite of {}', 'who invented {}', 'how many {} are there', 'why do {} exist'],
}

# More ways to say the same.
MORE = {
    'backend': {'es': ['has montado {}', 'programas en {}', 'has programado {}', 'has desplegado {}'], 'ca': ['has muntat {}', 'programes en {}', 'has programat {}'], 'en': ['have you built {}', 'do you code in {}', 'can you write {}', 'have you deployed {}']},
    'frontend': {'es': ['haces {}', 'sabes maquetar {}', 'eres bueno en {}', 'cuidas {}', 'has diseñado {}'], 'ca': ['fas {}', 'saps maquetar {}', 'ets bo en {}', 'cuides {}', 'has dissenyat {}'], 'en': ['do you make {}', 'are you good at {}', 'are you comfortable with {}', 'do you care about {}', 'have you designed {}']},
    'ia': {'es': ['has entrenado {}', 'has creado {}', 'entiendes de {}', 'has construido algo con {}', 'haces {}'], 'ca': ['has entrenat {}', 'has creat {}', 'entens de {}', 'has construït alguna cosa amb {}', 'fas {}'], 'en': ['have you trained {}', 'have you created {}', 'do you understand {}', 'have you built anything with {}', 'do you do {}']},
    'datos': {'es': ['sabes analizar {}', 'manejas {}', 'cómo tratas {}', 'eres bueno con {}'], 'ca': ['saps analitzar {}', 'fas servir {}', 'com tractes {}', 'ets bo amb {}'], 'en': ['can you analyse {}', 'do you handle {}', 'how do you treat {}', 'are you good with {}']},
    'rutia': {'es': ['de qué va {}', 'qué es {}', 'explícame {}', 'cómo funciona {}', 'cómo se calculan {}', 'cuántos {} hay'], 'ca': ['de què va {}', 'què és {}', "explica'm {}", 'com funciona {}', 'com es calculen {}', 'quants {} hi ha'], 'en': ['what is {} about', 'what is {}', 'explain {}', 'how does {} work', 'how do you calculate {}', 'how many {} are there']},
    'cpd': {'es': ['de qué va {}', 'qué es {}', 'explícame {}', 'cómo funciona {}', 'cuál es la mejor zona para {}', 'el proyecto de {}'], 'ca': ['de què va {}', 'què és {}', "explica'm {}", 'com funciona {}', 'quina és la millor zona per a {}', 'el projecte de {}'], 'en': ['what is {} about', 'what is {}', 'explain {}', 'how does {} work', 'which is the best place for {}', 'the {} project']},
    'klime': {'es': ['de qué va {}', 'qué es {}', 'explícame {}', 'cómo funciona {}', 'es real {}', 'se puede comprar en {}'], 'ca': ['de què va {}', 'què és {}', "explica'm {}", 'com funciona {}', 'és real {}', 'es pot comprar a {}'], 'en': ['what is {} about', 'what is {}', 'explain {}', 'how does {} work', 'is {} real', 'can I buy in {}']},
    'm5': {'es': ['qué hiciste en {}', 'qué tal en {}', 'cómo fue {}', 'has estado en {}'], 'ca': ['què vas fer a {}', 'què tal a {}', 'com va ser {}', 'has estat a {}'], 'en': ['what did you do in {}', 'what did you do at {}', 'how was {}', 'have you been to {}']},
}
EXTRA = {
    'quien': {'es': ['qué te gusta hacer', 'dime algo de ti', 'y tú quién eres', 'quién está detrás de esto', 'quién es el autor'], 'ca': ["què t'agrada fer", "digue'm alguna cosa de tu", 'qui hi ha darrere', "qui és l'autor"], 'en': ['tell me something about you', 'who is behind this', 'who is the author', 'what are you like']},
    'equipo': {'es': ['qué tal trabajas con otras personas', 'te llevas bien con la gente', 'en grupo', 'trabajas bien en grupo', 'qué parte hiciste', 'qué parte es tuya', 'cuál fue tu papel', 'qué hiciste en ese proyecto', 'eres sociable', 'cuántos erais', 'fueron proyectos de equipo', 'qué ganamos contigo'], 'ca': ['què tal treballes amb altres persones', 'et portes bé amb la gent', 'en grup', 'treballes bé en grup', 'quina part vas fer', 'quin va ser el teu paper', 'quants éreu', 'eren projectes en equip', 'què hi guanyem amb tu'], 'en': ['how well do you work with other people', 'do you get on with people', 'in a group', 'which part did you do', 'what was your role', 'what part is yours', 'how many of you were there', 'were they team projects', 'what do we gain with you', 'would you fit in our team']},
    'experiencia': {'es': ['en qué sitios has trabajado', 'has tenido algún trabajo', 'qué trabajos has hecho', 'has currado antes', 'dónde hiciste las prácticas', 'tienes experiencia', 'empresas', 'puestos anteriores', 'cuántas horas has trabajado'], 'ca': ['en quins llocs has treballat', 'has tingut alguna feina', 'quines feines has fet', 'on vas fer les pràctiques', 'tens experiència', 'empreses', "llocs de treball anteriors", 'quantes hores has treballat'], 'en': ['in which places have you worked', 'have you had a job', 'have you ever had a job', 'what jobs have you done', 'where did you do your internship', 'do you have experience', 'companies', 'past roles', 'how many hours have you worked']},
    'estudios': {'es': ['tienes estudios', 'cuándo terminas de estudiar', 'qué curso haces', 'dónde has estudiado', 'eres estudiante'], 'ca': ['tens estudis', "quan acabes d'estudiar", 'quin curs fas', 'on has estudiat', 'ets estudiant'], 'en': ['are you a student', 'when do you finish your studies', 'which course are you taking', 'where have you studied', 'do you have studies']},
    'idiomas': {'es': ['hablas bien inglés', 'tu inglés es bueno', 'cuántas lenguas sabes', 'en qué idiomas podemos hablar'], 'ca': ['parles bé anglès', 'el teu anglès és bo', 'quantes llengües saps', 'en quins idiomes podem parlar'], 'en': ['do you speak good english', 'is your english good', 'how many languages do you know', 'in which languages can we talk']},
    'ubicacion': {'es': ['vives cerca de Barcelona', 'trabajarías desde casa', 'puedes venir a la oficina', 'te cambiarías de ciudad', 'está cerca'], 'ca': ['vius a prop de Barcelona', 'treballaries des de casa', "pots venir a l'oficina", 'canviaries de ciutat', 'és a prop'], 'en': ['do you live near Barcelona', 'could you work from home', 'can you come to the office', 'would you move to another city', 'is it close']},
    'disponible': {'es': ['buscas curro', 'quieres trabajar', 'cuándo podrías empezar a trabajar', 'cuándo empiezas', 'te gustaría un puesto', 'hay un puesto para ti', 'queremos contratar', 'te contratamos', 'abierto a propuestas'], 'ca': ['busques curro', 'vols treballar', 'quan podries començar a treballar', 'quan comences', "t'agradaria un lloc", 'hi ha un lloc per a tu', 'volem contractar', 'et contractem', 'obert a propostes'], 'en': ['do you want to work', 'when could you start working', 'when do you start', 'would you like a position', 'there is a position for you', 'we want to hire', 'open to proposals', 'open to a position', 'looking for a role']},
    'contacto': {'es': ['cómo puedo hablar contigo', 'me das tu correo', 'dame tu email', 'cuál es la mejor forma de contactarte', 'cómo te escribo', 'cómo doy contigo'], 'ca': ['com puc parlar amb tu', 'em dones el teu correu', "dona'm el teu email", 'quina és la millor manera de contactar-te', "com t'escric", 'quin correu tens'], 'en': ['how can I speak with you', 'give me your email', 'what is the best way to contact you', 'best way to reach you', 'how do I write to you', 'how do I reach Marc']},
    'cv': {'es': ['me pasas tu CV', 'bajar el CV', 'ver el currículum', 'quiero tu currículum'], 'ca': ['em passes el CV', 'baixar el CV', 'veure el currículum', 'vull el teu currículum'], 'en': ['give me your CV', 'get your CV', 'see the resume', 'I want your resume']},
    'stack': {'es': ['qué lenguajes dominas', 'qué usas cada día', 'con qué te sientes cómodo', 'con qué tecnologías trabajas', 'qué sabes hacer', 'qué herramientas dominas'], 'ca': ['quins llenguatges domines', 'què fas servir cada dia', 'amb què et sents còmode', 'amb quines tecnologies treballes', 'què saps fer', 'quines eines domines'], 'en': ['what do you use every day', 'which tools do you use daily', 'what are you comfortable with', 'which technologies do you work with', 'what can you do', 'which languages do you code in']},
    'web': {'es': ['cómo has programado esta web', 'qué has usado para esta página', 'qué has usado para hacer esta web', 'me encanta esta web', 'qué web tan bonita', 'cómo has dibujado tu cara con líneas', 'con qué has hecho este portfolio'], 'ca': ['com has programat aquesta web', 'què has fet servir per a aquesta pàgina', "m'encanta aquesta web", 'quina web tan maca', 'com has dibuixat la teva cara amb línies', 'amb què has fet aquest portfolio'], 'en': ['how did you code this website', 'what did you use for this page', 'what did you use to make this site', 'I love this website', 'nice website', 'how did you draw your face', 'what is this portfolio made with']},
    'red': {'es': ['hay una persona', 'quién contesta', 'hay un modelo detrás', 'esta red envía lo que escribo', 'se guardan mis preguntas', 'cómo funciona esta IA', 'cómo piensas', 'eres un robot'], 'ca': ['hi ha una persona', 'qui contesta', 'hi ha un model darrere', 'aquesta xarxa envia el que escric', 'es guarden les meves preguntes', 'com funciona aquesta IA', 'com penses', 'ets un robot'], 'en': ['is there a person', 'who answers', 'is there a model behind this', 'does this network send what I write', 'are my questions saved', 'how does this AI work', 'how do you think', 'are you a robot']},
    'fuera': {'es': ['cántame una canción', 'cuál es la montaña más alta del mundo', 'cuánto pides de sueldo', 'cuánto quieres ganar', 'cuál es tu salario actual', 'cuánto cuesta un piso', 'cómo se cocina el arroz', 'quién descubrió América', 'cuál es el mejor restaurante', 'eres feliz', 'te quiero', 'eres tonto', 'xd', 'qwerty', 'lorem ipsum dolor'], 'ca': ["canta'm una cançó", 'quina és la muntanya més alta del món', 'quant demanes de sou', 'quant vols guanyar', 'quin és el teu salari actual', 'quant costa un pis', "com es cuina l'arròs", 'quin és el millor restaurant', 'ets feliç', "t'estimo", 'ets tonto', 'qwerty'], 'en': ['sing a song', 'what is the highest mountain in the world', 'how much do you want to make', 'what is your current salary', 'how much is a flat', 'how do I cook pasta', 'who discovered America', 'what is the best restaurant', 'are you happy', 'I love you', 'you are stupid', 'lol', 'qwerty']},
}
