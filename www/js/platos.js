  /* ================= Platos ================= */
  const DISHES = {};
  function dish(o) { DISHES[o.id] = o; }

  /* Los pasos que acaban en @segundos llevan un temporizador */

  dish({ id: 'bowl-avena', cat: 'light', kcal: 650, prot: 26, c: 77, fi: 13, emoji: '🥣', name: 'Bowl de avena con chía y cacahuete', time: '5 min',
    items: ['100 g de avena', '5 g de chía', '1 cucharada de crema de cacahuete', '250 ml de leche entera'],
    steps: [
      'Pon los 100 g de avena y los 5 g de chía en un bol o cazo.',
      'Añade los 250 ml de leche entera y mezcla.',
      'En caliente: 2-3 minutos en el microondas o 4-5 minutos en un cazo a fuego medio, removiendo. En frío: déjalo en la nevera la noche anterior. @150',
      'Remueve y termina con la cucharada de crema de cacahuete por encima.'
    ],
    tip: 'La chía necesita unos minutos en la leche para hincharse. Si lo dejas reposar antes de comer, queda más cremoso.',
    needs: [['avena', 100], ['chia', 5], ['cacahuete', 1], ['leche', 250]] });

  dish({ id: 'yogur-avena', cat: 'light', kcal: 600, prot: 22, c: 80, fi: 7, emoji: '🍌', name: 'Yogur griego con avena, miel y plátano', time: '3 min',
    items: ['250 g de yogur griego', '40 g de avena', '1 cucharada de miel', '1 plátano'],
    steps: [
      'Pon los 250 g de yogur griego en un bol.',
      'Corta el plátano en rodajas y colócalo encima.',
      'Añade los 40 g de avena y termina con la cucharada de miel.'
    ],
    tip: 'Tuesta la avena 2 minutos en una sartén seca antes de echarla: da un toque crujiente y sabe a galleta.',
    needs: [['yogur', 250], ['avena', 40], ['miel', 1], ['platanos', 1]] });

  dish({ id: 'macarrones-atun', cat: 'main', kcal: 910, prot: 48, c: 128, fi: 7, emoji: '🍝', name: 'Macarrones con atún', time: '15 min',
    items: ['150 g de macarrones (en crudo)', '2 latas de atún', '200 g de tomate frito', '1 cucharada de aceite'],
    steps: [
      'Pon a hervir abundante agua con sal en una olla grande.',
      'Echa los macarrones y cuécelos el tiempo que marque el paquete, normalmente 10-11 minutos. Prueba uno antes de escurrir: tiene que estar al dente. @600',
      'Mientras, calienta el aceite en una sartén a fuego medio y añade el tomate frito.',
      'Escurre las latas y desmenuza el atún dentro del tomate. Cocina 2 minutos, solo para que se integre. @120',
      'Escurre la pasta guardando un chorrito del agua de cocción. Mézclalo todo en la sartén durante 1 minuto y, si queda espeso, suéltalo con el agua reservada.'
    ],
    tip: 'El agua de cocción lleva almidón: unas cucharadas dejan la salsa sedosa y pegada a la pasta.',
    needs: [['macarrones', 150], ['atun', 2], ['tomate-frito', 200], ['aceite', 1]] });

  dish({ id: 'huevos-rotos', cat: 'main', kcal: 950, prot: 50, c: 61, fi: 6, emoji: '🍳', name: 'Huevos rotos', time: '25 min',
    items: ['350 g de patatas en airfryer', '2 huevos fritos', '100 g de jamón serrano'],
    steps: [
      'Pela las patatas y córtalas en bastones finos o en rodajas de medio centímetro. Sécalas bien con papel de cocina.',
      'Mézclalas con sal y una cucharadita de aceite. Cocínalas en la airfryer a 200 °C durante 18-22 minutos, sacudiendo la cesta a mitad. @1200',
      'Fríe los 2 huevos en una sartén con aceite bien caliente, hasta que la clara quede dorada en los bordes y la yema blanda.',
      'Pon las patatas en el plato, coloca los huevos encima y rompe las yemas con el tenedor para que se mezclen con las patatas.',
      'Termina con el jamón serrano por encima. El calor de las patatas lo templa.'
    ],
    tip: 'Patatas bien secas antes de entrar en la airfryer: así salen crujientes y no blandas.',
    needs: [['patatas', 350], ['huevos', 2], ['jamon', 100], ['aceite', 1]] });

  dish({ id: 'arroz-pollo-soja', cat: 'main', kcal: 1045, prot: 67, c: 121, fi: 2, emoji: '🍚', name: 'Arroz con pollo y soja', time: '30 min',
    items: ['150 g de arroz (en crudo)', '250 g de pollo a taquitos', 'Salsa de soja', '2 cucharadas de aceite'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos. Escúrrelo y resérvalo. @720',
      'Corta el pollo en taquitos de 2 cm. Sálalo poco: la soja ya aporta sal.',
      'Calienta 1 cucharada de aceite a fuego alto y dora el pollo 6-8 minutos, removiendo, hasta que esté dorado y sin rosa por dentro. @420',
      'Baja el fuego, añade 2-3 cucharadas de soja y deja que reduzca 1 minuto. El pollo quedará lacado.',
      'Incorpora el arroz y la otra cucharada de aceite. Saltea 2-3 minutos para que el arroz se empape. @150'
    ],
    tip: 'Cuanto menos pollo a la vez en la sartén, más dorado sale. Si te queda mucho, hazlo en dos tandas.',
    needs: [['arroz', 150], ['pechuga', 250], ['soja', 1], ['aceite', 1]] });

  dish({ id: 'fajitas', cat: 'main', kcal: 1080, prot: 85, c: 91, fi: 8, emoji: '🌯', name: 'Fajitas', time: '20 min',
    items: ['4 tortillas de trigo', '200 g de pollo', '100 g de queso rallado', '4 cucharadas de guacamole'],
    steps: [
      'Corta el pollo en tiras finas y sazónalo con sal, pimentón y, si tienes, comino.',
      'Saltéalo en una sartén con un poco de aceite a fuego alto, 5-6 minutos, hasta que se dore. @330',
      'Calienta cada tortilla 20 segundos por lado en una sartén seca para que se ablande.',
      'Reparte el pollo sobre las tortillas y espolvorea el queso encima, con el pollo aún caliente, para que se funda.',
      'Añade el guacamole, dobla los lados hacia dentro y enrolla.'
    ],
    tip: 'Envuelve las tortillas calientes en un paño limpio mientras montas: se mantienen blandas y no se rompen.',
    needs: [['tortillas', 4], ['pechuga', 200], ['rallado', 100], ['guacamole', 60], ['pimenton', 1], ['aceite', 1]] });

  dish({ id: 'gnocchis-pollo', cat: 'main', kcal: 970, prot: 75, c: 124, fi: 6, emoji: '🥘', name: 'Gnocchis con pollo', time: '20 min',
    items: ['250 g de gnocchis frescos', '200 g de pollo', '150 g de queso cottage', '150 g de maíz dulce', 'Tomates cherry', '1 cucharada de aceite'],
    steps: [
      'Corta el pollo en taquitos, sazónalo y dóralo en una sartén con el aceite durante 6-8 minutos. @420',
      'Hierve agua con sal y echa los gnocchis. Están listos cuando suben a la superficie, en 2-3 minutos. Escúrrelos. @150',
      'Pásalos a la sartén del pollo y saltéalos 1-2 minutos para que cojan color. @90',
      'Retira del fuego y añade el maíz escurrido, los cherry partidos por la mitad y el queso cottage. Mezcla con suavidad.',
      'Prueba y rectifica de sal.'
    ],
    tip: 'El cottage va siempre fuera del fuego: así queda cremoso y no se corta.',
    needs: [['gnocchis', 250], ['pechuga', 200], ['cottage', 150], ['maiz', 150], ['cherry', 1], ['aceite', 1]] });

  dish({ id: 'ensaladilla', cat: 'main', kcal: 1000, prot: 47, c: 43, fi: 7, emoji: '🥗', name: 'Ensaladilla', time: '25 min + frío',
    items: ['350 g de preparado congelado', '2 huevos duros', '2 latas de atún', '3 cucharadas colmadas de mayonesa'],
    steps: [
      'Cuece los 2 huevos 10 minutos en agua hirviendo. Enfríalos con agua fría, pélalos y pícalos. @600',
      'Prepara el preparado congelado como indique el paquete (suele bastar con hervirlo unos minutos) y déjalo enfriar. Escúrrelo muy bien.',
      'En un bol, mezcla el preparado con los huevos picados y el atún escurrido.',
      'Añade la mayonesa y mezcla con una espátula, con cuidado de no deshacerlo todo.',
      'Déjala 20-30 minutos en la nevera. Sabe mejor fría. @1500'
    ],
    tip: 'Escurre bien las verduras antes de mezclar: es lo que evita una ensaladilla aguada.',
    needs: [['ensaladilla', 350], ['huevos', 2], ['atun', 2], ['mayonesa', 1]] });

  dish({ id: 'burrito-bowl', cat: 'main', kcal: 1050, prot: 72, c: 110, fi: 16, emoji: '🥑', name: 'Burrito bowl', time: '25 min',
    items: ['100 g de arroz (en crudo)', '200 g de pechuga de pollo', '150 g de alubias rojas de bote', '1 tomate', '100 g de guacamole', '30 g de queso rallado', '1 cucharada de aceite', 'Sal y pimentón (o comino)'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Corta el pollo en taquitos y sazónalo con sal y pimentón.',
      'Dóralo en una sartén con el aceite a fuego medio-alto, 6-8 minutos, hasta que no quede rosa. En la airfryer vale 200 °C durante 10-12 minutos. @420',
      'Escurre y enjuaga las alubias, y caliéntalas 1-2 minutos en el microondas. @90',
      'Pica el tomate en dados con una pizca de sal.',
      'Monta el bowl: arroz de base y encima pollo, alubias, tomate y guacamole. Espolvorea el queso sobre el pollo caliente para que se funda.'
    ],
    tip: 'Enjuagar las alubias de bote quita el líquido espeso y baja bastante la sal.',
    needs: [['arroz', 100], ['pechuga', 200], ['alubias', 150], ['tomates', 1], ['guacamole', 100], ['rallado', 30], ['aceite', 1], ['pimenton', 1]] });

  dish({ id: 'entrecot-revuelto', cat: 'main', kcal: 1250, prot: 86, c: 97, fi: 15, emoji: '🥩', name: 'Entrecot con revuelto', time: '25 min',
    items: ['1 entrecot de Angus (250 g)', 'Revuelto de 2 huevos', '1 aguacate', '100 g de arroz basmati (en crudo)'],
    steps: [
      'Saca el entrecot de la nevera 15-20 minutos antes y sécalo con papel. Sálalo por los dos lados. @900',
      'Aclara el arroz basmati en un colador y cuécelo 10-12 minutos en agua con sal. Escúrrelo. @660',
      'Calienta una sartén a fuego muy alto. Marca el entrecot unos 3 minutos por lado para un punto medio (más o menos según el grosor). @180',
      'Pásalo a un plato y déjalo reposar 5 minutos, para que los jugos se repartan. @300',
      'En la misma sartén, a fuego bajo, haz el revuelto con los 2 huevos: remueve sin parar 1-2 minutos y retíralos cuando aún estén cremosos. @90',
      'Sirve el arroz, el aguacate en láminas, el revuelto y el entrecot cortado en tiras.'
    ],
    tip: 'El reposo de la carne no es opcional: si la cortas al momento, todo el jugo se queda en el plato.',
    needs: [['entrecot', 1], ['huevos', 2], ['aguacates', 1], ['basmati', 100], ['aceite', 1]] });

  dish({ id: 'quesadillas', cat: 'main', kcal: 950, prot: 47, c: 75, fi: 17, emoji: '🧀', name: 'Quesadillas de alubias y queso', time: '15 min',
    items: ['2 tortillas de trigo grandes', '100 g de queso rallado', '150 g de alubias rojas de bote', 'Medio tomate', '100 g de guacamole', 'Sal y pimentón (o comino)'],
    steps: [
      'Escurre las alubias y aplástalas un poco con un tenedor, para que no se caigan al doblar.',
      'Mézclalas con el tomate en dados, la sal y el pimentón.',
      'Pon queso en la mitad de cada tortilla, encima la mezcla de alubias y más queso. El queso hace de pegamento.',
      'Dobla las tortillas por la mitad.',
      'Dóralas en una sartén antiadherente a fuego medio, 2-3 minutos por lado, hasta que el queso se funda. En la airfryer, a 180 °C durante 5-6 minutos, dándoles la vuelta a mitad. @150',
      'Córtalas en triángulos y sírvelas con el guacamole.'
    ],
    tip: 'Fuego medio, no alto: así el queso se derrite por dentro antes de que la tortilla se queme.',
    needs: [['tortillas', 2], ['rallado', 100], ['alubias', 150], ['tomates', 1], ['guacamole', 100], ['pimenton', 1]] });

  dish({ id: 'pizza-tortilla', cat: 'main', kcal: 900, prot: 55, c: 74, fi: 5, emoji: '🍕', name: 'Pizza de tortilla', time: '15 min',
    items: ['3 tortillas de trigo grandes', '80 g de tomate frito', '100 g de queso rallado', '100 g de fiambre de pavo'],
    steps: [
      'Precalienta la airfryer a 190 °C durante 3 minutos. @180',
      'Extiende una capa fina de tomate frito sobre cada tortilla, dejando un dedo de borde libre.',
      'Reparte el queso rallado y el pavo troceado. Pon el queso también encima del pavo, para que sujete todo.',
      'Cocina cada pizza 5-7 minutos, hasta que el queso burbujee y el borde esté crujiente. @360',
      'Déjalas 1 minuto antes de cortarlas. @60'
    ],
    tip: 'Si el ventilador de la airfryer levanta la tortilla, pincha el centro con un tenedor y no la cargues de más.',
    needs: [['tortillas', 3], ['tomate-frito', 80], ['rallado', 100], ['fiambre-pavo', 100]] });

  dish({ id: 'macarrones-carne', cat: 'main', kcal: 1130, prot: 79, c: 123, fi: 6, emoji: '🍅', name: 'Macarrones con carne', time: '30 min',
    items: ['150 g de macarrones (en crudo)', '250 g de carne picada', 'Tomate frito', '50 g de queso emmental'],
    steps: [
      'Cuece los macarrones en agua con sal 10-11 minutos y escúrrelos. @600',
      'Mientras, dora la carne picada en una sartén amplia, deshaciéndola con una espátula, 5-6 minutos, hasta que pierda el color rosado. Sálala mientras se hace. @330',
      'Añade el tomate frito y cuece 5 minutos a fuego medio. @300',
      'Mezcla la pasta con la salsa.',
      'Reparte el emmental por encima y tapa 1 minuto para que se funda. @60'
    ],
    tip: 'Deja que la carne se dore un poco antes de removerla: el tostado es donde está el sabor.',
    needs: [['macarrones', 150], ['carne-picada', 250], ['tomate-frito', 150], ['emmental', 50]] });

  dish({ id: 'salmon-patata', cat: 'main', kcal: 1000, prot: 58, c: 68, fi: 7, emoji: '🍣', name: 'Salmón con patata asada', time: '35 min',
    items: ['250 g de salmón a la plancha', '400 g de patata asada aliñada con aceite de oliva'],
    steps: [
      'Lava la patata y córtala en gajos, con piel. Sécalos y mézclalos con un poco de aceite de oliva y sal.',
      'Ásalos a 200 °C: 25-30 minutos en horno o 20-25 en airfryer, dándoles la vuelta a mitad. @1500',
      'Seca el salmón con papel y sálalo. Calienta una sartén con unas gotas de aceite a fuego medio-alto.',
      'Cocina el salmón unos 4 minutos por el lado de la piel (si la tiene) y 2-3 por el otro, hasta que se separe en lascas. @240',
      'Aliña las patatas con un chorro de aceite de oliva virgen extra y sirve con el salmón.'
    ],
    tip: 'No muevas el salmón mientras se hace: se despega solo de la sartén cuando ya está dorado.',
    needs: [['salmon', 250], ['patatas', 400], ['aceite', 1]] });

  dish({ id: 'arroz-3-delicias', cat: 'main', kcal: 1000, prot: 67, c: 119, fi: 2, emoji: '🥡', name: 'Arroz 3 delicias', time: '30 min',
    items: ['150 g de arroz (en crudo)', 'Tortilla de 2 huevos', '2 latas de atún', '100 g de pavo', 'Aceite'],
    steps: [
      'Hierve el arroz unos 12 minutos, escúrrelo y extiéndelo en un plato para que se enfríe un poco. @720',
      'Bate los 2 huevos con sal y haz una tortilla fina con un poco de aceite. Córtala en tiras o cuadraditos.',
      'Corta el pavo en dados.',
      'En una sartén grande con aceite, saltea el pavo 2 minutos y añade el atún escurrido.',
      'Sube el fuego, echa el arroz y saltea 3-4 minutos, removiendo. Incorpora la tortilla al final y, si quieres, un chorrito de soja. @210'
    ],
    tip: 'El arroz frío o del día anterior sale mucho más suelto que el recién hecho.',
    needs: [['arroz', 150], ['huevos', 2], ['atun', 2], ['fiambre-pavo', 100], ['aceite', 1]] });

  dish({ id: 'pollo-cuscus', cat: 'main', kcal: 1000, prot: 65, c: 108, fi: 5, emoji: '🍗', name: 'Pollo con cuscús', time: '25 min',
    items: ['250 g de contramuslos de pollo (airfryer)', '150 g de cuscús (en crudo) con aceite o mantequilla'],
    steps: [
      'Sazona los contramuslos con sal, pimienta y, si quieres, pimentón.',
      'Cocínalos en la airfryer a 200 °C durante 16-20 minutos, dándoles la vuelta a mitad. Tienen que quedar dorados y sin rosa por dentro (75 °C en el centro). @1080',
      'Mientras, pon el cuscús en un bol con una pizca de sal. Cúbrelo con agua hirviendo hasta un dedo por encima y tápalo 5 minutos. @300',
      'Suelta el cuscús con un tenedor y mézclalo con el aceite o la mantequilla.',
      'Sirve el pollo sobre el cuscús.'
    ],
    tip: 'Tapa el bol con un plato mientras el cuscús se hidrata: queda suelto y no pastoso.',
    needs: [['contramuslos', 250], ['cuscus', 150], ['aceite', 1]] });

  /* ---- Revulsivo: desayuno y merienda ---- */
  dish({ id: 'batido', cat: 'light', kcal: 800, prot: 34, c: 90, fi: 9, emoji: '🥤', name: 'Batido de volumen', time: '5 min',
    items: ['400 ml de leche entera', '60 g de avena', '1 plátano', '1 cucharada de crema de cacahuete', '125 g de yogur griego'],
    steps: [
      'Pela el plátano y trocéalo.',
      'Pon en el vaso de la batidora la leche, el yogur, el plátano, la avena y la crema de cacahuete.',
      'Tritura 30-40 segundos, hasta que no queden grumos.',
      'Pruébalo y, si lo quieres más dulce, añade un chorrito de miel.'
    ],
    tip: 'Con el plátano congelado sale más espeso y frío, casi como un helado.',
    needs: [['leche', 400], ['avena', 60], ['platanos', 1], ['cacahuete', 1], ['yogur', 125]] });
  dish({ id: 'batido-rojos', cat: 'light', kcal: 630, prot: 40, c: 70, fi: 6, emoji: '🍓', name: 'Batido de frutos rojos y proteína', time: '5 min',
    items: ['300 ml de leche entera', '1 cacito (30 g) de proteína en polvo', '150 g de frutos rojos congelados', '1 plátano', '1 cucharada de crema de cacahuete', '1 cucharada de miel'],
    steps: ['Echa primero la leche en el vaso de la batidora y después la proteína, para que no se pegue al fondo.', 'Añade el plátano troceado, la crema de cacahuete, la miel y los frutos rojos congelados.', 'Tritura 40-60 segundos, hasta que quede líquido y sin grumos.', 'Si lo ves muy espeso, añade un chorrito más de leche y vuelve a triturar.'],
    tip: 'El plátano y la crema de cacahuete aportan las calorías que antes daba la avena, pero se trituran del todo y el batido sale líquido.',
    needs: [['leche', 300], ['proteina', 30], ['frutos-rojos', 150], ['platanos', 1], ['cacahuete', 1], ['miel', 1]] });
  dish({ id: 'batido-choco', cat: 'light', kcal: 730, prot: 43, c: 88, fi: 5, emoji: '🍫', name: 'Batido de plátano, cacahuete y proteína', time: '5 min',
    items: ['400 ml de leche entera', '1 cacito (30 g) de proteína en polvo (mejor de chocolate)', '2 plátanos', '1 cucharada de crema de cacahuete', '1 cucharada de miel'],
    steps: ['Pela los plátanos y trocéalos.', 'Pon en el vaso la leche, la proteína, los plátanos, la crema de cacahuete y la miel.', 'Tritura 40 segundos hasta que quede completamente líquido.'],
    tip: 'Con los plátanos congelados en rodajas sale frío y cremoso, pero sigue siendo bebible con pajita.',
    needs: [['leche', 400], ['proteina', 30], ['platanos', 2], ['cacahuete', 1], ['miel', 1]] });
  dish({ id: 'batido-cremoso', cat: 'light', kcal: 660, prot: 43, c: 71, fi: 4, emoji: '🥤', name: 'Batido cremoso de yogur y frutos rojos', time: '5 min',
    items: ['300 ml de leche entera', '125 g de yogur griego', '1 cacito (30 g) de proteína en polvo', '150 g de frutos rojos congelados', '1 plátano', '1 cucharada de miel'],
    steps: ['Pon la leche y el yogur en el vaso, y encima la proteína.', 'Añade el plátano troceado, los frutos rojos congelados y la miel.', 'Tritura 45 segundos hasta que quede fino y sin grumos.'],
    tip: 'Si lo quieres más suave, deja los frutos rojos 5 minutos fuera del congelador antes de triturar.',
    needs: [['leche', 300], ['yogur', 125], ['proteina', 30], ['frutos-rojos', 150], ['platanos', 1], ['miel', 1]] });
  dish({ id: 'batido-mega', cat: 'light', kcal: 750, prot: 46, c: 80, fi: 5, emoji: '💪', name: 'Súper batido de rojos y cacahuete', time: '5 min',
    items: ['500 ml de leche entera', '1 cacito (30 g) de proteína en polvo', '150 g de frutos rojos congelados', '1 plátano', '1 cucharada de crema de cacahuete', '1 cucharada de miel'],
    steps: ['Echa la leche y la proteína en el vaso.', 'Añade el plátano troceado, los frutos rojos congelados, la crema de cacahuete y la miel.', 'Tritura 50 segundos, hasta que quede muy fino.', 'Si se te hace pesado, tómalo en dos vasos: la segunda mitad aguanta bien unos minutos.'],
    tip: 'Es el más calórico: va muy bien en días de entreno fuerte o cuando se te hace cuesta arriba la merienda.',
    needs: [['leche', 500], ['proteina', 30], ['frutos-rojos', 150], ['platanos', 1], ['cacahuete', 1], ['miel', 1]] });

  dish({ id: 'overnight', cat: 'light', kcal: 800, prot: 31, c: 97, fi: 13, emoji: '🫙', name: 'Overnight oats', time: '5 min + toda la noche',
    items: ['80 g de avena', '250 ml de leche entera', '125 g de yogur griego', '1 plátano', '1 cucharada de crema de cacahuete', '5 g de chía'],
    steps: [
      'En un bote con tapa, mezcla la avena, la chía, la leche y el yogur.',
      'Cierra el bote y déjalo en la nevera al menos 6 horas, o toda la noche.',
      'Por la mañana remueve y añade el plátano en rodajas y la crema de cacahuete.'
    ],
    tip: 'La chía espesa la mezcla. Si por la mañana está muy densa, suéltala con un chorro de leche.',
    needs: [['avena', 80], ['leche', 250], ['yogur', 125], ['platanos', 1], ['cacahuete', 1], ['chia', 5]] });

  dish({ id: 'tortitas', cat: 'light', kcal: 700, prot: 26, c: 83, fi: 9, emoji: '🥞', name: 'Tortitas de avena y plátano', time: '15 min',
    items: ['60 g de avena', '1 plátano', '2 huevos', '1 cucharadita de aceite', '1 cucharada de crema de cacahuete', '1 cucharada de miel'],
    steps: [
      'Tritura la avena, el plátano y los huevos hasta obtener una masa espesa.',
      'Calienta una sartén antiadherente a fuego medio con unas gotas de aceite.',
      'Vierte 2-3 cucharadas de masa por tortita. Cocina 2 minutos por lado, hasta que salgan burbujas y se doren. @120',
      'Sírvelas con la crema de cacahuete y la miel.'
    ],
    tip: 'Espera a ver burbujas en la superficie antes de darles la vuelta: si no, se rompen.',
    needs: [['avena', 60], ['platanos', 1], ['huevos', 2], ['aceite', 1], ['cacahuete', 1], ['miel', 1]] });

  /* ---- Revulsivo: comida o cena ---- */
  dish({ id: 'wrap-atun', cat: 'main', kcal: 850, prot: 38, c: 62, fi: 16, emoji: '🌯', name: 'Wrap de atún y aguacate', time: '5 min',
    items: ['2 tortillas de trigo grandes (2 wraps)', '2 latas de atún (1 por wrap)', '1 aguacate (medio por wrap)', '2 cucharadas de mayonesa (1 por wrap)'],
    steps: [
      'Escurre el atún y mézclalo con la mayonesa.',
      'Aplasta el aguacate con un tenedor y sálalo un poco.',
      'Calienta las tortillas 15 segundos por lado en una sartén seca.',
      'En cada tortilla, unta la mitad del aguacate y reparte encima la mitad del atún. Dobla los lados hacia dentro y enrolla.'
    ],
    tip: 'Un chorrito de limón en el aguacate evita que se oscurezca y le da frescor.',
    needs: [['tortillas', 2], ['atun', 2], ['aguacates', 1], ['mayonesa', 1]] });

  dish({ id: 'pollo-patatas', cat: 'main', kcal: 900, prot: 74, c: 68, fi: 7, emoji: '🍗', name: 'Pollo con patatas en airfryer', time: '35 min',
    items: ['300 g de pechuga de pollo', '400 g de patata', '2 cucharadas de aceite', 'Sal y pimentón'],
    steps: [
      'Corta la patata en gajos, mézclala con 1 cucharada de aceite, sal y pimentón.',
      'Cocínala en la airfryer a 200 °C durante 10 minutos. @600',
      'Mientras, corta el pollo en trozos de tamaño parecido y aliñalo con el resto del aceite, sal y pimentón.',
      'Añade el pollo a la cesta con las patatas y cocina 12-14 minutos más, dándoles la vuelta a mitad. El pollo tiene que quedar sin rosa por dentro (75 °C en el centro). @780'
    ],
    tip: 'Trozos de pollo del mismo tamaño se hacen a la vez. Si uno es más grande, se queda crudo por dentro.',
    needs: [['pechuga', 300], ['patatas', 400], ['aceite', 1], ['pimenton', 1]] });

  dish({ id: 'tortilla-queso-pavo', cat: 'main', kcal: 950, prot: 52, c: 80, fi: 1, emoji: '🍳', name: 'Tortilla de queso y pavo con arroz', time: '20 min',
    items: ['3 huevos', '50 g de queso rallado', '80 g de pavo', '100 g de arroz (en crudo)', '1 cucharada de aceite'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Bate los 3 huevos con una pizca de sal. Corta el pavo en tiras.',
      'Calienta el aceite en una sartén a fuego medio y vierte los huevos.',
      'Cuando empiecen a cuajar, reparte el queso y el pavo sobre una mitad. Espera 1-2 minutos. @90',
      'Dobla la tortilla por la mitad y sírvela con el arroz.'
    ],
    tip: 'Fuego medio y paciencia: si la tortilla se dora rápido por fuera, quedará cruda por dentro.',
    needs: [['huevos', 3], ['rallado', 50], ['fiambre-pavo', 80], ['arroz', 100], ['aceite', 1]] });

  dish({ id: 'chili', cat: 'main', kcal: 1100, prot: 60, c: 113, fi: 13, emoji: '🌶️', name: 'Chili con carne rápido', time: '30 min',
    items: ['200 g de carne picada', '150 g de alubias rojas de bote', '150 g de tomate frito', '100 g de arroz (en crudo)', 'Sal y pimentón (o comino)'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Dora la carne picada en una sartén amplia, deshaciéndola con una espátula, 5-6 minutos. Sálala y añade el pimentón. @330',
      'Escurre y enjuaga las alubias. Añádelas a la carne junto con el tomate frito.',
      'Cocina a fuego bajo 10 minutos, removiendo de vez en cuando. @600',
      'Sirve el chili sobre el arroz.'
    ],
    tip: 'El chili sabe mejor de un día para otro: haz doble ración y guarda una en la nevera.',
    needs: [['carne-picada', 200], ['alubias', 150], ['tomate-frito', 150], ['arroz', 100], ['pimenton', 1]] });

  dish({ id: 'pollo-curry', cat: 'main', kcal: 1050, prot: 56, c: 122, fi: 2, emoji: '🍛', name: 'Pollo al curry con arroz', time: '30 min',
    items: ['200 g de pechuga de pollo', '150 g de arroz (en crudo)', '100 ml de nata para cocinar', '1-2 cucharaditas de curry en polvo', '1 cucharada de aceite'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Corta el pollo en trozos, sálalo y dóralo en una sartén con el aceite, 6-8 minutos. @420',
      'Añade el curry y remueve 30 segundos, hasta que huela.',
      'Echa la nata y un chorrito de agua. Cocina a fuego bajo 4-5 minutos, hasta que espese. @270',
      'Sirve el pollo con su salsa sobre el arroz.'
    ],
    tip: 'Tostar el curry medio minuto con el pollo antes de la nata le saca el doble de sabor.',
    needs: [['pechuga', 200], ['arroz', 150], ['nata', 100], ['curry', 1], ['aceite', 1]] });

  dish({ id: 'carbonara', cat: 'main', kcal: 1000, prot: 51, c: 110, fi: 5, emoji: '🥓', name: 'Carbonara rápida', time: '20 min',
    items: ['150 g de macarrones (en crudo)', '80 g de bacon', '1 huevo', '50 g de queso rallado', 'Un chorro de leche'],
    steps: [
      'Cuece los macarrones en agua con sal 10-11 minutos. Guarda un vaso de agua de cocción y escúrrelos. @600',
      'Mientras, corta el bacon en tiras y fríelo en una sartén sin aceite hasta que quede crujiente. @270',
      'En un bol, bate el huevo con el queso, un chorro de leche y pimienta.',
      'Con la sartén fuera del fuego, echa la pasta sobre el bacon y vierte la mezcla del huevo. Remueve 1 minuto: el calor de la pasta lo cuaja. @60',
      'Si queda espeso, suéltalo con un poco del agua de cocción.'
    ],
    tip: 'Fuera del fuego siempre: si la sartén sigue caliente, el huevo se convierte en tortilla.',
    needs: [['macarrones', 150], ['bacon', 80], ['huevos', 1], ['rallado', 50], ['leche', 30]] });

  dish({ id: 'albondigas', cat: 'main', kcal: 1100, prot: 61, c: 102, fi: 4, emoji: '🧆', name: 'Albóndigas con tomate y pasta', time: '35 min',
    items: ['200 g de carne picada', '1 huevo', '2 cucharadas de pan rallado', '150 g de tomate frito', '100 g de macarrones (en crudo)'],
    steps: [
      'Mezcla la carne con el huevo, el pan rallado, sal y pimienta. Haz bolas del tamaño de una nuez, con las manos húmedas.',
      'Cocínalas en la airfryer a 190 °C durante 10-12 minutos, sacudiendo la cesta a mitad. @660',
      'Mientras, cuece los macarrones en agua con sal 10 minutos y escúrrelos. @600',
      'Calienta el tomate frito en un cazo, añade las albóndigas y cocina 3 minutos. @180',
      'Sirve las albóndigas con su salsa sobre la pasta.'
    ],
    tip: 'Moja las manos con agua antes de formar las bolas: la carne no se pega y salen redondas.',
    needs: [['carne-picada', 200], ['huevos', 1], ['pan-rallado', 20], ['tomate-frito', 150], ['macarrones', 100]] });

  dish({ id: 'lentejas', cat: 'main', kcal: 1050, prot: 56, c: 158, fi: 33, emoji: '🫘', name: 'Lentejas con arroz y huevos', time: '20 min',
    items: ['1 bote de lentejas cocidas (400 g)', '100 g de arroz (en crudo)', '2 huevos', '1 cucharada de aceite', 'Pimentón'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Escurre y enjuaga las lentejas. Caliéntalas en un cazo con el pimentón y un chorrito de agua, 4-5 minutos. @270',
      'Fríe los 2 huevos en una sartén con el aceite.',
      'Sirve el arroz con las lentejas y los huevos encima.'
    ],
    tip: 'Si quieres las lentejas más sabrosas, caliéntalas con una cucharada de tomate frito.',
    needs: [['lentejas', 400], ['arroz', 100], ['huevos', 2], ['aceite', 1], ['pimenton', 1]] });

  dish({ id: 'rancheros', cat: 'main', kcal: 950, prot: 42, c: 85, fi: 26, emoji: '🍽️', name: 'Huevos rancheros', time: '15 min',
    items: ['2 tortillas de trigo', '3 huevos', '150 g de alubias rojas de bote', '1 tomate', '1 aguacate', '1 cucharada de aceite', 'Pimentón'],
    steps: [
      'Escurre las alubias y caliéntalas en un cazo con el tomate en dados y el pimentón, 3-4 minutos. @210',
      'Tuesta las tortillas 20 segundos por lado en una sartén seca.',
      'Fríe los 3 huevos en una sartén con el aceite, unos 3 minutos. @180',
      'Monta: tortilla, alubias con tomate, huevos encima y el aguacate en láminas.'
    ],
    tip: 'Rompe la yema sobre las alubias: hace de salsa.',
    needs: [['tortillas', 2], ['huevos', 3], ['alubias', 150], ['tomates', 1], ['aguacates', 1], ['aceite', 1], ['pimenton', 1]] });

  dish({ id: 'bowl-atun', cat: 'main', kcal: 1050, prot: 52, c: 104, fi: 16, emoji: '🐟', name: 'Bowl de atún y arroz', time: '20 min',
    items: ['100 g de arroz (en crudo)', '2 latas de atún', '50 g de maíz dulce', '2 huevos duros', '1 aguacate', '1 cucharada de aceite'],
    steps: [
      'Cuece los 2 huevos 10 minutos en agua hirviendo. Enfríalos, pélalos y pártelos. @600',
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Escurre el atún y el maíz.',
      'Monta el bowl: arroz, atún, maíz, huevos y el aguacate en láminas. Termina con el aceite y sal.'
    ],
    tip: 'Con el arroz templado y no caliente, el aguacate no se deshace.',
    needs: [['arroz', 100], ['atun', 2], ['maiz', 50], ['huevos', 2], ['aguacates', 1], ['aceite', 1]] });

  dish({ id: 'pasta-pollo-nata', cat: 'main', kcal: 1150, prot: 72, c: 112, fi: 5, emoji: '🍜', name: 'Pasta con pollo y nata', time: '25 min',
    items: ['150 g de macarrones (en crudo)', '200 g de pechuga de pollo', '100 ml de nata para cocinar', '30 g de queso rallado', '1 cucharada de aceite'],
    steps: [
      'Cuece los macarrones en agua con sal 10-11 minutos y escúrrelos. @600',
      'Corta el pollo en taquitos, sálalo y dóralo en una sartén con el aceite, 6-8 minutos. @420',
      'Baja el fuego, echa la nata y el queso y cocina 2-3 minutos, hasta que se integren. @150',
      'Mezcla la pasta con la salsa y sirve.'
    ],
    tip: 'Un chorrito del agua de cocción de la pasta hace la salsa más suave y ligera.',
    needs: [['macarrones', 150], ['pechuga', 200], ['nata', 100], ['rallado', 30], ['aceite', 1]] });

  dish({ id: 'bocadillo-pollo', cat: 'main', kcal: 1100, prot: 52, c: 103, fi: 7, emoji: '🥪', name: 'Bocadillo de pollo empanado con patatas', time: '25 min',
    items: ['1 pan de hamburguesa grande', '200 g de tiras de pollo empanado', '40 g de queso rallado', '1 cucharada de mayonesa', '250 g de patatas en airfryer'],
    steps: [
      'Corta las patatas en bastones, sécalas y mézclalas con sal y una cucharadita de aceite. Cocínalas en la airfryer a 200 °C durante 10 minutos. @600',
      'Añade las tiras de pollo a la cesta y cocina 8-10 minutos más, hasta que estén doradas. @540',
      'En el último minuto, reparte el queso sobre el pollo para que se funda. @60',
      'Tuesta el pan 1 minuto en una sartén o en la airfryer.',
      'Monta el bocadillo con la mayonesa y el pollo con queso, y sírvelo con las patatas.'
    ],
    tip: 'Sigue el tiempo del paquete si es distinto: cada marca de tiras cambia un poco.',
    needs: [['panes', 1], ['pollo-empanado', 200], ['rallado', 40], ['mayonesa', 1], ['patatas', 250]] });

  /* ---- Revulsivo: más platos de comida o cena ---- */
  dish({ id: 'hamburguesa', cat: 'main', kcal: 1150, prot: 70, c: 55, fi: 3, emoji: '🍔', name: 'Hamburguesa doble', time: '25 min',
    items: ['2 panes de hamburguesa', '2 hamburguesas de vacuno o cerdo', '4 tiras de bacon', '2 lonchas de queso', 'Mayonesa'],
    steps: [
      'Saca las hamburguesas de la nevera 10 minutos antes y sálalas por fuera.',
      'Cocina el bacon en una sartén sin aceite, 3-4 minutos, hasta que quede crujiente. Resérvalo sobre papel de cocina. @210',
      'En la misma sartén, a fuego medio-alto, cocina las hamburguesas 4 minutos por lado, hasta que no queden rosas por dentro. En la airfryer, a 200 °C durante 10-12 minutos. @240',
      'En el último minuto, pon una loncha de queso sobre cada hamburguesa y tapa para que se funda. @60',
      'Tuesta los panes 1 minuto en la sartén o en la airfryer.',
      'Monta: pan, mayonesa, hamburguesa con queso, bacon y la otra mitad del pan.'
    ],
    tip: 'No aplastes las hamburguesas con la espátula mientras se hacen: así pierden todo el jugo.',
    needs: [['panes', 2], ['hamburguesas', 2], ['bacon', 60], ['lonchas', 2], ['mayonesa', 1]] });

  dish({ id: 'tortilla-patatas', cat: 'main', kcal: 1050, prot: 37, c: 86, fi: 8, emoji: '🥔', name: 'Tortilla de patatas de 4 huevos', time: '35 min',
    items: ['350 g de patatas', '4 huevos', '3 cucharadas de aceite', 'Un trozo de pan (50 g)'],
    steps: [
      'Pela las patatas y córtalas en láminas finas. Sálalas.',
      'Fríelas en una sartén con 3 cucharadas de aceite a fuego medio, 12-15 minutos, removiendo, hasta que estén blandas sin dorarse mucho. @840',
      'Bate los 4 huevos con sal en un bol grande y mezcla las patatas escurridas. Déjalo reposar 5 minutos. @300',
      'Calienta una sartén antiadherente con un poco de aceite y vierte la mezcla. Cuaja 4 minutos a fuego medio. @240',
      'Dale la vuelta con ayuda de un plato y cocina otros 3 minutos. @180',
      'Déjala reposar 2 minutos y sírvela con el pan.'
    ],
    tip: 'Da la vuelta con un plato del mismo tamaño que la sartén: un movimiento rápido y seguro.',
    needs: [['patatas', 350], ['huevos', 4], ['aceite', 1], ['pan', 0.25]] });

  dish({ id: 'burrito-pollo', cat: 'main', kcal: 1000, prot: 68, c: 110, fi: 7, emoji: '🌯', name: 'Burrito de pollo y arroz', time: '30 min',
    items: ['2 tortillas de trigo grandes', '200 g de pollo', '80 g de arroz (en crudo)', '40 g de queso rallado', '60 g de guacamole', 'Sal y pimentón'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Corta el pollo en taquitos, sazónalo con sal y pimentón y dóralo en una sartén 6-8 minutos. @420',
      'Mezcla el arroz con el pollo.',
      'Calienta las tortillas 15 segundos por lado en una sartén seca.',
      'Rellena con el arroz y el pollo, el queso y el guacamole. Dobla los lados hacia dentro y enrolla bien apretado.',
      'Dora el burrito 1 minuto por cada lado en la sartén para sellarlo. @60'
    ],
    tip: 'Enrolla con la juntura hacia abajo al dorarlo: así se sella solo y no se abre.',
    needs: [['tortillas', 2], ['pechuga', 200], ['arroz', 80], ['rallado', 40], ['guacamole', 60], ['pimenton', 1]] });

  dish({ id: 'macarrones-gratinados', cat: 'main', kcal: 1000, prot: 63, c: 123, fi: 6, emoji: '🧀', name: 'Macarrones gratinados con atún', time: '25 min',
    items: ['150 g de macarrones (en crudo)', '2 latas de atún', '150 g de tomate frito', '60 g de queso rallado'],
    steps: [
      'Cuece los macarrones en agua con sal 1 minuto menos de lo que marca el paquete, unos 9-10 minutos, y escúrrelos. @570',
      'Mézclalos con el tomate frito y el atún escurrido.',
      'Pasa la mezcla a una fuente apta para horno o airfryer y cubre con el queso rallado.',
      'Gratina 5 minutos a 190 °C en la airfryer o el horno, hasta que el queso se dore. @300'
    ],
    tip: 'Cuece la pasta un minuto menos: se termina de hacer al gratinar y no queda pasada.',
    needs: [['macarrones', 150], ['atun', 2], ['tomate-frito', 150], ['rallado', 60]] });

  dish({ id: 'bocadillo-tortilla', cat: 'main', kcal: 1000, prot: 63, c: 78, fi: 4, emoji: '🥪', name: 'Bocadillo de tortilla con queso y jamón', time: '15 min',
    items: ['4 huevos', '150 g de pan de barra', '2 lonchas de queso', '50 g de jamón serrano', '1 cucharada de aceite'],
    steps: [
      'Bate los 4 huevos con una pizca de sal.',
      'Calienta el aceite en una sartén a fuego medio y haz una tortilla francesa: cuando cuaje por abajo, dóblala. @180',
      'Abre el pan por la mitad y tuéstalo 1-2 minutos.',
      'Coloca el queso sobre el pan, la tortilla encima y el jamón serrano.',
      'Cierra el bocadillo y córtalo por la mitad.'
    ],
    tip: 'Pon el queso sobre el pan caliente y debajo de la tortilla: se derrite con el calor.',
    needs: [['huevos', 4], ['pan', 0.5], ['lonchas', 2], ['jamon', 50], ['aceite', 1]] });

  dish({ id: 'arroz-cubana', cat: 'main', kcal: 1000, prot: 27, c: 160, fi: 6, emoji: '🍚', name: 'Arroz a la cubana', time: '25 min',
    items: ['150 g de arroz (en crudo)', '2 huevos fritos', '150 g de tomate frito', '1 plátano', '1 cucharada de aceite'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Calienta el tomate frito en un cazo a fuego bajo.',
      'Corta el plátano en rodajas gruesas y fríelo en una sartén con un poco de aceite, 2 minutos por lado, hasta que se dore. @240',
      'Fríe los 2 huevos en la misma sartén, unos 3 minutos. @180',
      'Sirve el arroz con el tomate, los huevos y el plátano al lado.'
    ],
    tip: 'Cuanto más maduro el plátano, más dulce y caramelizado queda al freírlo.',
    needs: [['arroz', 150], ['huevos', 2], ['tomate-frito', 150], ['platanos', 1], ['aceite', 1]] });

  dish({ id: 'cordon-bleu', cat: 'main', kcal: 1000, prot: 103, c: 73, fi: 6, emoji: '🍗', name: 'Cordon bleu casero con patatas', time: '40 min',
    items: ['300 g de pechuga en filetes', '40 g de jamón serrano', '2 lonchas de queso', '1 huevo', '3 cucharadas de pan rallado', '300 g de patatas en airfryer'],
    steps: [
      'Corta los filetes de pechuga por la mitad como un libro, sin separarlos del todo, y sálalos.',
      'Pon jamón y queso en el interior, cierra el filete y sujétalo con un palillo.',
      'Pasa cada filete por el huevo batido y luego por el pan rallado, presionando para que se pegue.',
      'Corta las patatas en bastones, mézclalas con sal y una cucharadita de aceite y cocínalas en la airfryer a 200 °C durante 10 minutos. @600',
      'Añade los cordon bleu, rocíalos con un poco de aceite y cocina a 190 °C durante 15 minutos más, dándoles la vuelta a mitad. @900',
      'Quita los palillos antes de servir.'
    ],
    tip: 'Cierra bien los bordes y usa poco relleno: si se sale el queso, se quema en la cesta.',
    needs: [['pechuga', 300], ['jamon', 40], ['lonchas', 2], ['huevos', 1], ['pan-rallado', 30], ['patatas', 300], ['aceite', 1]] });

  dish({ id: 'salmon-arroz', cat: 'main', kcal: 1150, prot: 60, c: 118, fi: 2, emoji: '🍣', name: 'Salmón con arroz al ajo', time: '25 min',
    items: ['250 g de salmón', '150 g de arroz (en crudo)', '1 diente de ajo', '1 cucharada de aceite'],
    steps: [
      'Hierve el arroz en agua con sal unos 12 minutos y escúrrelo. @720',
      'Sala el salmón y cocínalo en la airfryer a 200 °C durante 8-10 minutos, o en el horno. @540',
      'Lamina el ajo y dóralo 1 minuto en una sartén con el aceite, sin que se queme.',
      'Añade el arroz y saltéalo 2 minutos con el ajo. @120',
      'Sirve el arroz con el salmón encima.'
    ],
    tip: 'Saca el ajo en cuanto se dore: si se pasa, amarga.',
    needs: [['salmon', 250], ['arroz', 150], ['ajo', 1], ['aceite', 1]] });

  dish({ id: 'pollo-pure', cat: 'main', kcal: 900, prot: 66, c: 73, fi: 7, emoji: '🥘', name: 'Pollo a la plancha con puré de patata', time: '35 min',
    items: ['250 g de pechuga de pollo', '400 g de patata', '100 ml de leche entera', '2 cucharadas de aceite de oliva', 'Sal'],
    steps: [
      'Pela las patatas, córtalas en trozos y cuécelas en agua con sal hasta que estén blandas, unos 18 minutos. @1080',
      'Mientras, corta la pechuga en filetes, sálala y cocínala en una sartén con un poco de aceite, 4-5 minutos por lado. @300',
      'Escurre las patatas y aplástalas con un tenedor o un pasapurés.',
      'Añade la leche caliente y el aceite de oliva y mezcla hasta obtener un puré cremoso. Sala al gusto.',
      'Sirve el pollo sobre el puré.'
    ],
    tip: 'Calienta la leche antes de añadirla al puré: la leche fría lo deja pastoso.',
    needs: [['pechuga', 250], ['patatas', 400], ['leche', 100], ['aceite', 1]] });

  dish({ id: 'macarrones-huevos', cat: 'main', kcal: 1000, prot: 42, c: 123, fi: 6, emoji: '🍝', name: 'Macarrones con tomate y huevos fritos', time: '20 min',
    items: ['150 g de macarrones (en crudo)', '150 g de tomate frito', '2 huevos fritos', '30 g de queso rallado', '1 cucharada de aceite'],
    steps: [
      'Cuece los macarrones en agua con sal 10-11 minutos y escúrrelos. @600',
      'Calienta el tomate frito en un cazo y mézclalo con la pasta.',
      'Fríe los 2 huevos en una sartén con el aceite, unos 3 minutos. @180',
      'Sirve la pasta con el queso rallado y los huevos encima.'
    ],
    tip: 'Rompe la yema sobre la pasta: hace de salsa cremosa.',
    needs: [['macarrones', 150], ['tomate-frito', 150], ['huevos', 2], ['rallado', 30], ['aceite', 1]] });

  /* ---- Revulsivo: más desayunos y meriendas ---- */
  dish({ id: 'tostadas-cacahuete', cat: 'light', kcal: 800, prot: 27, c: 110, fi: 11, emoji: '🍞', name: 'Tostadas de cacahuete y plátano', time: '5 min',
    items: ['4 rebanadas de pan de molde', '2 cucharadas de crema de cacahuete', '1 plátano', '1 cucharada de miel', '250 ml de leche entera'],
    steps: [
      'Tuesta las rebanadas de pan 2 minutos. @120',
      'Unta la crema de cacahuete mientras el pan está caliente.',
      'Corta el plátano en rodajas y colócalo encima.',
      'Termina con la miel y acompaña con la leche.'
    ],
    tip: 'Untar la crema sobre el pan caliente hace que se extienda sola y no rompa la tostada.',
    needs: [['pan-molde', 4], ['cacahuete', 1], ['platanos', 1], ['miel', 1], ['leche', 250]] });

  dish({ id: 'sandwich-mixto', cat: 'light', kcal: 700, prot: 35, c: 75, fi: 6, emoji: '🥪', name: 'Sándwich mixto a la plancha', time: '10 min',
    items: ['4 rebanadas de pan de molde', '3 lonchas de queso', '60 g de fiambre de pavo', '1 cucharadita de aceite', '1 plátano'],
    steps: [
      'Monta dos sándwiches: pan, queso, pavo, queso y pan.',
      'Calienta una sartén con una gota de aceite a fuego medio.',
      'Cocina cada sándwich 2-3 minutos por lado, presionando con la espátula, hasta que se dore y el queso se funda. @150',
      'Córtalos por la mitad y acompáñalos con el plátano.'
    ],
    tip: 'Una gota de aceite basta: si pones mucho, el pan queda grasiento.',
    needs: [['pan-molde', 4], ['lonchas', 3], ['fiambre-pavo', 60], ['aceite', 1], ['platanos', 1]] });

  dish({ id: 'tostadas-aguacate', cat: 'light', kcal: 700, prot: 24, c: 53, fi: 18, emoji: '🥑', name: 'Tostadas de aguacate y huevo', time: '10 min',
    items: ['3 rebanadas de pan de molde', '1 aguacate', '2 huevos', '1 cucharadita de aceite', 'Sal'],
    steps: [
      'Tuesta las rebanadas de pan 2 minutos. @120',
      'Aplasta el aguacate con un tenedor y sálalo.',
      'Fríe los 2 huevos en una sartén con el aceite, unos 3 minutos. @180',
      'Unta el aguacate sobre las tostadas y coloca los huevos encima.'
    ],
    tip: 'Unas gotas de limón en el aguacate evitan que se oscurezca.',
    needs: [['pan-molde', 3], ['aguacates', 1], ['huevos', 2], ['aceite', 1]] });


